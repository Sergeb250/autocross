import { z } from 'zod'
import { nowIso } from '@/lib/clock'
import { isStaff } from '@/lib/permissions'
import type { AccountStatus, ApiResponse, ID, Role, User } from '@/types'
import { call, fail, ok, parseInput } from '../api'
import { dbIndex, getDb, write, type Db } from '../db'
import { auditEntry } from '../records'
import { idSchema, roleSchema } from '../schemas'
import type { SignedInActor } from '../session'
import { auditRowsAbout } from './audit'
import { allListings, listingSummary, matchesQuery, staffContext, staffRoleOf } from './shared'
import type { AdminUserDetail, AdminUserRow } from './types'

/**
 * Users (BRIEF §9 /admin "Users"): admins and the owner (section "users"). Search by name, phone or
 * email; filter by role and status; suspend and reinstate with a reason ('users.manage').
 * Nobody acts on themselves or on the platform owner, and staff accounts (moderators and admins)
 * are managed only by the owner (blueprint §2: the owner manages administrator access). A
 * suspended user can no longer act (services/session requireUser refuses them); their listings
 * stay as they are.
 */

const ACCOUNT_STATUSES = ['active', 'suspended'] as const satisfies readonly AccountStatus[]
const OPEN_REPORT = new Set(['open', 'reviewing'])

/** Why the signed-in staff member may not suspend or reinstate the target (null when allowed). */
function blockedReason(actor: SignedInActor, target: User): 'self' | 'owner' | 'staff' | null {
  if (target.id === actor.userId) return 'self'
  if (target.role === 'owner') return 'owner'
  if (isStaff(target.role) && staffRoleOf(actor) !== 'owner') return 'staff'
  return null
}

/** Open reports per seller user id (reports on the listings they created). */
function openReportsBySeller(db: Db): Map<ID, number> {
  const index = dbIndex(db)
  const counts = new Map<ID, number>()
  for (const report of db.reports) {
    if (!OPEN_REPORT.has(report.status)) continue
    const listing =
      report.listingType === 'car'
        ? index.carById.get(report.listingId)
        : index.partById.get(report.listingId)
    if (!listing) continue
    counts.set(listing.sellerUserId, (counts.get(listing.sellerUserId) ?? 0) + 1)
  }
  return counts
}

function userRow(
  db: Db,
  user: User,
  actor: SignedInActor,
  openReports: Map<ID, number> = openReportsBySeller(db),
): AdminUserRow {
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
    openReports: openReports.get(user.id) ?? 0,
    isSelf: user.id === actor.userId,
    canSuspend: blockedReason(actor, user) === null,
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
    const openReports = openReportsBySeller(db)
    const rows = db.users
      .filter(
        (u) =>
          (!value.role || u.role === value.role) &&
          (!value.status || u.status === value.status) &&
          matchesQuery(value.q, [u.name, u.email], [u.phone]),
      )
      .sort((a, b) => a.name.localeCompare(b.name, 'en') || a.id.localeCompare(b.id))
      .map((u) => userRow(db, u, actor, openReports))
    return ok(rows)
  })
}

/**
 * GET /api/v1/admin/users/:id — the row plus reports on the user's listings and reports they
 * filed, their latest listings, verification cases and the audit entries about them.
 */
