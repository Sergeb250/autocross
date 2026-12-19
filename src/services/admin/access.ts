import { z } from 'zod'
import { DAY, nowIso, nowMs } from '@/lib/clock'
import { isStaff, ROLE_CAPABILITIES } from '@/lib/permissions'
import { slugify } from '@/lib/utils'
import {
  ADMIN_CAPABILITIES,
  type AdminCapability,
  type AdminPermissionOverrides,
  type ApiResponse,
  type StaffRole,
  type User,
} from '@/types'
import { call, fail, ok, parseInput, randomId } from '../api'
import { dbIndex, getDb, write, type Db } from '../db'
import { auditEntry } from '../records'
import { emailSchema, idSchema, personNameSchema, rwandaPhoneSchema } from '../schemas'
import { getActor, requireStaff } from '../session'
import { capabilitiesOf, sectionsOf, staffContext, staffRoleOf } from './shared'
import type { MyAdminAccess, StaffRow } from './types'

/**
 * Staff access and permissions (owner pages, D-026). Only the platform owner invites staff,
 * changes their role (users.changeStaffRole), and grants or revokes individual capabilities on top
 * of the role's defaults (stored on User.adminPermissions). Owner-only powers (staff access,
 * permissions, sensitive settings, security log) are never grantable. Every change is audited with
 * the owner's reason: staff.invited, staff.permissions_changed.
 */

const NO_OVERRIDES: AdminPermissionOverrides = { granted: [], revoked: [] }

function overridesOf(user: User): AdminPermissionOverrides {
  return {
    granted: [...(user.adminPermissions?.granted ?? [])],
    revoked: [...(user.adminPermissions?.revoked ?? [])],
  }
}

/** GET /api/v1/admin/me — the signed-in staff member's role, capabilities and sections. */
export function me(): Promise<ApiResponse<MyAdminAccess>> {
  return call('admin.access.me', async () => {
    const db = await getDb()
    const actor = requireStaff(getActor(db))
    return ok({
      userId: actor.userId,
      role: staffRoleOf(actor) as StaffRole,
      capabilities: capabilitiesOf(actor),
      sections: sectionsOf(actor),
      overrides: overridesOf(actor.user),
    })
  })
}

function staffRow(db: Db, user: User, selfId: string, now: number): StaffRow {
  const role = user.role as StaffRole
  let lastActiveAt: string | undefined
  let actions30d = 0
  for (const entry of db.auditLogs) {
    if (entry.actorUserId !== user.id || entry.action === 'role.viewed_as') continue
    if (!lastActiveAt || Date.parse(entry.createdAt) > Date.parse(lastActiveAt)) {
      lastActiveAt = entry.createdAt
    }
    if (Date.parse(entry.createdAt) > now - 30 * DAY) actions30d += 1
  }
  const overrides = role === 'owner' ? NO_OVERRIDES : overridesOf(user)
  return {
    id: user.id,
    name: user.name,
    ...(user.email ? { email: user.email } : {}),
    phone: user.phone,
    role,
    status: user.status,
    createdAt: user.createdAt,
    capabilities: capabilitiesOfUser(user),
    overrides: { granted: [...overrides.granted], revoked: [...overrides.revoked] },
    isSelf: user.id === selfId,
    ...(lastActiveAt ? { lastActiveAt } : {}),
    actions30d,
  }
}

function capabilitiesOfUser(user: User): AdminCapability[] {
  if (user.role === 'owner') return [...ADMIN_CAPABILITIES]
  if (!isStaff(user.role)) return []
  const set = new Set<AdminCapability>(ROLE_CAPABILITIES[user.role])
  for (const cap of user.adminPermissions?.granted ?? []) set.add(cap)
  for (const cap of user.adminPermissions?.revoked ?? []) set.delete(cap)
  return ADMIN_CAPABILITIES.filter((cap) => set.has(cap))
}

const ROLE_ORDER: Record<StaffRole, number> = { owner: 0, admin: 1, moderator: 2 }

/**
 * GET /api/v1/admin/staff — every moderator, admin and owner with effective capabilities, the
 * owner's overrides, status and recent activity (owner first, then admins, then moderators, A–Z).
 */
