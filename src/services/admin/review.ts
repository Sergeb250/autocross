import { z } from 'zod'
import { nowIso, nowMs } from '@/lib/clock'
import { toRwfMinor } from '@/lib/money'
import { normalizePartNumber } from '@/lib/search-parser'
import type {
  ApiResponse,
  CarListing,
  ListingRef,
  ListingStatus,
  ListingType,
  MediaKind,
  PartListing,
} from '@/types'
import { call, fail, ok, parseInput } from '../api'
import { dbIndex, write, type Db } from '../db'
import { auditEntry, changeListingStatus, type AnyListingRecord } from '../records'
import { listingRefSchema, listingTypeSchema } from '../schemas'
import type { CarView } from '../types'
import { toCarView, toPartView } from '../views'
import {
  allListings,
  isCar,
  listingSummary,
  median,
  mergedListing,
  personRef,
  rawListing,
  sellerHistory,
  staffContext,
  staffOwnsListing,
  submittedAtOf,
} from './shared'
import {
  MODERATION_PRESET_KEYS,
  type AdminListingSummary,
  type ChecklistHint,
  type ChecklistItem,
  type ChecklistState,
  type ModerationDecision,
  type ModerationPreset,
  type ModerationPresetKey,
  type PlateCheckRow,
  type PrivateFields,
  type ReviewDetail,
  type ReviewQueueItem,
  type StaffSellerContact,
  type StatusHistoryEntry,
} from './types'

/**
 * Review queue (BRIEF §9 /admin "Review queue"): moderators and admins (section "review").
 * Staff see the private fields (VIN, plate number) and a computed checklist. Decisions go through
 * changeListingStatus (records.ts), which enforces lib/status — including NO SELF-APPROVAL — and
 * writes the status history, the moderator note, the audit entry (listing.approved /
 * listing.changes_requested / listing.rejected) and the seller's notification.
 */

/** Cars need 4–20 photos (BRIEF §5 Uploads); parts at least one. */
export const PHOTO_LIMITS: Record<ListingType, { min: number; max: number }> = {
  car: { min: 4, max: 20 },
  part: { min: 1, max: 20 },
}

/** Photo kinds a car listing is expected to show. */
const EXPECTED_CAR_KINDS: readonly MediaKind[] = ['exterior', 'interior']

/** price / median inside this band is plausible; inside the wider band it is a warning. */
const PRICE_OK = { min: 0.6, max: 1.5 }
const PRICE_WARN = { min: 0.4, max: 2.5 }
/** fewer comparables than this in the same generation → compare with every generation of the model */
const MIN_GENERATION_SAMPLE = 3

/** Rwandan private plate, e.g. "RAD 123 A". */
const PLATE_RE = /^R[A-Z]{2}\s?\d{3}\s?[A-Z]$/i
/** 17-character VIN without I, O or Q. */
const VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/i
/** Rwandan mobile number in E.164 (+250 72/73/78/79 and 7 digits). */
const RW_MOBILE_RE = /^\+2507[2389]\d{7}$/

const DECISION_STATUS: Record<ModerationDecision, ListingStatus> = {
  approve: 'published',
  return: 'changes_requested',
  reject: 'rejected',
}

const PRESETS: ModerationPreset[] = [
  { key: 'plate_mismatch', decisions: ['return', 'reject'] },
  { key: 'photos_unclear', decisions: ['return'] },
  { key: 'price_implausible', decisions: ['return', 'reject'] },
  { key: 'missing_details', decisions: ['return'] },
  { key: 'wrong_category', decisions: ['return', 'reject'] },
  { key: 'duplicate', decisions: ['reject'] },
]

// ---------------------------------------------------------------------------------------------
// queue

const queueSchema = z.object({ listingType: listingTypeSchema.optional() })

function queueItem(
  db: Db,
  listing: AnyListingRecord,
  actor: Parameters<typeof staffOwnsListing>[0],
  now: number,
): ReviewQueueItem {
  const submittedAt = submittedAtOf(listing)
  const lastSubmit = [...listing.statusHistory].reverse().find((c) => c.to === 'submitted')
  const submitter =
    lastSubmit && lastSubmit.byUserId !== 'system' ? lastSubmit.byUserId : listing.sellerUserId
  return {
    ...listingSummary(db, listing, now),
    submittedAt,
    resubmission: listing.statusHistory.some((c) => c.to === 'changes_requested'),
    submittedBy: personRef(db, submitter),
    sellerHistory: sellerHistory(db, listing, now),
    ownListing: staffOwnsListing(actor, listing),
    plateRecheck: isOpenPlateCheck(listing),
  }
}

