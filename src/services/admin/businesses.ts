import { z } from 'zod'
import { nowIso } from '@/lib/clock'
import type {
  AccountStatus,
  ApiResponse,
  Business,
  BusinessType,
  VerificationStatus,
} from '@/types'
import { call, fail, ok, parseInput } from '../api'
import { dbIndex, getDb, write, type Db } from '../db'
import { auditEntry } from '../records'
import { idSchema } from '../schemas'
import type { SignedInActor } from '../session'
import { matchesQuery, personRef, staffContext } from './shared'
import type { AdminBusinessRow } from './types'

/**
 * Businesses (BRIEF §9 /admin "Businesses"): admin only (section "businesses"). Search by name,
 * slug, owner, phone or TIN; filter by type and verification status; suspend and reinstate (staff
 * never act on a business they belong to). Rows carry listing counts, the owner and the TIN.
 */

const BUSINESS_TYPES = [
  'dealer',
  'parts_shop',
  'wholesaler',
] as const satisfies readonly BusinessType[]
const VERIFICATION_STATUSES = [
  'verified',
  'pending',
  'unverified',
  'rejected',
] as const satisfies readonly VerificationStatus[]
const ACCOUNT_STATUSES = ['active', 'suspended'] as const satisfies readonly AccountStatus[]

function isMember(actor: SignedInActor, businessId: string): boolean {
  return actor.memberships.some((m) => m.businessId === businessId)
}

function businessRow(db: Db, business: Business, actor: SignedInActor): AdminBusinessRow {
  const counts = { cars: 0, parts: 0, published: 0, pending: 0 }
  for (const car of db.cars) {
    if (car.businessId !== business.id) continue
    counts.cars += 1
    if (car.status === 'published') counts.published += 1
    if (car.status === 'submitted') counts.pending += 1
  }
  for (const part of db.parts) {
    if (part.businessId !== business.id) continue
    counts.parts += 1
    if (part.status === 'published') counts.published += 1
    if (part.status === 'submitted') counts.pending += 1
  }
  return {
    ...business,
    owner: personRef(db, business.ownerUserId),
    listings: counts,
    members: db.members.filter((m) => m.businessId === business.id && m.status === 'active').length,
    canSuspend: !isMember(actor, business.id),
  }
}

const listSchema = z.object({
  q: z.string().trim().max(100).optional(),
  type: z.enum(BUSINESS_TYPES).optional(),
  verification: z.enum(VERIFICATION_STATUSES).optional(),
  status: z.enum(ACCOUNT_STATUSES).optional(),
})

export interface AdminBusinessQuery {
  /** name, slug, owner name, TIN or phone */
  q?: string
  type?: BusinessType
  verification?: VerificationStatus
  status?: AccountStatus
}

/** GET /api/v1/admin/businesses?q=&type=&verification=&status= — matching businesses A–Z. */
export function list(input: AdminBusinessQuery = {}): Promise<ApiResponse<AdminBusinessRow[]>> {
  return call('admin.businesses.list', async () => {
    const value = parseInput(listSchema, input)
    const { db, actor } = await staffContext('businesses')
    const users = dbIndex(db).userById
    const rows = db.businesses
      .filter(
        (b) =>
          (!value.type || b.type === value.type) &&
          (!value.verification || b.verification.status === value.verification) &&
          (!value.status || b.status === value.status) &&
          matchesQuery(
            value.q,
            [b.name, b.slug, b.tin, users.get(b.ownerUserId)?.name],
            [b.phone, b.whatsapp],
          ),
      )
      .sort((a, b) => a.name.localeCompare(b.name, 'en') || a.id.localeCompare(b.id))
      .map((b) => businessRow(db, b, actor))
    return ok(rows)
  })
}

const suspendSchema = z.object({ id: idSchema, reason: z.string().trim().min(1).max(500) })

async function setStatus(
  id: string,
  status: AccountStatus,
  reason?: string,
): Promise<AdminBusinessRow> {
  const { db, actor } = await staffContext('businesses')
  const business = dbIndex(db).businessById.get(id)
  if (!business) throw fail.notFound('Business')
  if (isMember(actor, business.id)) {
    throw fail.forbidden('You cannot change the status of your own business.', { reason: 'self' })
  }
  if (business.status === status) {
    throw fail.conflict(`This business is already ${status}.`, { reason: `already_${status}` })
  }
  const updated: Business = { ...business, status }
  write((w) => {
    w.upsert('businesses', updated)
    w.appendAudit(
      auditEntry({
        actorUserId: actor.userId,
        action: status === 'suspended' ? 'business.suspended' : 'business.reinstated',
        targetType: 'business',
        targetId: business.id,
        ...(reason ? { reason } : {}),
        meta: { type: business.type },
        at: nowIso(),
      }),
    )
  })
  return businessRow(await getDb(), updated, actor)
}

/** POST /api/v1/admin/businesses/:id/suspend — reason required; audit business.suspended. */
export function suspend(id: string, reason: string): Promise<ApiResponse<AdminBusinessRow>> {
  return call('admin.businesses.suspend', async () => {
    const value = parseInput(suspendSchema, { id, reason })
    return ok(await setStatus(value.id, 'suspended', value.reason))
  })
}

/** POST /api/v1/admin/businesses/:id/reinstate — audit business.reinstated. */
export function reinstate(id: string): Promise<ApiResponse<AdminBusinessRow>> {
  return call('admin.businesses.reinstate', async () => {
    return ok(await setStatus(parseInput(idSchema, id), 'active'))
  })
}
