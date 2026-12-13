import { nowIso } from '@/lib/clock'
import { applyTransition, StatusTransitionError, type StatusActor } from '@/lib/status'
import type {
  AuditAction,
  AuditLog,
  AuditTargetType,
  CarListing,
  ID,
  ListingRef,
  ListingStatus,
  Notification,
  NotificationType,
  PartListing,
} from '@/types'
import { fail, randomId, type ApiError } from './api'
import { dbIndex, write, type Db } from './db'
import { statusActor, type SignedInActor } from './session'
import { listingTitle } from './views'

/**
 * Shared write helpers for the services: audit entries, notifications and listing status changes.
 * Every status change goes through changeListingStatus(), which checks lib/status rules (roles,
 * ownership, no self-approval, reasons), appends the status history, writes an audit entry and
 * notifies the seller of moderation decisions, all in one overlay write.
 */

export function auditEntry(input: {
  actorUserId: ID | 'system'
  action: AuditAction
  targetType: AuditTargetType
  targetId: ID
  reason?: string
  meta?: AuditLog['meta']
  at?: string
}): AuditLog {
  return {
    id: `aud-${randomId()}`,
    actorUserId: input.actorUserId,
    action: input.action,
    targetType: input.targetType,
    targetId: input.targetId,
    ...(input.reason ? { reason: input.reason } : {}),
    ...(input.meta ? { meta: input.meta } : {}),
    createdAt: input.at ?? nowIso(),
  }
}

export function notificationFor(input: {
  userId: ID
  type: NotificationType
  payload: Notification['payload']
  href?: string
  at?: string
}): Notification {
  return {
    id: `ntf-${randomId()}`,
    userId: input.userId,
    type: input.type,
    payload: input.payload,
    ...(input.href ? { href: input.href } : {}),
    createdAt: input.at ?? nowIso(),
  }
}

export type AnyListingRecord = CarListing | PartListing

/** The raw (merged) listing record for a ref, or null. */
export function listingRecord(db: Db, ref: ListingRef): AnyListingRecord | null {
  const index = dbIndex(db)
  return (
    (ref.listingType === 'car'
      ? index.carById.get(ref.listingId)
      : index.partById.get(ref.listingId)) ?? null
  )
}

/**
 * The stored record (overlay, else seed) without the demo's added views and taps. Use it as the
 * base of any listing write so the merged counters are never written back.
 */
export function rawListingRecord(
  db: Db,
  listingType: ListingRef['listingType'],
  id: ID,
): AnyListingRecord | null {
  if (listingType === 'car') {
    return db.overlay.records.cars[id] ?? db.seed.cars.find((c) => c.id === id) ?? null
  }
  return db.overlay.records.parts[id] ?? db.seed.parts.find((p) => p.id === id) ?? null
}

/** Turns a lib/status refusal into the matching API error. */
export function transitionError(error: StatusTransitionError): ApiError {
  switch (error.reason) {
    case 'not_owner':
    case 'not_staff':
      return fail.forbidden('You cannot change the status of this listing.', {
        reason: error.reason,
      })
    case 'self_approval':
      return fail.forbidden('Nobody can moderate their own listing.', { reason: 'self_approval' })
    case 'reason_required':
      return fail.validation('A reason is required.', { reason: 'reason_required' })
    default:
      return fail.conflict('This status change is not allowed.', { reason: error.reason })
  }
}

function auditActionFor(
  from: ListingStatus,
  to: ListingStatus,
  actor: StatusActor,
  takeDown: boolean,
): AuditAction {
  if (from === 'submitted' && to === 'published') {
    return actor.kind === 'system' ? 'listing.auto_approved' : 'listing.approved'
  }
  if (to === 'changes_requested') return 'listing.changes_requested'
  if (to === 'rejected') return 'listing.rejected'
  if (to === 'submitted') return 'listing.submitted'
  if (takeDown) return 'listing.taken_down'
  return 'listing.status_changed'
}

export interface StatusChangeOptions {
  reason?: string
  presetKey?: string
  /** extra audit metadata */
  meta?: AuditLog['meta']
  /** also write these records in the same overlay update */
  extra?: (w: Parameters<Parameters<typeof write>[0]>[0]) => void
}

/**
 * Moves a listing to `to` as `actor` (a signed-in user, or 'system' for auto-approval and
 * expiry). Throws ApiError on refusal. Returns the updated record.
 */
export function changeListingStatus<T extends AnyListingRecord>(
  db: Db,
  listing: T,
  listingType: ListingRef['listingType'],
  to: ListingStatus,
  actor: SignedInActor | 'system',
  options: StatusChangeOptions = {},
): T {
  const sActor: StatusActor = actor === 'system' ? { kind: 'system' } : statusActor(actor)
  const at = nowIso()
  let result: { listing: T }
  try {
    result = applyTransition(listing, to, sActor, {
      at,
      ...(options.reason ? { reason: options.reason } : {}),
      ...(options.presetKey ? { presetKey: options.presetKey } : {}),
      listingExpiryDays: db.settings.listingExpiryDays,
    })
  } catch (error) {
    if (error instanceof StatusTransitionError) throw transitionError(error)
    throw error
  }
  // The merged view adds the demo's views and taps to the counters; store the raw counters so
  // they are not counted twice.
  const raw = rawListingRecord(db, listingType, listing.id)
  if (raw) {
    result.listing = { ...result.listing, views: raw.views, contactTaps: raw.contactTaps }
  }
  const from = listing.status
  const actorId = actor === 'system' ? 'system' : actor.userId
  const ownerIsActor =
    actor !== 'system' &&
    (listing.sellerUserId === actor.userId ||
      (listing.businessId !== undefined &&
        actor.memberships.some((m) => m.businessId === listing.businessId)))
  const takeDown = to === 'archived' && actor !== 'system' && !ownerIsActor
  const audit = auditEntry({
    actorUserId: actorId,
    action: auditActionFor(from, to, sActor, takeDown),
    targetType: listingType,
    targetId: listing.id,
    ...(options.reason ? { reason: options.reason } : {}),
    meta: {
      from,
      to,
      ...(options.presetKey ? { preset: options.presetKey } : {}),
      ...options.meta,
    },
    at,
  })
  const title = listingTitle(listing)
  const dashboardHref = '/dashboard/inventory'
  let notification: Notification | null = null
  if (from === 'submitted' && to === 'published') {
    notification = notificationFor({
      userId: listing.sellerUserId,
      type: 'listing_approved',
      payload: { title },
      href: listingType === 'car' ? `/cars/${listing.slug}` : `/parts/${listing.slug}`,
      at,
    })
  } else if (to === 'changes_requested') {
    notification = notificationFor({
      userId: listing.sellerUserId,
      type: 'listing_changes_requested',
      payload: { title, reason: options.reason ?? '' },
      href: dashboardHref,
      at,
    })
  } else if (to === 'rejected' || takeDown) {
    notification = notificationFor({
      userId: listing.sellerUserId,
      type: 'listing_rejected',
      payload: { title, reason: options.reason ?? '' },
      href: dashboardHref,
      at,
    })
  }
  write((w) => {
    if (listingType === 'car') w.upsert('cars', result.listing as CarListing)
    else w.upsert('parts', result.listing as PartListing)
    w.appendAudit(audit)
    if (notification) w.upsert('notifications', notification)
    options.extra?.(w)
  })
  return result.listing
}