/**
 * GET /api/v1/admin/review-queue?type=car|part — submitted listings, oldest submission first,
 * with the seller summary and the seller's history (published count, account age, earlier
 * rejections). `ownListing` marks listings the signed-in staff member may not decide on.
 */
export function reviewQueue(
  input: { listingType?: ListingType } = {},
): Promise<ApiResponse<ReviewQueueItem[]>> {
  return call('admin.reviewQueue', async () => {
    const { listingType } = parseInput(queueSchema, input)
    const { db, actor } = await staffContext('review')
    const now = nowMs()
    const items = allListings(db)
      .filter(
        (entry) =>
          entry.listing.status === 'submitted' &&
          (!listingType || entry.listingType === listingType),
      )
      .map((entry) => queueItem(db, entry.listing, actor, now))
      .sort(
        (a, b) =>
          Date.parse(a.submittedAt) - Date.parse(b.submittedAt) || a.ref.localeCompare(b.ref),
      )
    return ok(items)
  })
}

// ---------------------------------------------------------------------------------------------
// checklist

const STATE_RANK: Record<ChecklistState, number> = { ok: 0, unknown: 1, warning: 2, problem: 3 }

function worst(states: ChecklistState[]): ChecklistState {
  return states.reduce<ChecklistState>(
    (acc, s) => (STATE_RANK[s] > STATE_RANK[acc] ? s : acc),
    'ok',
  )
}

function photosItem(listing: AnyListingRecord): ChecklistItem {
  const type: ListingType = isCar(listing) ? 'car' : 'part'
  const { min, max } = PHOTO_LIMITS[type]
  const count = listing.media.length
  const hints: ChecklistHint[] = [{ code: 'photo_count', count, min, max }]
  const states: ChecklistState[] = [count < min ? 'problem' : count > max ? 'warning' : 'ok']
  if (type === 'car') {
    const kinds = new Set(listing.media.map((m) => m.kind))
    const missing = EXPECTED_CAR_KINDS.filter((kind) => !kinds.has(kind))
    if (missing.length > 0) {
      hints.push({ code: 'missing_photo_kinds', kinds: missing })
      states.push('warning')
    }
  }
  return { key: 'photos_match', state: worst(states), hints }
}

function priceState(ratio: number): ChecklistState {
  if (ratio >= PRICE_OK.min && ratio <= PRICE_OK.max) return 'ok'
  if (ratio >= PRICE_WARN.min && ratio <= PRICE_WARN.max) return 'warning'
  return 'problem'
}

function priceItem(db: Db, listing: AnyListingRecord): ChecklistItem {
  const fx = db.settings.fxRwfPerUsd
  const index = dbIndex(db)
  let comparables: number[] = []
  let basis: 'generation' | 'model' | 'part_number' = 'generation'
  if (isCar(listing)) {
    const model = index.catalogue.modelById.get(
      index.catalogue.variantById.get(listing.variantId)?.modelId ?? '',
    )
    const published = db.cars.filter((c) => c.id !== listing.id && c.status === 'published')
    const modelOf = (car: CarListing) =>
      index.catalogue.modelById.get(index.catalogue.variantById.get(car.variantId)?.modelId ?? '')
    if (model) {
      comparables = published
        .filter((c) => modelOf(c)?.id === model.id)
        .map((c) => toRwfMinor(c.price, fx))
      if (comparables.length < MIN_GENERATION_SAMPLE) {
        const wider = published
          .filter((c) => {
            const other = modelOf(c)
            return other !== undefined && other.makeId === model.makeId && other.slug === model.slug
          })
          .map((c) => toRwfMinor(c.price, fx))
        if (wider.length > comparables.length) {
          comparables = wider
          basis = 'model'
        }
      }
    }
  } else {
    basis = 'part_number'
    const number = normalizePartNumber(listing.oemNumber)
    comparables = db.parts
      .filter(
        (p: PartListing) =>
          p.id !== listing.id &&
          p.status === 'published' &&
          ((number.length > 0 && normalizePartNumber(p.oemNumber) === number) ||
            (listing.catalogPartId !== undefined && p.catalogPartId === listing.catalogPartId)),
      )
      .map((p) => toRwfMinor(p.price, fx))
  }
  const mid = median(comparables)
  if (mid === null || mid <= 0) {
    return { key: 'price_plausible', state: 'unknown', hints: [{ code: 'no_comparables' }] }
  }
  const price = toRwfMinor(listing.price, fx)
  const ratio = Math.round((price / mid) * 100) / 100
  return {
    key: 'price_plausible',
    state: priceState(ratio),
    hints: [
      {
        code: 'price_vs_median',
        price: { amountMinor: price, currency: 'RWF' },
        median: { amountMinor: mid, currency: 'RWF' },
        ratio,
        sample: comparables.length,
        basis,
      },
    ],
  }
}

