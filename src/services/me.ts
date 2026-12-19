import { z } from 'zod'
import { nowIso, nowMs } from '@/lib/clock'
import { isSeller } from '@/lib/permissions'
import type {
  ApiResponse,
  ContactChannel,
  ID,
  NotificationPreferences,
  User,
  UserPreferences,
} from '@/types'
import { call, fail, ok, parseInput, supportReference } from './api'
import { dbIndex, getDb, write, type Db } from './db'
import {
  contactChannelsSchema,
  idSchema,
  preferencesUpdateSchema,
  profileUpdateSchema,
} from './schemas'
import type { BuyerEnquiryView, DeletionRequest } from './seller-types'
import { getActor, requireUser, type Actor, type SignedInActor } from './session'
import type {
  CurrentUser,
  MyMembership,
  NotificationsResult,
  NotificationView,
  SellerSummary,
  SessionInfo,
} from './types'
import { businessSummary, individualSummary, listingTitle, listingViewOf, sellerOf } from './views'

/**
 * The signed-in user's own data: session info, notifications, profile, preferences, privacy
 * (blocked sellers, public channels, account deletion) and enquiry history. Every call except
 * session() and notifications() needs a login (ApiError unauthorized for visitors).
 */

/** Preferences of a user who never changed them. */
export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  savedSearchAlerts: true,
  listingUpdates: true,
  enquiries: true,
  tips: false,
  sms: true,
  email: false,
}

/** Stored preferences merged over the defaults. */
export function preferencesOf(db: Db, userId: ID): UserPreferences {
  const stored = db.preferences[userId]
  return {
    ...stored,
    notifications: { ...DEFAULT_NOTIFICATION_PREFERENCES, ...stored?.notifications },
    blockedSellerIds: stored?.blockedSellerIds?.slice() ?? [],
  }
}

function membershipsOf(db: Db, actor: Actor): MyMembership[] {
  const index = dbIndex(db)
  const out: MyMembership[] = []
  for (const member of actor.memberships) {
    const business = index.businessById.get(member.businessId)
    if (!business) continue
    out.push({
      businessId: business.id,
      businessName: business.name,
      businessSlug: business.slug,
      businessType: business.type,
      role: member.role,
    })
  }
  return out
}

export function currentUserOf(db: Db, actor: SignedInActor): CurrentUser {
  return {
    user: actor.user,
    memberships: membershipsOf(db, actor),
    preferences: preferencesOf(db, actor.userId),
  }
}

/** Session info for the current store session. A session whose user no longer exists reads as a visitor. */
export function sessionInfoOf(db: Db): SessionInfo {
  const actor = getActor(db)
  if (!actor.userId || !actor.user) return { role: 'visitor', userId: null, current: null }
  return {
    role: actor.role,
    userId: actor.userId,
    current: currentUserOf(db, actor as SignedInActor),
  }
}

/** GET /api/v1/me — role, user id and, when signed in, the user, memberships and preferences. */
export function session(): Promise<ApiResponse<SessionInfo>> {
  return call('me.session', async () => ok(sessionInfoOf(await getDb())))
}

// ---- notifications ---------------------------------------------------------------------------

const notificationsSchema = z.object({ limit: z.number().int().min(1).max(200).optional() })

/**
 * GET /api/v1/me/notifications — newest first (50 by default) and the unread count. Visitors get
 * an empty list. Text comes from lib/notifications (notificationText).
 */
