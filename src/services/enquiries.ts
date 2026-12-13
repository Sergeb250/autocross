import { z } from 'zod'
import { DAY, MINUTE, nowIso, nowMs } from '@/lib/clock'
import { kigaliDateKey } from '@/lib/dates'
import type {
  ApiResponse,
  ContactChannel,
  Enquiry,
  EnquiryStatus,
  ListingRef,
  Notification,
} from '@/types'
import { call, fail, ok, parseInput, randomId } from './api'
import { dbIndex, getDb, write, type Db } from './db'
import {
  enquiryChannelSchema,
  enquiryStatusSchema,
  idSchema,
  listingTypeSchema,
  sellerEnquiriesSchema,
} from './schemas'
import type { SellerEnquiryView } from './seller-types'
import { getActor, requireSeller, requireUser, type Actor, type SignedInActor } from './session'
import type { SellerContact } from './types'
import { canSeeListing, listingTitle, listingViewOf } from './views'

/**
 * Enquiries: every Call, WhatsApp and "Show contacts" tap is recorded (BRIEF §5). A WhatsApp tap
 * shows contact intent, not a completed sale. Repeat taps by the same person on the same channel
 * and listing within 10 minutes are merged into one enquiry (tapCount + 1) and are not counted
 * again in the listing's contact taps.
 */

/** Repeat taps inside this window are merged into the earlier enquiry. */
export const ENQUIRY_MERGE_WINDOW_MS = 10 * MINUTE

const contactSchema = z.object({
  listingType: listingTypeSchema,
  listingId: idSchema,
  channel: enquiryChannelSchema,
})

export interface ContactInput extends ListingRef {
  channel: Enquiry['channel']
}

export interface ContactResult extends SellerContact {
  /** the enquiry that was created or merged into; null when the seller taps their own listing */
  enquiryId: string | null
  /** true when the tap was merged into an enquiry from the last 10 minutes */
  merged: boolean
}

/** The public contact details of a listing's seller (only the channels the seller made public). */
export function sellerContactOf(
  db: Db,
  listing: { businessId?: string; sellerUserId: string },
): SellerContact {
  const index = dbIndex(db)
  const business = listing.businessId ? index.businessById.get(listing.businessId) : undefined
  if (business) {
    const channels = business.publicChannels
    return {
      name: business.name,
      channels,
      ...(channels.includes('call') ? { phone: business.phone } : {}),
      ...(channels.includes('whatsapp') ? { whatsapp: business.whatsapp } : {}),
    }
  }
  const user = index.userById.get(listing.sellerUserId)
  if (!user) throw fail.notFound('Seller')
  const channels: ContactChannel[] = user.publicChannels ?? ['call', 'whatsapp']
  return {
    name: user.name,
    channels,
    ...(channels.includes('call') ? { phone: user.phone } : {}),
    ...(channels.includes('whatsapp') ? { whatsapp: user.whatsapp ?? user.phone } : {}),
  }
}

function sameAsker(enquiry: Enquiry, actor: Actor): boolean {
  if (actor.userId) return enquiry.buyerUserId === actor.userId
  return !enquiry.buyerUserId && enquiry.visitorId === actor.visitorId
}

/**
 * POST /api/v1/enquiries — records a contact tap and returns the seller's public contact details.
 * Visitors can contact sellers (no login). Sellers tapping their own listing get the details
 * without an enquiry being recorded.
 */
export function contact(input: ContactInput): Promise<ApiResponse<ContactResult>> {
  return call('enquiries.contact', async () => {
    const value = parseInput(contactSchema, input)
    const db = await getDb()
    const actor = getActor(db)
    const index = dbIndex(db)
    const listing =
      value.listingType === 'car'
        ? index.carById.get(value.listingId)
        : index.partById.get(value.listingId)
    if (!listing || !canSeeListing(listing, actor)) throw fail.notFound('Listing')
    if (listing.status !== 'published') {
      throw fail.conflict('This listing is not available.', { reason: 'not_available' })
    }
    const details = sellerContactOf(db, listing)
    const ownListing =
      actor.userId !== null &&
      (listing.sellerUserId === actor.userId ||
        (listing.businessId !== undefined &&
          actor.memberships.some((m) => m.businessId === listing.businessId)))
    if (ownListing) return ok({ ...details, enquiryId: null, merged: false })

    const now = nowMs()
    const at = nowIso()
    const recent = db.enquiries.find(
      (e) =>
        e.listingType === value.listingType &&
        e.listingId === value.listingId &&
        e.channel === value.channel &&
        sameAsker(e, actor) &&
        now - Date.parse(e.lastTapAt) <= ENQUIRY_MERGE_WINDOW_MS,
    )
    if (recent) {
      const merged: Enquiry = { ...recent, tapCount: recent.tapCount + 1, lastTapAt: at }
      write((w) => w.upsert('enquiries', merged))
      return ok({ ...details, enquiryId: merged.id, merged: true })
    }

    const enquiry: Enquiry = {
      id: `enq-${randomId()}`,
      listingType: value.listingType,
      listingId: value.listingId,
      sellerUserId: listing.sellerUserId,
      ...(listing.businessId ? { businessId: listing.businessId } : {}),
      ...(actor.userId ? { buyerUserId: actor.userId } : { visitorId: actor.visitorId }),
      channel: value.channel,
      status: 'new',
      tapCount: 1,
      createdAt: at,
      lastTapAt: at,
    }
    const notification: Notification = {
      id: `ntf-${randomId()}`,
      userId: listing.sellerUserId,
      type: 'new_enquiry',
      payload: { channel: value.channel, title: listingTitle(listing) },
      href: '/dashboard/enquiries',
      createdAt: at,
    }
    write((w) => {
      w.upsert('enquiries', enquiry)
      w.upsert('notifications', notification)
      w.bumpStats(value, kigaliDateKey(now), { contactTaps: 1 })
    })
    return ok({ ...details, enquiryId: enquiry.id, merged: false })
  })
}