export function staff(): Promise<ApiResponse<StaffRow[]>> {
  return call('admin.access.staff', async () => {
    const { db, actor } = await staffContext('access')
    const now = nowMs()
    const rows = db.users
      .filter((u) => isStaff(u.role))
      .map((u) => staffRow(db, u, actor.userId, now))
      .sort(
        (a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || a.name.localeCompare(b.name, 'en'),
      )
    return ok(rows)
  })
}

const reasonField = z.string().trim().min(1).max(500)

const inviteSchema = z
  .object({
    name: personNameSchema,
    email: z.union([emailSchema, z.literal('')]).optional(),
    phone: z.union([rwandaPhoneSchema, z.literal('')]).optional(),
    role: z.enum(['moderator', 'admin']),
    reason: reasonField,
  })
  .refine((v) => Boolean(v.email) || Boolean(v.phone), {
    message: 'Enter an e-mail address or a phone number.',
    path: ['email'],
  })

export interface InviteStaffInput {
  name: string
  /** at least one of email and phone */
  email?: string
  /** Rwandan mobile number in any common spelling */
  phone?: string
  role: 'moderator' | 'admin'
  /** why this person gets staff access (audit log) */
  reason: string
}

/**
 * POST /api/v1/admin/staff — creates a staff account (active, signs in with the e-mail address or
 * the phone number given). Phone numbers and e-mail addresses must be free (conflict, reason
 * 'phone_taken' / 'email_taken'). Audit staff.invited (meta: role, contact).
 */
export function invite(input: InviteStaffInput): Promise<ApiResponse<StaffRow>> {
  return call('admin.access.invite', async () => {
    const value = parseInput(inviteSchema, input)
    const { db, actor } = await staffContext('access')
    const email = value.email || undefined
    const phone = value.phone || undefined
    if (phone && db.users.some((u) => u.phone === phone)) {
      throw fail.conflict('This phone number already has an account.', { reason: 'phone_taken' })
    }
    if (email && db.users.some((u) => u.email?.toLowerCase() === email)) {
      throw fail.conflict('This e-mail address already has an account.', { reason: 'email_taken' })
    }
    const index = dbIndex(db)
    let id = `usr-${slugify(value.name) || 'staff'}`
    if (index.userById.has(id)) id = `${id}-${randomId(4).toLowerCase()}`
    const at = nowIso()
    const user: User = {
      id,
      name: value.name,
      phone: phone ?? '',
      ...(email ? { email } : {}),
      role: value.role,
      preferredLanguage: 'en',
      locationId: actor.user.locationId,
      createdAt: at,
      status: 'active',
      signInMethod: email ? 'email_password' : 'phone_otp',
      recoveryMethod: phone ? 'phone' : 'email',
    }
    write((w) => {
      w.upsert('users', user)
      w.appendAudit(
        auditEntry({
          actorUserId: actor.userId,
          action: 'staff.invited',
          targetType: 'user',
          targetId: user.id,
          reason: value.reason,
          meta: { role: value.role, contact: email ? 'email' : 'phone' },
          at,
        }),
      )
    })
    return ok(staffRow(await getDb(), user, actor.userId, nowMs()))
  })
}

const permissionsSchema = z.object({
  id: idSchema,
  capabilities: z.array(z.enum(ADMIN_CAPABILITIES)).max(ADMIN_CAPABILITIES.length),
  reason: reasonField,
})

export interface SetPermissionsInput {
  id: string
  /** the capabilities the member should have from now on */
  capabilities: AdminCapability[]
  reason: string
}

/**
 * PUT /api/v1/admin/staff/:id/permissions — sets a moderator's or admin's effective capabilities.
 * Stored as overrides over the role's defaults (granted: beyond the role, revoked: removed from
 * it); no change is a conflict ('unchanged'). Nobody edits the owner or themselves. Audit
 * staff.permissions_changed (meta: role, added, removed, granted, revoked as comma lists).
 */
export function setPermissions(input: SetPermissionsInput): Promise<ApiResponse<StaffRow>> {
  return call('admin.access.setPermissions', async () => {
    const value = parseInput(permissionsSchema, input)
    const { db, actor } = await staffContext('access')
    const target = dbIndex(db).userById.get(value.id)
    if (!target) throw fail.notFound('User')
    if (target.id === actor.userId || (target.role !== 'moderator' && target.role !== 'admin')) {
      throw fail.forbidden('Only moderators and admins have adjustable permissions.', {
        reason: 'staff_role',
      })
    }
    const defaults = new Set<AdminCapability>(ROLE_CAPABILITIES[target.role])
    const wanted = new Set<AdminCapability>(value.capabilities)
    const granted = ADMIN_CAPABILITIES.filter((cap) => wanted.has(cap) && !defaults.has(cap))
    const revoked = ADMIN_CAPABILITIES.filter((cap) => !wanted.has(cap) && defaults.has(cap))
    const before = new Set(capabilitiesOfUser(target))
    const added = ADMIN_CAPABILITIES.filter((cap) => wanted.has(cap) && !before.has(cap))
    const removed = ADMIN_CAPABILITIES.filter((cap) => !wanted.has(cap) && before.has(cap))
    if (added.length === 0 && removed.length === 0) {
      throw fail.conflict('These permissions are already in place.', { reason: 'unchanged' })
    }
    const updated: User = { ...target }
    if (granted.length === 0 && revoked.length === 0) delete updated.adminPermissions
    else updated.adminPermissions = { granted, revoked }
    write((w) => {
      w.upsert('users', updated)
      w.appendAudit(
        auditEntry({
          actorUserId: actor.userId,
          action: 'staff.permissions_changed',
          targetType: 'user',
          targetId: target.id,
          reason: value.reason,
          meta: {
            role: target.role,
            added: added.join(','),
            removed: removed.join(','),
            granted: granted.join(','),
            revoked: revoked.join(','),
          },
          at: nowIso(),
        }),
      )
    })
    return ok(staffRow(await getDb(), updated, actor.userId, nowMs()))
  })
}