export function notifications(
  options: { limit?: number } = {},
): Promise<ApiResponse<NotificationsResult>> {
  return call('me.notifications', async () => {
    const { limit = 50 } = parseInput(notificationsSchema, options)
    const db = await getDb()
    const actor = getActor(db)
    if (!actor.userId) return ok({ items: [], unreadCount: 0 })
    const mine = db.notifications
      .filter((n) => n.userId === actor.userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    const items: NotificationView[] = mine
      .slice(0, limit)
      .map((n) => ({ ...n, read: Boolean(n.readAt) }))
    return ok({ items, unreadCount: mine.filter((n) => !n.readAt).length })
  })
}

const markReadSchema = z.union([z.literal('all'), z.array(idSchema).max(500)])

/**
 * POST /api/v1/me/notifications/read — marks the given ids (or 'all') as read. Ids of other
 * users' notifications are ignored. Returns how many were newly marked.
 */
export function markNotificationsRead(
  ids: readonly string[] | 'all',
): Promise<ApiResponse<{ marked: number }>> {
  return call('me.markNotificationsRead', async () => {
    const value = parseInput(markReadSchema, ids)
    const db = await getDb()
    const actor = requireUser(getActor(db))
    const wanted = value === 'all' ? null : new Set(value)
    const targets = db.notifications
      .filter((n) => n.userId === actor.userId && !n.readAt && (!wanted || wanted.has(n.id)))
      .map((n) => n.id)
    if (targets.length > 0) write((w) => w.markNotificationsRead(targets, nowIso()))
    return ok({ marked: targets.length })
  })
}

// ---- profile and preferences -----------------------------------------------------------------

export interface ProfileUpdate {
  name?: string
  /** '' or null removes the e-mail address */
  email?: string | null
  preferredLanguage?: User['preferredLanguage']
  locationId?: ID
}

/**
 * PATCH /api/v1/me — display name, e-mail, preferred language and district. Conflict
 * { reason: 'email_taken' } when another account uses the e-mail; validation
 * { reason: 'email_required' } when an e-mail sign-in account removes its e-mail.
 */
export function updateProfile(input: ProfileUpdate): Promise<ApiResponse<CurrentUser>> {
  return call('me.updateProfile', async () => {
    const value = parseInput(profileUpdateSchema, input)
    const db = await getDb()
    const actor = requireUser(getActor(db))
    const next: User = { ...actor.user }
    if (value.name !== undefined) next.name = value.name
    if (value.preferredLanguage !== undefined) next.preferredLanguage = value.preferredLanguage
    if (value.locationId !== undefined) {
      if (!dbIndex(db).locationById.has(value.locationId)) {
        throw fail.validation('Unknown location.', { reason: 'unknown_location' })
      }
      next.locationId = value.locationId
    }
    if (value.email !== undefined) {
      if (value.email) {
        const email = value.email
        const taken = db.users.some(
          (u) => u.id !== actor.userId && u.email?.toLowerCase() === email,
        )
        if (taken) throw fail.conflict('This e-mail is already used.', { reason: 'email_taken' })
        next.email = email
      } else {
        if (actor.user.signInMethod === 'email_password' || !actor.user.phone) {
          throw fail.validation('You sign in with this e-mail address.', {
            reason: 'email_required',
          })
        }
        delete next.email
        if (next.recoveryMethod === 'email') next.recoveryMethod = 'phone'
      }
    }
    write((w) => w.upsert('users', next))
    return ok(currentUserOf(await getDb(), { ...actor, user: next }))
  })
}

/** GET /api/v1/me/preferences — notification preferences and blocked sellers (with defaults). */
export function preferences(): Promise<
  ApiResponse<UserPreferences & { deletionGraceDays: number }>
> {
  return call('me.preferences', async () => {
    const db = await getDb()
    const actor = requireUser(getActor(db))
    return ok({
      ...preferencesOf(db, actor.userId),
      deletionGraceDays: db.settings.deletionGraceDays,
    })
  })
}

/** PATCH /api/v1/me/preferences — notification switches (only the given ones change). */
export function updatePreferences(patch: {
  notifications?: Partial<NotificationPreferences>
}): Promise<ApiResponse<UserPreferences>> {
  return call('me.updatePreferences', async () => {
    const value = parseInput(preferencesUpdateSchema, patch)
    const db = await getDb()
    const actor = requireUser(getActor(db))
    const current = preferencesOf(db, actor.userId)
    const next: UserPreferences = {
      ...current,
      notifications: { ...current.notifications, ...stripUndefined(value.notifications ?? {}) },
    }
    write((w) => w.setPreferences(actor.userId, next))
    return ok(next)
  })
}

function stripUndefined<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as Partial<T>
}

/**
 * POST /api/v1/me/deletion-request — asks support to delete the account (AlertDialog on
 * /account). Idempotent: a second request returns the first reference.
 */
export function requestDeletion(): Promise<ApiResponse<DeletionRequest>> {
  return call('me.requestDeletion', async () => {
    const db = await getDb()
    const actor = requireUser(getActor(db))
    const current = preferencesOf(db, actor.userId)
    if (current.deletionRequestedAt && current.deletionReference) {
      return ok({ reference: current.deletionReference, requestedAt: current.deletionRequestedAt })
    }
    const request: DeletionRequest = { reference: supportReference('DEL'), requestedAt: nowIso() }
    write((w) =>
      w.setPreferences(actor.userId, {
        ...current,
        deletionRequestedAt: request.requestedAt,
        deletionReference: request.reference,
      }),
    )
    return ok(request)
  })
}

// ---- enquiry history -------------------------------------------------------------------------

/**
 * GET /api/v1/me/enquiries — the buyer's recorded contact taps, newest first, with the listing
 * (null when it is no longer visible) and the seller's name.
 */
