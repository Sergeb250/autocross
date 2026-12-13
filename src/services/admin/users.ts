import { z } from 'zod'
import { nowIso } from '@/lib/clock'
import type { AccountStatus, ApiResponse, Role, User } from '@/types'
import { call, fail, ok, parseInput } from '../api'
import { dbIndex, getDb, write, type Db } from '../db'
import { auditEntry } from '../records'
import { idSchema, roleSchema } from '../schemas'
import type { SignedInActor } from '../session'
import { allListings, matchesQuery, staffContext } from './shared'
import type { AdminUserRow } from './types'

/**
 * Users (BRIEF §9 /admin "Users"): admin only (section "users"). Search by name, phone or email;
 * filter by role and status; suspend and reinstate. Nobody suspends themselves, and a moderator
 * can never act on an admin (enforced here too, in case section rules change). A suspended user
 * can no longer act (services/session requireUser refuses them); their listings stay as they are.
 */

const ACCOUNT_STATUSES = ['active', 'suspended'] as const satisfies readonly AccountStatus[]

function canActOn(actor: SignedInActor, target: User): boolean {
  if (target.id === actor.userId) return false
  if (target.role === 'admin' && actor.role !== 'admin') return false
  return true
}

function userRow(db: Db, user: User, actor: SignedInActor): AdminUserRow {
  const index = dbIndex(db)
  let published = 0
  let total = 0
  for (const { listing } of allListings(db)) {
    if (listing.sellerUserId !== user.id) continue
    total += 1
    if (listing.status === 'published') published += 1
  }
  return {
    ...user,
    memberships: db.members
      .filter((m) => m.userId === user.id)
      .map((m) => ({
        businessId: m.businessId,
        businessName: index.businessById.get(m.businessId)?.name ?? '',
        role: m.role,
        status: m.status,
      })),
    listings: { published, total },
    isSelf: user.id === actor.userId,
    canSuspend: canActOn(actor, user),
  }
}

const listSchema = z.object({
  q: z.string().trim().max(100).optional(),
  role: roleSchema.optional(),
  status: z.enum(ACCOUNT_STATUSES).optional(),
})

export interface AdminUserQuery {
  /** name, email or phone (digits match anywhere in the number) */
  q?: string
  role?: Role
  status?: AccountStatus
}

/** GET /api/v1/admin/users?q=&role=&status= — matching users A–Z with memberships and listing counts. */
export function list(input: AdminUserQuery = {}): Promise<ApiResponse<AdminUserRow[]>> {
  return call('admin.users.list', async () => {
    const value = parseInput(listSchema, input)
    const { db, actor } = await staffContext('users')
    const rows = db.users
      .filter(
        (u) =>
          (!value.role || u.role === value.role) &&
          (!value.status || u.status === value.status) &&
          matchesQuery(value.q, [u.name, u.email], [u.phone]),
      )
      .sort((a, b) => a.name.localeCompare(b.name, 'en') || a.id.localeCompare(b.id))
      .map((u) => userRow(db, u, actor))
    return ok(rows)
  })
}

const suspendSchema = z.object({ id: idSchema, reason: z.string().trim().min(1).max(500) })

async function setStatus(
  id: string,
  status: AccountStatus,
  reason?: string,
): Promise<AdminUserRow> {
  const { db, actor } = await staffContext('users')
  const user = dbIndex(db).userById.get(id)
  if (!user) throw fail.notFound('User')
  if (user.id === actor.userId) {
    throw fail.forbidden('You cannot change your own account status.', { reason: 'self' })
  }
  if (!canActOn(actor, user)) {
    throw fail.forbidden('Only admins can act on admin accounts.', { reason: 'admin_target' })
  }
  if (user.status === status) {
    throw fail.conflict(`This account is already ${status}.`, { reason: `already_${status}` })
  }
  const updated: User = { ...user, status }
  write((w) => {
    w.upsert('users', updated)
    w.appendAudit(
      auditEntry({
        actorUserId: actor.userId,
        action: status === 'suspended' ? 'user.suspended' : 'user.reinstated',
        targetType: 'user',
        targetId: user.id,
        ...(reason ? { reason } : {}),
        meta: { role: user.role },
        at: nowIso(),
      }),
    )
  })
  return userRow(await getDb(), updated, actor)
}

/** POST /api/v1/admin/users/:id/suspend — reason required; audit user.suspended. */
export function suspend(id: string, reason: string): Promise<ApiResponse<AdminUserRow>> {
  return call('admin.users.suspend', async () => {
    const value = parseInput(suspendSchema, { id, reason })
    return ok(await setStatus(value.id, 'suspended', value.reason))
  })
}

/** POST /api/v1/admin/users/:id/reinstate — audit user.reinstated. */
export function reinstate(id: string): Promise<ApiResponse<AdminUserRow>> {
  return call('admin.users.reinstate', async () => {
    return ok(await setStatus(parseInput(idSchema, id), 'active'))
  })
}
