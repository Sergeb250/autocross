import type {
  ID,
  ISODateTime,
  ListingStatus,
  ModerationNote,
  Role,
  StatusChange,
} from '@/types'
import { DAY } from './clock'
import { isStaff } from './permissions'

/**
 * Listing status workflow (BRIEF §7, blueprint §8):
 * draft → submitted → published | changes_requested | rejected; later paused, sold, out_of_stock,
 * expired, archived. Every change records who, when and why (StatusChange).
 *
 * Who may move a listing:
 * - owner (the seller, or an active member of the listing's business): draft→submitted,
 *   changes_requested→submitted, published→paused|sold|out_of_stock|archived,
 *   paused→published|archived, out_of_stock→published|archived, expired→submitted|archived,
 *   sold→archived, rejected→archived;
 * - staff (moderator, admin): the moderation decisions submitted→published|changes_requested|rejected
 *   and take-downs published|paused|out_of_stock→archived. Changes requested, rejections and
 *   take-downs need a reason. Staff can NEVER decide on their own listing or a listing of a
 *   business they belong to (no self-approval);
 * - system: auto-approval submitted→published (moderation mode "new sellers only") and expiry
 *   published→expired.
 */

export const STATUS_TRANSITIONS: Record<ListingStatus, readonly ListingStatus[]> = {
  draft: ['submitted'],
  submitted: ['published', 'changes_requested', 'rejected'],
  changes_requested: ['submitted'],
  published: ['paused', 'sold', 'out_of_stock', 'expired', 'archived'],
  paused: ['published', 'archived'],
  out_of_stock: ['published', 'archived'],
  expired: ['submitted', 'archived'],
  sold: ['archived'],
  rejected: ['archived'],
  archived: [],
}

const OWNER_TRANSITIONS: Record<ListingStatus, readonly ListingStatus[]> = {
  draft: ['submitted'],
  submitted: [],
  changes_requested: ['submitted'],
  published: ['paused', 'sold', 'out_of_stock', 'archived'],
  paused: ['published', 'archived'],
  out_of_stock: ['published', 'archived'],
  expired: ['submitted', 'archived'],
  sold: ['archived'],
  rejected: ['archived'],
  archived: [],
}

/** Statuses a moderator may take a listing down from. */
const TAKE_DOWN_FROM: readonly ListingStatus[] = ['published', 'paused', 'out_of_stock']

export type StatusActor =
  | { kind: 'system' }
  | {
      kind: 'user'
      userId: ID
      role: Role
      /** ids of the businesses the actor is an ACTIVE member of */
      businessIds: readonly ID[]
    }

export type TransitionDenial =
  /** not in STATUS_TRANSITIONS */
  | 'invalid_transition'
  /** a staff member deciding on their own (or their business's) listing */
  | 'self_approval'
  /** a moderation decision or take-down by someone who is not staff */
  | 'not_staff'
  /** an owner transition by someone who does not own the listing */
  | 'not_owner'
  /** changes requested, rejection and take-down need a reason */
  | 'reason_required'
  /** only the system may do this (expiry) */
  | 'system_only'

export type TransitionCheck = { ok: true } | { ok: false; reason: TransitionDenial }

export interface StatusSubject {
  status: ListingStatus
  sellerUserId: ID
  businessId?: ID
}

export function isTransitionAllowed(from: ListingStatus, to: ListingStatus): boolean {
  return STATUS_TRANSITIONS[from].includes(to)
}

export function nextStatuses(from: ListingStatus): readonly ListingStatus[] {
  return STATUS_TRANSITIONS[from]
}

/** submitted → published | changes_requested | rejected */
export function isModerationDecision(from: ListingStatus, to: ListingStatus): boolean {
  return from === 'submitted' && (to === 'published' || to === 'changes_requested' || to === 'rejected')
}

function isTakeDown(from: ListingStatus, to: ListingStatus): boolean {
  return to === 'archived' && TAKE_DOWN_FROM.includes(from)
}

/** The actor is the seller or an active member of the listing's business. */
export function actorOwns(actor: StatusActor, listing: StatusSubject): boolean {
  if (actor.kind !== 'user') return false
  if (listing.sellerUserId === actor.userId) return true
  return Boolean(listing.businessId && actor.businessIds.includes(listing.businessId))
}