export function detail(id: string): Promise<ApiResponse<AdminUserDetail>> {
  return call('admin.users.detail', async () => {
    const userId = parseInput(idSchema, id)
    const { db, actor } = await staffContext('users')
    const index = dbIndex(db)
    const user = index.userById.get(userId)
    if (!user) throw fail.notFound('User')
    const own = new Set(
      allListings(db)
        .filter(({ listing }) => listing.sellerUserId === user.id)
        .map(({ listingType, listing }) => `${listingType}:${listing.id}`),
    )
    const against = db.reports.filter((r) => own.has(`${r.listingType}:${r.listingId}`))
    const recentListings = allListings(db)
      .filter(({ listing }) => listing.sellerUserId === user.id)
      .sort((a, b) => Date.parse(b.listing.updatedAt) - Date.parse(a.listing.updatedAt))
      .slice(0, 5)
      .map(({ listing }) => listingSummary(db, listing))
    const district = index.locationById.get(user.locationId)?.district
    return ok({
      ...userRow(db, user, actor),
      reportsAgainst: {
        open: against.filter((r) => OPEN_REPORT.has(r.status)).length,
        total: against.length,
      },
      reportsFiled: db.reports.filter((r) => r.reporterUserId === user.id).length,
      recentListings,
      verificationCases: db.verificationCases
        .filter((c) => c.subjectType === 'user' && c.subjectId === user.id)
        .map((c) => ({
          id: c.id,
          status: c.status,
          createdAt: c.createdAt,
          ...(c.decidedAt ? { decidedAt: c.decidedAt } : {}),
        })),
      history: auditRowsAbout(db, 'user', user.id, 8),
      ...(district ? { district } : {}),
    })
  })
}

const reasonSchema = z.string().trim().min(1).max(500)
const statusSchema = z.object({ id: idSchema, reason: reasonSchema })

async function setStatus(id: string, status: AccountStatus, reason: string): Promise<AdminUserRow> {
  const { db, actor } = await staffContext('users', 'users.manage')
  const user = dbIndex(db).userById.get(id)
  if (!user) throw fail.notFound('User')
  const blocked = blockedReason(actor, user)
  if (blocked === 'self') {
    throw fail.forbidden('You cannot change your own account status.', { reason: 'self' })
  }
  if (blocked) {
    throw fail.forbidden('Only the platform owner can act on staff accounts.', {
      reason: blocked === 'owner' ? 'owner_target' : 'staff_target',
    })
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
        reason,
        meta: { role: user.role, staff: isStaff(user.role) },
        at: nowIso(),
      }),
    )
  })
  return userRow(await getDb(), updated, actor)
}

/** POST /api/v1/admin/users/:id/suspend — reason required; audit user.suspended. */
export function suspend(id: string, reason: string): Promise<ApiResponse<AdminUserRow>> {
  return call('admin.users.suspend', async () => {
    const value = parseInput(statusSchema, { id, reason })
    return ok(await setStatus(value.id, 'suspended', value.reason))
  })
}

/** POST /api/v1/admin/users/:id/reinstate — reason required; audit user.reinstated. */
export function reinstate(id: string, reason: string): Promise<ApiResponse<AdminUserRow>> {
  return call('admin.users.reinstate', async () => {
    const value = parseInput(statusSchema, { id, reason })
    return ok(await setStatus(value.id, 'active', value.reason))
  })
}

/**
 * POST /api/v1/admin/staff/:id/role — the platform owner moves an active staff member between
 * moderator and admin (reason required; audit user.role_changed with meta from/to). The owner's
 * grants and revocations stay on the account.
 */
export function changeStaffRole(input: { id: string; role: 'moderator' | 'admin'; reason: string }) {
  return call('admin.users.changeStaffRole', async () => {
    const { db, actor } = await staffContext('access')
    const { id, role, reason } = parseInput(
      z.object({ id: idSchema, role: z.enum(['moderator', 'admin']), reason: reasonSchema }),
      input,
    )
    const target = dbIndex(db).userById.get(id)
    if (!target) throw fail.notFound('User')
    if (
      staffRoleOf(actor) !== 'owner' ||
      target.id === actor.userId ||
      (target.role !== 'moderator' && target.role !== 'admin') ||
      target.status !== 'active'
    )
      throw fail.forbidden('Only the owner can change active staff access.', { reason: 'staff_role' })
    if (target.role === role) {
      throw fail.conflict('Role already assigned.', { reason: 'unchanged' })
    }
    const updated: User = { ...target, role }
    write((w) => {
      w.upsert('users', updated)
      w.appendAudit(
        auditEntry({
          actorUserId: actor.userId,
          action: 'user.role_changed',
          targetType: 'user',
          targetId: id,
          reason,
          meta: { from: target.role, to: role },
          at: nowIso(),
        }),
      )
    })
    return ok(updated)
  })
}
