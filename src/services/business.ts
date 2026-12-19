import { nowIso } from '@/lib/clock'
import { canManageBusiness, canViewBusinessPrivate, isStaff } from '@/lib/permissions'
import type {
  ApiResponse,
  Business,
  BusinessMember,
  BusinessMemberRole,
  ID,
  OpeningHours,
  VerificationCase,
} from '@/types'
import { call, fail, ok, parseInput, randomId } from './api'
import { dbIndex, getDb, write, type Db } from './db'
import { notificationFor } from './records'
import {
  businessPatchSchema,
  idSchema,
  inviteMemberSchema,
  memberRoleSchema,
  verificationSubmitSchema,
} from './schemas'
import type { BusinessView, TeamMember, VerificationOverview } from './seller-types'
import {
  getActor,
  permissionActor,
  requireSeller,
  requireUser,
  type Actor,
  type SignedInActor,
} from './session'
import { publicBusiness } from './views'

/**
 * Business profile, team and verification for the seller dashboard (BRIEF §9 Business profile,
 * Team, Verification).
 *
 * - Members (and staff) read the private fields (TIN); owners and managers edit the profile and
 *   the team. Only the owner grants or changes the manager role; nobody removes or demotes the
 *   owner.
 * - Verification: owners/managers submit documents for their business, individual sellers for
 *   themselves. A submission creates a 'pending' case and notifies moderators and admins; it never
 *   changes the public verification status (only staff decide, in the admin services).
 */

const WEEK: readonly OpeningHours['day'][] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

function businessOr404(db: Db, id: ID): Business {
  const business = dbIndex(db).businessById.get(id)
  if (!business) throw fail.notFound('Business')
  return business
}

function myRole(actor: Actor, businessId: ID): BusinessMemberRole | null {
  return actor.memberships.find((m) => m.businessId === businessId)?.role ?? null
}

function toBusinessView(business: Business, actor: Actor): BusinessView {
  const pActor = permissionActor(actor)
  const view: BusinessView = {
    ...publicBusiness(business),
    myRole: myRole(actor, business.id),
    canManage: canManageBusiness(pActor, business.id),
  }
  if (business.tin && canViewBusinessPrivate(pActor, business.id)) view.tin = business.tin
  return view
}

function requireManager(actor: SignedInActor, businessId: ID): BusinessMemberRole {
  if (!canManageBusiness(permissionActor(actor), businessId)) {
    throw fail.forbidden('Only the owner or a manager can do this.', { reason: 'not_manager' })
  }
  return myRole(actor, businessId)!
}

/**
 * GET /api/v1/businesses/:id — the business profile. The TIN is included for members and staff
 * only; `myRole` and `canManage` drive the edit controls.
 */
export function getBusiness(id: ID): Promise<ApiResponse<BusinessView>> {
  return call('business.get', async () => {
    const businessId = parseInput(idSchema, id)
    const db = await getDb()
    return ok(toBusinessView(businessOr404(db, businessId), getActor(db)))
  })
}

export interface BusinessPatch {
  phone?: string
  whatsapp?: string
  description?: { en?: string; rw?: string }
  address?: string
  locationId?: ID
  hours?: OpeningHours[]
  publicChannels?: Business['publicChannels']
  /** 9 digits; '' or null removes it */
  tin?: string | null
}

/**
 * PATCH /api/v1/businesses/:id — description (EN/RW), address, district/sector, opening hours,
 * public channels and TIN. Owners and managers only (forbidden { reason: 'not_manager' }).
 */
export function updateBusiness(id: ID, patch: BusinessPatch): Promise<ApiResponse<BusinessView>> {
  return call('business.update', async () => {
    const businessId = parseInput(idSchema, id)
    const value = parseInput(businessPatchSchema, patch)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    const business = businessOr404(db, businessId)
    requireManager(actor, businessId)
    const next: Business = { ...business }
    if (value.phone) next.phone = value.phone
    if (value.whatsapp) next.whatsapp = value.whatsapp
    if (value.description !== undefined) {
      next.description = {
        ...(value.description.en ? { en: value.description.en } : {}),
        ...(value.description.rw ? { rw: value.description.rw } : {}),
      }
    }
    if (value.address !== undefined) next.address = value.address
    if (value.locationId !== undefined) {
      if (!dbIndex(db).locationById.has(value.locationId)) {
        throw fail.validation('Choose a location.', { reason: 'unknown_location' })
      }
      next.locationId = value.locationId
    }
    if (value.hours !== undefined) {
      next.hours = value.hours
        .slice()
        .sort((a, b) => WEEK.indexOf(a.day) - WEEK.indexOf(b.day))
        .map((h) => ({ day: h.day, open: h.open, close: h.close }))
    }
    if (value.publicChannels !== undefined)
      next.publicChannels = Array.from(new Set(value.publicChannels))
    if (value.tin !== undefined) {
      if (value.tin) next.tin = value.tin
      else delete next.tin
    }
    write((w) => w.upsert('businesses', next))
    return ok(toBusinessView(next, actor))
  })
}