function needsReason(to: ListingStatus): boolean {
  return to === 'changes_requested' || to === 'rejected'
}

/**
 * Can this actor move the listing to `to`? Owner rules are checked first, so a staff member who
 * owns a listing can still pause or sell it, but can never moderate it.
 */
export function canTransition(
  listing: StatusSubject,
  to: ListingStatus,
  actor: StatusActor,
  options: { reason?: string } = {},
): TransitionCheck {
  const from = listing.status
  if (!isTransitionAllowed(from, to)) return { ok: false, reason: 'invalid_transition' }
  const hasReason = Boolean(options.reason && options.reason.trim().length > 0)

  if (actor.kind === 'system') {
    if ((from === 'submitted' && to === 'published') || (from === 'published' && to === 'expired')) {
      return { ok: true }
    }
    return { ok: false, reason: 'invalid_transition' }
  }

  if (to === 'expired') return { ok: false, reason: 'system_only' }

  const owns = actorOwns(actor, listing)

  if (isModerationDecision(from, to)) {
    if (!isStaff(actor.role)) return { ok: false, reason: 'not_staff' }
    if (owns) return { ok: false, reason: 'self_approval' }
    if (needsReason(to) && !hasReason) return { ok: false, reason: 'reason_required' }
    return { ok: true }
  }

  if (owns && OWNER_TRANSITIONS[from].includes(to)) return { ok: true }

  if (isTakeDown(from, to) && isStaff(actor.role)) {
    if (owns) return { ok: false, reason: 'self_approval' }
    if (!hasReason) return { ok: false, reason: 'reason_required' }
    return { ok: true }
  }

  return { ok: false, reason: owns ? 'invalid_transition' : 'not_owner' }
}

export class StatusTransitionError extends Error {
  readonly reason: TransitionDenial

  constructor(reason: TransitionDenial, from: ListingStatus, to: ListingStatus) {
    super(`Status change ${from} → ${to} is not allowed: ${reason}`)
    this.name = 'StatusTransitionError'
    this.reason = reason
  }
}

export interface TransitionOptions {
  /** ISO time of the change (demo clock) */
  at: ISODateTime
  reason?: string
  /** moderation preset key, e.g. "plate_mismatch" */
  presetKey?: string
  /** admin setting: a newly approved listing expires this many days after approval */
  listingExpiryDays?: number
}

export interface StatusFields extends StatusSubject {
  statusHistory: StatusChange[]
  updatedAt: ISODateTime
  publishedAt?: ISODateTime
  expiresAt?: ISODateTime
  moderation?: ModerationNote
}

/**
 * Applies an allowed transition: returns the updated listing (status, history, timestamps,
 * moderation note) and the StatusChange that was appended. Throws StatusTransitionError when
 * canTransition() refuses.
 */
export function applyTransition<T extends StatusFields>(
  listing: T,
  to: ListingStatus,
  actor: StatusActor,
  options: TransitionOptions,
): { listing: T; change: StatusChange } {
  const from = listing.status
  const check = canTransition(listing, to, actor, { reason: options.reason })
  if (!check.ok) throw new StatusTransitionError(check.reason, from, to)

  const byUserId = actor.kind === 'user' ? actor.userId : 'system'
  const reason = options.reason?.trim()
  const change: StatusChange = {
    from,
    to,
    byUserId,
    at: options.at,
    ...(reason ? { reason } : {}),
  }

  const next: T = {
    ...listing,
    status: to,
    statusHistory: [...listing.statusHistory, change],
    updatedAt: options.at,
  }

  if (to === 'published') {
    if (!next.publishedAt) next.publishedAt = options.at
    if (from === 'submitted') {
      if (options.listingExpiryDays && options.listingExpiryDays > 0) {
        next.expiresAt = new Date(Date.parse(options.at) + options.listingExpiryDays * DAY).toISOString()
      }
      // an approval clears the previous moderator note
      delete next.moderation
    }
  }

  const staffDecision =
    actor.kind === 'user' && (isModerationDecision(from, to) || (isTakeDown(from, to) && !actorOwns(actor, listing)))
  if (staffDecision && reason && to !== 'published') {
    next.moderation = {
      reason,
      ...(options.presetKey ? { presetKey: options.presetKey } : {}),
      byUserId,
      at: options.at,
    }
  }

  return { listing: next, change }
}