export function enquiryHistory(): Promise<ApiResponse<BuyerEnquiryView[]>> {
  return call('me.enquiryHistory', async () => {
    const db = await getDb()
    const actor = requireUser(getActor(db))
    const index = dbIndex(db)
    const now = nowMs()
    const rows = db.enquiries
      .filter((e) => e.buyerUserId === actor.userId)
      .sort((a, b) => b.lastTapAt.localeCompare(a.lastTapAt))
      .map((enquiry): BuyerEnquiryView => {
        const record =
          enquiry.listingType === 'car'
            ? index.carById.get(enquiry.listingId)
            : index.partById.get(enquiry.listingId)
        const seller = sellerOf(
          record ?? { sellerUserId: enquiry.sellerUserId, businessId: enquiry.businessId },
          db,
        )
        return {
          ...enquiry,
          listing: listingViewOf(enquiry, db, actor, now),
          sellerName: seller.name,
          listingTitle: record ? listingTitle(record) : '',
          listingRef: record?.ref ?? '',
        }
      })
    return ok(rows)
  })
}

// ---- privacy ---------------------------------------------------------------------------------

/** A business id or the user id of an individual seller → its seller summary, or null. */
function sellerSummaryById(db: Db, sellerId: ID): SellerSummary | null {
  const index = dbIndex(db)
  const business = index.businessById.get(sellerId)
  if (business) return businessSummary(business, db)
  const user = index.userById.get(sellerId)
  if (user && isSeller(user.role)) return individualSummary(user, db)
  return null
}

/** GET /api/v1/me/blocked-sellers — the sellers the user blocked, as seller cards. */
export function blockedSellers(): Promise<ApiResponse<SellerSummary[]>> {
  return call('me.blockedSellers', async () => {
    const db = await getDb()
    const actor = requireUser(getActor(db))
    const out: SellerSummary[] = []
    for (const id of preferencesOf(db, actor.userId).blockedSellerIds) {
      const summary = sellerSummaryById(db, id)
      if (summary) out.push(summary)
    }
    return ok(out)
  })
}

/**
 * POST /api/v1/me/blocked-sellers — blocks a seller (business id, or the user id of an individual
 * seller). Idempotent. Forbidden { reason: 'own_business' } for yourself or your own business.
 */
export function blockSeller(sellerId: ID): Promise<ApiResponse<UserPreferences>> {
  return call('me.blockSeller', async () => {
    const id = parseInput(idSchema, sellerId)
    const db = await getDb()
    const actor = requireUser(getActor(db))
    if (!sellerSummaryById(db, id)) throw fail.notFound('Seller')
    if (id === actor.userId || actor.memberships.some((m) => m.businessId === id)) {
      throw fail.forbidden('You cannot block yourself.', { reason: 'own_business' })
    }
    const current = preferencesOf(db, actor.userId)
    if (current.blockedSellerIds.includes(id)) return ok(current)
    const next = { ...current, blockedSellerIds: [...current.blockedSellerIds, id] }
    write((w) => w.setPreferences(actor.userId, next))
    return ok(next)
  })
}

/** DELETE /api/v1/me/blocked-sellers/:id — idempotent. */
export function unblockSeller(sellerId: ID): Promise<ApiResponse<UserPreferences>> {
  return call('me.unblockSeller', async () => {
    const id = parseInput(idSchema, sellerId)
    const db = await getDb()
    const actor = requireUser(getActor(db))
    const current = preferencesOf(db, actor.userId)
    if (!current.blockedSellerIds.includes(id)) return ok(current)
    const next = { ...current, blockedSellerIds: current.blockedSellerIds.filter((s) => s !== id) }
    write((w) => w.setPreferences(actor.userId, next))
    return ok(next)
  })
}

/**
 * PUT /api/v1/me/public-channels — which channels (call, WhatsApp) an INDIVIDUAL seller shows
 * buyers. Businesses set theirs with business.updateBusiness. At least one channel.
 */
export function setPublicChannels(
  channels: readonly ContactChannel[],
): Promise<ApiResponse<CurrentUser>> {
  return call('me.setPublicChannels', async () => {
    const value = parseInput(contactChannelsSchema, channels)
    const db = await getDb()
    const actor = requireUser(getActor(db))
    if (actor.user.role !== 'individual_seller') {
      throw fail.forbidden('Businesses set their public channels on the business profile.', {
        reason: 'role',
      })
    }
    const unique = Array.from(new Set(value))
    const next: User = { ...actor.user, publicChannels: unique }
    if (unique.includes('whatsapp') && !next.whatsapp) next.whatsapp = next.phone
    write((w) => w.upsert('users', next))
    return ok(currentUserOf(await getDb(), { ...actor, user: next }))
  })
}