// ---- team ------------------------------------------------------------------------------------

function membersOf(db: Db, businessId: ID): BusinessMember[] {
  return db.members.filter((m) => m.businessId === businessId)
}

const ROLE_ORDER: Record<BusinessMemberRole, number> = { owner: 0, manager: 1, staff: 2 }

/**
 * GET /api/v1/businesses/:id/members — members and invitations with names and phones, owner
 * first. Active members of the business (and staff) only.
 */
export function listMembers(businessId: ID): Promise<ApiResponse<TeamMember[]>> {
  return call('business.members', async () => {
    const id = parseInput(idSchema, businessId)
    const db = await getDb()
    const actor = requireUser(getActor(db))
    businessOr404(db, id)
    if (!myRole(actor, id) && !isStaff(actor.role)) {
      throw fail.forbidden('You are not a member of this business.', { reason: 'not_member' })
    }
    const index = dbIndex(db)
    const rows = membersOf(db, id)
      .map((m): TeamMember => {
        const user = index.userById.get(m.userId)
        return {
          businessId: id,
          userId: m.userId,
          name: user?.name ?? null,
          phone: m.invitedPhone ?? user?.phone ?? '',
          role: m.role,
          status: m.status,
          joinedAt: m.joinedAt,
          isYou: m.userId === actor.userId,
        }
      })
      .sort(
        (a, b) =>
          ROLE_ORDER[a.role] - ROLE_ORDER[b.role] ||
          Number(a.status === 'invited') - Number(b.status === 'invited') ||
          (a.name ?? a.phone).localeCompare(b.name ?? b.phone),
      )
    return ok(rows)
  })
}

/**
 * POST /api/v1/businesses/:id/members — invites a phone number as manager or staff (status
 * 'invited'). Owners and managers; only the owner invites managers. Conflict
 * { reason: 'already_member' } when the phone is already on the team.
 */
export function inviteMember(
  businessId: ID,
  input: { phone: string; role: Exclude<BusinessMemberRole, 'owner'> },
): Promise<ApiResponse<TeamMember>> {
  return call('business.invite', async () => {
    const id = parseInput(idSchema, businessId)
    const value = parseInput(inviteMemberSchema, input)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    businessOr404(db, id)
    const role = requireManager(actor, id)
    if (value.role === 'manager' && role !== 'owner') {
      throw fail.forbidden('Only the owner can add managers.', { reason: 'owner_only' })
    }
    const invitee = db.users.find((u) => u.phone === value.phone)
    const current = membersOf(db, id)
    if (
      current.some((m) => m.invitedPhone === value.phone || (invitee && m.userId === invitee.id))
    ) {
      throw fail.conflict('This person is already on the team.', { reason: 'already_member' })
    }
    const member: BusinessMember = {
      businessId: id,
      userId: invitee?.id ?? `invite-${value.phone.replace(/\D/g, '')}`,
      role: value.role,
      status: 'invited',
      invitedPhone: value.phone,
      joinedAt: nowIso(),
    }
    write((w) => w.setList('members', id, [...current, member]))
    return ok({
      businessId: id,
      userId: member.userId,
      name: invitee?.name ?? null,
      phone: value.phone,
      role: member.role,
      status: 'invited',
      joinedAt: member.joinedAt,
      isYou: false,
    })
  })
}

function targetMember(db: Db, businessId: ID, userId: ID, actor: SignedInActor): BusinessMember {
  const member = membersOf(db, businessId).find((m) => m.userId === userId)
  if (!member) throw fail.notFound('Member')
  if (member.role === 'owner') {
    throw fail.forbidden('The owner cannot be changed or removed.', { reason: 'owner' })
  }
  const role = requireManager(actor, businessId)
  if (member.role === 'manager' && role !== 'owner' && member.userId !== actor.userId) {
    throw fail.forbidden('Only the owner can change managers.', { reason: 'owner_only' })
  }
  return member
}

/**
 * PATCH /api/v1/businesses/:id/members/:userId — manager ↔ staff. Owners and managers; only the
 * owner promotes to or changes a manager; never the owner.
 */
export function updateMemberRole(
  businessId: ID,
  userId: ID,
  role: Exclude<BusinessMemberRole, 'owner'>,
): Promise<ApiResponse<{ userId: ID; role: BusinessMemberRole }>> {
  return call('business.updateMemberRole', async () => {
    const id = parseInput(idSchema, businessId)
    const memberId = parseInput(idSchema, userId)
    const nextRole = parseInput(memberRoleSchema, role)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    businessOr404(db, id)
    const member = targetMember(db, id, memberId, actor)
    if (nextRole === 'manager' && myRole(actor, id) !== 'owner') {
      throw fail.forbidden('Only the owner can add managers.', { reason: 'owner_only' })
    }
    const list = membersOf(db, id).map((m) => (m === member ? { ...m, role: nextRole } : m))
    write((w) => w.setList('members', id, list))
    return ok({ userId: memberId, role: nextRole })
  })
}