function compactId(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

/** Statuses of other listings that make a shared plate or VIN suspicious. */
const LIVE_STATUSES: ReadonlySet<ListingStatus> = new Set([
  'submitted',
  'published',
  'paused',
  'changes_requested',
  'out_of_stock',
])

function plateItem(db: Db, car: CarListing): ChecklistItem {
  const hints: ChecklistHint[] = []
  const states: ChecklistState[] = []
  const plate = car.plateNumberPrivate?.trim()
  if (!plate) {
    hints.push({ code: 'plate_missing' })
    states.push('problem')
  } else if (!PLATE_RE.test(plate)) {
    hints.push({ code: 'plate_format' })
    states.push('warning')
  } else {
    hints.push({ code: 'compare_plate_with_photos' })
    states.push('ok')
  }
  const vin = car.vinPrivate?.trim()
  if (!vin) {
    hints.push({ code: 'vin_missing' })
    states.push('warning')
  } else if (!VIN_RE.test(vin)) {
    hints.push({ code: 'vin_format' })
    states.push('warning')
  }
  for (const other of db.cars) {
    if (other.id === car.id || !LIVE_STATUSES.has(other.status)) continue
    const field =
      plate && other.plateNumberPrivate && compactId(other.plateNumberPrivate) === compactId(plate)
        ? 'plate'
        : vin && other.vinPrivate && compactId(other.vinPrivate) === compactId(vin)
          ? 'vin'
          : null
    if (field) {
      hints.push({
        code: 'duplicate_listing',
        listingType: 'car',
        listingId: other.id,
        ref: other.ref,
        field,
      })
      states.push('problem')
    }
  }
  return { key: 'plate_present', state: worst(states), hints }
}

function partNumberItem(part: PartListing): ChecklistItem {
  const hints: ChecklistHint[] = []
  const states: ChecklistState[] = ['ok']
  if (!part.oemNumber.trim()) {
    hints.push({ code: 'oem_missing' })
    states.push('problem')
  }
  if (!part.media.some((m) => m.kind === 'part_number')) {
    hints.push({ code: 'part_number_photo_missing' })
    states.push('warning')
  }
  return { key: 'part_number_present', state: worst(states), hints }
}

/** The seller's numbers as staff see them, and the contact checklist item. */
function contactOf(
  db: Db,
  listing: AnyListingRecord,
): { contact: StaffSellerContact; item: ChecklistItem } {
  const index = dbIndex(db)
  const business = listing.businessId ? index.businessById.get(listing.businessId) : undefined
  const user = index.userById.get(listing.sellerUserId)
  const contact: StaffSellerContact = business
    ? {
        name: business.name,
        phone: business.phone,
        whatsapp: business.whatsapp,
        channels: business.publicChannels.slice(),
      }
    : {
        name: user?.name ?? '',
        phone: user?.phone ?? '',
        ...(user?.whatsapp || user?.phone ? { whatsapp: user.whatsapp ?? user.phone } : {}),
        channels: (user?.publicChannels ?? ['call', 'whatsapp']).slice(),
      }
  const hints: ChecklistHint[] = []
  const states: ChecklistState[] = ['ok']
  if (business?.status === 'suspended' || user?.status === 'suspended' || !user) {
    hints.push({ code: 'seller_suspended' })
    states.push('problem')
  }
  if (contact.channels.length === 0) {
    hints.push({ code: 'no_public_channel' })
    states.push('problem')
  }
  if (!RW_MOBILE_RE.test(contact.phone)) {
    hints.push({ code: 'phone_invalid', phone: contact.phone })
    states.push('problem')
  }
  if (
    contact.channels.includes('whatsapp') &&
    (!contact.whatsapp || !RW_MOBILE_RE.test(contact.whatsapp))
  ) {
    hints.push({ code: 'whatsapp_invalid', phone: contact.whatsapp ?? '' })
    states.push('problem')
  }
  return { contact, item: { key: 'contact_valid', state: worst(states), hints } }
}

/** The computed checklist of a listing (exported for tests). */
export function checklistFor(db: Db, listing: AnyListingRecord): ChecklistItem[] {
  return [
    photosItem(listing),
    priceItem(db, listing),
    isCar(listing) ? plateItem(db, listing) : partNumberItem(listing),
    contactOf(db, listing).item,
  ]
}

// ---------------------------------------------------------------------------------------------
// item

/** The car view without the VIN and the plate number (they come only through revealPrivate). */
function withoutPrivateFields(view: CarView): Omit<CarView, 'vinPrivate' | 'plateNumberPrivate'> {
  const { vinPrivate: _vin, plateNumberPrivate: _plate, ...rest } = view
  return rest
}

/**
 * GET /api/v1/admin/review-queue/:listingType/:listingId — the full listing for staff (the VIN and
 * the plate number only as 'provided' flags: revealPrivate() returns them), seller history, the seller's numbers, the status history with names,
 * and the checklist: photos match the listing (count and kinds), price plausible (against the
 * median of published listings of the same model generation, or of the whole model when that
 * generation has fewer than 3, or of the same OEM number for parts), plate number present (format
 * and duplicates; parts: OEM number and a part-number photo), contact valid.
 * Any status may be opened; `canDecide` is false unless it is submitted and not the staff
 * member's own listing.
 */
export function reviewItem(ref: ListingRef): Promise<ApiResponse<ReviewDetail>> {
  return call('admin.reviewItem', async () => {
    const value = parseInput(listingRefSchema, ref)
    const { db, actor } = await staffContext('review')
    const listing = mergedListing(db, value)
    if (!listing) throw fail.notFound('Listing')
    const now = nowMs()
    const own = staffOwnsListing(actor, listing)
    const submitted = listing.status === 'submitted'
    const { contact } = contactOf(db, listing)
    const lastSubmit = [...listing.statusHistory].reverse().find((c) => c.to === 'submitted')
    const submitter =
      lastSubmit && lastSubmit.byUserId !== 'system' ? lastSubmit.byUserId : listing.sellerUserId
    const history: StatusHistoryEntry[] = listing.statusHistory.map((change) => ({
      ...change,
      by: change.byUserId === 'system' ? null : personRef(db, change.byUserId),
    }))
    const staffFields = {
      statusHistory: listing.statusHistory.slice(),
      ...(listing.moderation ? { moderation: listing.moderation } : {}),
    }
    const base = {
      summary: listingSummary(db, listing, now),
      submittedAt: submittedAtOf(listing),
      submittedBy: personRef(db, submitter),
      sellerHistory: sellerHistory(db, listing, now),
      contact,
      checklist: checklistFor(db, listing),
      history,
      canDecide: submitted && !own,
      ...(own
        ? { blockedReason: 'self_approval' as const }
        : !submitted
          ? { blockedReason: 'not_submitted' as const }
          : {}),
    }
    const detail: ReviewDetail = isCar(listing)
      ? {
          ...base,
          listingType: 'car',
          listing: { ...withoutPrivateFields(toCarView(listing, db, actor, now)), ...staffFields },
        }
      : {
          ...base,
          listingType: 'part',
          listing: { ...toPartView(listing, db, now), ...staffFields },
        }
    return ok(detail)
  })
}

/** GET /api/v1/admin/moderation-presets — preset keys for Return / Reject (text comes from i18n). */
export function moderationPresets(): Promise<ApiResponse<ModerationPreset[]>> {
  return call('admin.moderationPresets', async () => {
    await staffContext('review')
    return ok(PRESETS.map((preset) => ({ key: preset.key, decisions: preset.decisions.slice() })))
  })
}

// ---------------------------------------------------------------------------------------------
// decide

const decideSchema = z.object({
  decision: z.enum(['approve', 'return', 'reject']),
  reason: z.string().trim().max(500).optional(),
  presetKey: z.enum(MODERATION_PRESET_KEYS).optional(),
})

export interface DecideInput {
  decision: ModerationDecision
  /** required for return and reject (shown to the seller) */
  reason?: string
  /** the preset the reason came from, kept on the moderator note */
  presetKey?: ModerationPresetKey
}

/**
 * POST /api/v1/admin/listings/:listingType/:listingId/decision — approve and publish, return for
 * changes, or reject a SUBMITTED listing. Return and reject need a reason (validation_error,
 * details.reason 'reason_required'). Deciding on one's own listing (or one's business's) is
 * forbidden (details.reason 'self_approval'); a listing that is not submitted is a conflict
 * (details.reason 'invalid_transition'). Audit entry, status history, moderator note and seller
 * notification are written by changeListingStatus. Returns the updated listing summary.
 */
export function decide(
  ref: ListingRef,
  input: DecideInput,
): Promise<ApiResponse<AdminListingSummary>> {
  return call('admin.decide', async () => {
    const target = parseInput(listingRefSchema, ref)
    const value = parseInput(decideSchema, input)
    const { db, actor } = await staffContext('review', 'listings.moderate')
    const listing = rawListing(db, target)
    if (!listing) throw fail.notFound('Listing')
    const reason = value.reason && value.reason.length > 0 ? value.reason : undefined
    if (value.decision !== 'approve' && !reason) {
      throw fail.validation('A reason is required.', { reason: 'reason_required' })
    }
    const updated = changeListingStatus(
      db,
      listing,
      target.listingType,
      DECISION_STATUS[value.decision],
      actor,
      {
        ...(reason ? { reason } : {}),
        ...(value.presetKey && value.decision !== 'approve' ? { presetKey: value.presetKey } : {}),
        meta: { decision: value.decision },
      },
    )
    return ok(listingSummary(db, updated))
  })
}

// ---------------------------------------------------------------------------------------------
// private fields

/**
 * POST /api/v1/admin/listings/car/:listingId/private-fields — the VIN and the plate number of a car,
 * for staff holding 'listings.moderate' (review queue and plate checks). Every call writes the
 * audit entry 'listing.private_viewed' (meta: which fields exist and the listing status), so the
 * security log shows who looked at which car's private fields and when.
 */
export function revealPrivate(ref: ListingRef): Promise<ApiResponse<PrivateFields>> {
  return call('admin.revealPrivate', async () => {
    const target = parseInput(listingRefSchema, ref)
    const { db, actor } = await staffContext('review', 'listings.moderate')
    if (target.listingType !== 'car') {
      throw fail.badRequest('Only cars have a VIN and a plate number.', { reason: 'not_a_car' })
    }
    const car = rawListing(db, target)
    if (!car || !isCar(car)) throw fail.notFound('Listing')
    const vin = car.vinPrivate?.trim() || null
    const plate = car.plateNumberPrivate?.trim() || null
    const at = nowIso()
    write((w) =>
      w.appendAudit(
        auditEntry({
          actorUserId: actor.userId,
          action: 'listing.private_viewed',
          targetType: 'car',
          targetId: car.id,
          meta: { vin: vin !== null, plate: plate !== null, status: car.status },
          at,
        }),
      ),
    )
    return ok({ vin, plate, viewedAt: at })
  })
}

// ---------------------------------------------------------------------------------------------
// plate checks

/**
 * A car whose latest moderator note is a plate-number return that is still open: returned for
 * changes (waiting for the seller) or sent back for review (the note stays until a new decision).
 */
export function isOpenPlateCheck(listing: AnyListingRecord): boolean {
  return (
    isCar(listing) &&
    listing.moderation?.presetKey === 'plate_mismatch' &&
    (listing.status === 'changes_requested' || listing.status === 'submitted')
  )
}

/**
 * GET /api/v1/admin/plate-checks — cars returned because the plate number in the photos did not
 * match the plate number field: 'awaiting_seller' (status changes_requested) or 'resubmitted'
 * (back in the review queue). Resubmitted first (oldest resubmission first), then the rest
 * (latest return first). Moderators, admins and the owner (section "returns").
 */
export function plateChecks(): Promise<ApiResponse<PlateCheckRow[]>> {
  return call('admin.plateChecks', async () => {
    const { db } = await staffContext('returns')
    const now = nowMs()
    const rows = allListings(db)
      .filter(({ listing }) => isOpenPlateCheck(listing))
      .map(({ listing }): PlateCheckRow => {
        const note = listing.moderation!
        const resubmitted = listing.status === 'submitted'
        return {
          ...listingSummary(db, listing, now),
          plateCheck: resubmitted ? 'resubmitted' : 'awaiting_seller',
          returnedBy: personRef(db, note.byUserId),
          returnedAt: note.at,
          reason: note.reason,
          ...(resubmitted ? { resubmittedAt: submittedAtOf(listing) } : {}),
        }
      })
      .sort((a, b) => {
        if (a.plateCheck !== b.plateCheck) return a.plateCheck === 'resubmitted' ? -1 : 1
        if (a.plateCheck === 'resubmitted') {
          return Date.parse(a.resubmittedAt ?? a.returnedAt) - Date.parse(b.resubmittedAt ?? b.returnedAt)
        }
        return Date.parse(b.returnedAt) - Date.parse(a.returnedAt)
      })
    return ok(rows)
  })
}