/** Enquiries created in the last `days` days (helper for dashboards). */
export function enquiriesSince(db: Db, days: number): Enquiry[] {
  const from = nowMs() - days * DAY
  return db.enquiries.filter((e) => Date.parse(e.createdAt) >= from)
}

// ---- seller side: enquiry list and status ----------------------------------------------------

/** The actor received this enquiry: their own listing, or a listing of a business they belong to. */
export function receivedBy(enquiry: Enquiry, actor: SignedInActor): boolean {
  if (enquiry.sellerUserId === actor.userId) return true
  return (
    enquiry.businessId !== undefined &&
    actor.memberships.some((m) => m.businessId === enquiry.businessId)
  )
}

/** An enquiry with the listing, its title and ref, and the buyer's name (null for visitors). */
export function toSellerEnquiryView(
  db: Db,
  actor: Actor,
  enquiry: Enquiry,
  now: number,
): SellerEnquiryView {
  const index = dbIndex(db)
  const record =
    enquiry.listingType === 'car'
      ? index.carById.get(enquiry.listingId)
      : index.partById.get(enquiry.listingId)
  const buyer = enquiry.buyerUserId ? index.userById.get(enquiry.buyerUserId) : undefined
  return {
    ...enquiry,
    listing: listingViewOf(enquiry, db, actor, now),
    buyerName: buyer?.name ?? null,
    listingTitle: record ? listingTitle(record) : '',
    listingRef: record?.ref ?? '',
  }
}

export interface SellerEnquiryFilters {
  /** only this business's enquiries (the actor must be a member) */
  businessId?: string
  status?: EnquiryStatus
  channel?: Enquiry['channel']
  limit?: number
}

/** The actor's received enquiries, newest tap first (helper shared with the dashboard). */
export function sellerEnquiriesOf(
  db: Db,
  actor: SignedInActor,
  filters: SellerEnquiryFilters = {},
): Enquiry[] {
  if (filters.businessId && !actor.memberships.some((m) => m.businessId === filters.businessId)) {
    throw fail.forbidden('You are not a member of this business.', { reason: 'not_member' })
  }
  const rows = db.enquiries
    .filter((e) => receivedBy(e, actor))
    .filter((e) => !filters.businessId || e.businessId === filters.businessId)
    .filter((e) => !filters.status || e.status === filters.status)
    .filter((e) => !filters.channel || e.channel === filters.channel)
    .sort((a, b) => b.lastTapAt.localeCompare(a.lastTapAt))
  return filters.limit ? rows.slice(0, filters.limit) : rows
}

/**
 * GET /api/v1/me/enquiries/received?businessId=&status=&channel= — the seller's enquiries
 * (own listings and their businesses' listings), newest first, with the buyer's name or null for
 * visitors ("Visitor"). A WhatsApp tap shows contact intent, not a completed sale.
 */
export function sellerEnquiries(
  filters: SellerEnquiryFilters = {},
): Promise<ApiResponse<SellerEnquiryView[]>> {
  return call('enquiries.received', async () => {
    const value = parseInput(sellerEnquiriesSchema, filters)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    const now = nowMs()
    return ok(
      sellerEnquiriesOf(db, actor, value).map((e) => toSellerEnquiryView(db, actor, e, now)),
    )
  })
}

/**
 * PATCH /api/v1/enquiries/:id — the seller's status select (new | contacted | closed). Only the
 * listing's seller and members of its business; forbidden { reason: 'not_owner' } otherwise.
 */
export function updateEnquiryStatus(
  id: string,
  status: EnquiryStatus,
): Promise<ApiResponse<SellerEnquiryView>> {
  return call('enquiries.updateStatus', async () => {
    const enquiryId = parseInput(idSchema, id)
    const next = parseInput(enquiryStatusSchema, status)
    const db = await getDb()
    const actor = requireUser(getActor(db))
    const enquiry = db.enquiries.find((e) => e.id === enquiryId)
    if (!enquiry) throw fail.notFound('Enquiry')
    if (!receivedBy(enquiry, actor)) {
      throw fail.forbidden('Only the seller can update this enquiry.', { reason: 'not_owner' })
    }
    const updated: Enquiry = { ...enquiry, status: next }
    if (enquiry.status !== next) write((w) => w.upsert('enquiries', updated))
    return ok(toSellerEnquiryView(await getDb(), actor, updated, nowMs()))
  })
}