/**
 * DELETE /api/v1/businesses/:id/members/:userId — removes a member or withdraws an invitation.
 * Owners and managers (managers: staff and invitations only); never the owner.
 */
export function removeMember(businessId: ID, userId: ID): Promise<ApiResponse<{ removed: true }>> {
  return call('business.removeMember', async () => {
    const id = parseInput(idSchema, businessId)
    const memberId = parseInput(idSchema, userId)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    businessOr404(db, id)
    const member = targetMember(db, id, memberId, actor)
    write((w) =>
      w.setList(
        'members',
        id,
        membersOf(db, id).filter((m) => m !== member),
      ),
    )
    return ok({ removed: true as const })
  })
}

// ---- verification ----------------------------------------------------------------------------

function latestCase(
  db: Db,
  subjectType: 'business' | 'user',
  subjectId: ID,
): VerificationCase | null {
  return (
    db.verificationCases
      .filter((c) => c.subjectType === subjectType && c.subjectId === subjectId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null
  )
}

function overviewFor(
  db: Db,
  actor: SignedInActor,
  subjectType: 'business' | 'user',
  subjectId: ID,
): VerificationOverview {
  const index = dbIndex(db)
  let name: string
  let verification
  let mayAct: boolean
  if (subjectType === 'business') {
    const business = businessOr404(db, subjectId)
    if (!myRole(actor, subjectId)) {
      throw fail.forbidden('You are not a member of this business.', { reason: 'not_member' })
    }
    name = business.name
    verification = business.verification
    mayAct = canManageBusiness(permissionActor(actor), subjectId)
  } else {
    if (subjectId !== actor.userId)
      throw fail.forbidden('You can only verify yourself.', { reason: 'not_self' })
    const user = index.userById.get(subjectId)!
    name = user.name
    verification = user.verification ?? { status: 'unverified' as const }
    mayAct = user.role === 'individual_seller'
  }
  const kase = latestCase(db, subjectType, subjectId)
  const pending = kase?.status === 'pending'
  return {
    subjectType,
    subjectId,
    name,
    status: pending ? 'pending' : verification.status,
    verification,
    case: kase,
    documents: kase?.documents.slice() ?? [],
    canSubmit: mayAct && !pending,
  }
}

/**
 * GET /api/v1/me/verification?businessId= — verification status, exact scope, latest case and
 * its documents for a business the seller belongs to (default: their main business) or, for
 * individual sellers, themselves.
 */
export function myVerification(
  options: { businessId?: ID } = {},
): Promise<ApiResponse<VerificationOverview>> {
  return call('business.myVerification', async () => {
    const businessId = options.businessId ? parseInput(idSchema, options.businessId) : undefined
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    if (businessId) return ok(overviewFor(db, actor, 'business', businessId))
    const main = actor.memberships.find((m) => m.role === 'owner') ?? actor.memberships[0]
    if (main && actor.role !== 'individual_seller')
      return ok(overviewFor(db, actor, 'business', main.businessId))
    return ok(overviewFor(db, actor, 'user', actor.userId))
  })
}

/**
 * POST /api/v1/verification-cases — submits documents ({ label, fileName }) for a business
 * (owner/manager) or for oneself (individual seller). Creates a 'pending' case and notifies every
 * moderator and admin ('verification_submitted'). Conflict { reason: 'pending' } while a case is
 * waiting.
 */
export function submitVerification(input: {
  subjectType: 'business' | 'user'
  subjectId: ID
  documents: { label: string; fileName: string }[]
}): Promise<ApiResponse<VerificationCase>> {
  return call('business.submitVerification', async () => {
    const value = parseInput(verificationSubmitSchema, input)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    const current = overviewFor(db, actor, value.subjectType, value.subjectId)
    if (current.case?.status === 'pending') {
      throw fail.conflict('Your documents are already being reviewed.', { reason: 'pending' })
    }
    if (!current.canSubmit) {
      throw fail.forbidden('Only the owner or a manager can submit documents.', {
        reason: 'not_manager',
      })
    }
    const at = nowIso()
    const kase: VerificationCase = {
      id: `ver-${randomId()}`,
      subjectType: value.subjectType,
      subjectId: value.subjectId,
      documents: value.documents,
      status: 'pending',
      createdAt: at,
    }
    const notifications = db.users
      .filter((u) => isStaff(u.role) && u.status === 'active')
      .map((u) =>
        notificationFor({
          userId: u.id,
          type: 'verification_submitted',
          payload: { name: current.name },
          href: '/admin/verification',
          at,
        }),
      )
    write((w) => {
      w.upsert('verificationCases', kase)
      w.upsert('notifications', ...notifications)
    })
    return ok(kase)
  })
}
