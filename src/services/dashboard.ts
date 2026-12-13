import { z } from 'zod'
import { DAY, nowIso, nowMs } from '@/lib/clock'
import { kigaliDateKey } from '@/lib/dates'
import { isFeaturedAt } from '@/lib/listing-query'
import { canEditListing, isStaff } from '@/lib/permissions'
import { isStockStale, LOW_STOCK_THRESHOLD } from '@/lib/stock'
import type {
  ApiResponse,
  CarListing,
  ID,
  ISODate,
  ListingRef,
  ListingStatus,
  ListingType,
  Notification,
  PartListing,
  Promotion,
} from '@/types'
import { call, fail, ok, parseInput, randomId } from './api'
import { dbIndex, getDb, write, type Db } from './db'
import { sellerEnquiriesOf, toSellerEnquiryView } from './enquiries'
import { listingRecord, notificationFor, type AnyListingRecord } from './records'
import { idSchema, listingRefSchema, promotionRequestSchema } from './schemas'
import type {
  Kpi,
  NeedsAttentionItem,
  PerformanceRow,
  SellerBusiness,
  SellerOverview,
  SellerPerformance,
  SeriesPoint,
} from './seller-types'
import { getActor, permissionActor, requireSeller, type SignedInActor } from './session'
import { canSeeListing, listingTitle } from './views'

/**
 * Seller dashboard (BRIEF §9 /dashboard): business switcher, overview KPIs and chart, needs
 * attention, performance per listing and featured-placement requests. Every function takes an
 * optional `businessId` (the switcher): with it, only that business's listings count (the actor
 * must be a member); without it, all the seller's own and business listings count.
 *
 * KPI periods are Kigali calendar days: the last 30 days (today included) against the 30 days
 * before, summed from the daily stats. Active listings and pending review compare now with the
 * status each listing had 30 days ago (replayed from its status history).
 */

export const KPI_DAYS = 30
/** "Expiring soon" in Needs attention. */
export const EXPIRING_SOON_DAYS = 7

const scopeSchema = z.object({ businessId: idSchema.optional() })

interface Scoped {
  businessId: ID | null
  cars: CarListing[]
  parts: PartListing[]
}

function scoped(db: Db, actor: SignedInActor, businessId: ID | undefined): Scoped {
  if (businessId && !actor.memberships.some((m) => m.businessId === businessId)) {
    throw fail.forbidden('You are not a member of this business.', { reason: 'not_member' })
  }
  const pActor = permissionActor(actor)
  const inScope = (l: AnyListingRecord) =>
    canEditListing(pActor, l) && (!businessId || l.businessId === businessId)
  return {
    businessId: businessId ?? null,
    cars: db.cars.filter(inScope),
    parts: db.parts.filter(inScope),
  }
}

function eachListing(scope: Scoped): { listingType: ListingType; listing: AnyListingRecord }[] {
  return [
    ...scope.cars.map((listing) => ({ listingType: 'car' as const, listing })),
    ...scope.parts.map((listing) => ({ listingType: 'part' as const, listing })),
  ]
}

/** Kigali day keys, oldest first: `count` days ending `offset` days before today. */
function dayKeys(now: number, count: number, offset = 0): ISODate[] {
  const out: ISODate[] = []
  for (let i = offset + count - 1; i >= offset; i--) out.push(kigaliDateKey(now - i * DAY))
  return out
}

type StatsIndex = Map<string, Map<ISODate, { views: number; contactTaps: number }>>

function statsIndex(db: Db): StatsIndex {
  const index: StatsIndex = new Map()
  for (const row of db.dailyStats) {
    const key = `${row.listingType}:${row.listingId}`
    let byDay = index.get(key)
    if (!byDay) index.set(key, (byDay = new Map()))
    const before = byDay.get(row.date)
    byDay.set(row.date, {
      views: (before?.views ?? 0) + row.views,
      contactTaps: (before?.contactTaps ?? 0) + row.contactTaps,
    })
  }
  return index
}

function seriesFor(
  stats: StatsIndex,
  refs: readonly ListingRef[],
  days: readonly ISODate[],
): SeriesPoint[] {
  return days.map((date) => {
    let views = 0
    let contactTaps = 0
    for (const ref of refs) {
      const day = stats.get(`${ref.listingType}:${ref.listingId}`)?.get(date)
      if (day) {
        views += day.views
        contactTaps += day.contactTaps
      }
    }
    return { date, views, contactTaps }
  })
}

function sum(points: readonly SeriesPoint[], key: 'views' | 'contactTaps'): number {
  return points.reduce((total, p) => total + p[key], 0)
}

export function kpi(value: number, previous: number): Kpi {
  return {
    value,
    previous,
    delta: value - previous,
    change: previous === 0 ? (value === 0 ? 0 : null) : (value - previous) / previous,
  }
}

/** The status a listing had at time `at` (null when it did not exist yet). */
export function statusAt(listing: AnyListingRecord, at: number): ListingStatus | null {
  if (Date.parse(listing.createdAt) > at) return null
  if (listing.statusHistory.length === 0) return listing.status
  let status: ListingStatus | null = listing.statusHistory[0]!.from ?? 'draft'
  for (const change of listing.statusHistory) {
    if (Date.parse(change.at) <= at) status = change.to
    else break
  }
  return status
}

function attentionBase(listingType: ListingType, listing: AnyListingRecord) {
  const thumbnail = listing.media.slice().sort((a, b) => a.sortOrder - b.sortOrder)[0]
  return {
    listingType,
    listingId: listing.id,
    ref: listing.ref,
    slug: listing.slug,
    title: listingTitle(listing),
    ...(thumbnail ? { thumbnail } : {}),
  }
}

function needsAttention(db: Db, scope: Scoped, now: number): NeedsAttentionItem[] {
  const items: NeedsAttentionItem[] = []
  for (const { listingType, listing } of eachListing(scope)) {
    const base = attentionBase(listingType, listing)
    if (listing.status === 'changes_requested') {
      items.push({
        ...base,
        kind: 'changes_requested',
        reason: listing.moderation?.reason ?? '',
        ...(listing.moderation?.presetKey ? { presetKey: listing.moderation.presetKey } : {}),
        at: listing.moderation?.at ?? listing.updatedAt,
      })
    } else if (listing.status === 'expired') {
      items.push({
        ...base,
        kind: 'expired',
        ...(listing.expiresAt ? { expiresAt: listing.expiresAt } : {}),
      })
    } else if (listing.status === 'published' && listing.expiresAt) {
      const left = Date.parse(listing.expiresAt) - now
      if (left <= EXPIRING_SOON_DAYS * DAY) {
        items.push({
          ...base,
          kind: 'expiring',
          expiresAt: listing.expiresAt,
          daysLeft: Math.max(0, Math.ceil(left / DAY)),
        })
      }
    }
    if (listingType === 'part' && listing.status === 'published') {
      const part = listing as PartListing
      if (part.quantity <= LOW_STOCK_THRESHOLD) {
        items.push({ ...base, kind: 'low_stock', quantity: part.quantity })
      } else if (isStockStale(part.stockUpdatedAt, db.settings.staleStockDays, now)) {
        items.push({ ...base, kind: 'stale_stock', stockUpdatedAt: part.stockUpdatedAt })
      }
    }
  }
  const order: Record<NeedsAttentionItem['kind'], number> = {
    changes_requested: 0,
    expired: 1,
    expiring: 2,
    low_stock: 3,
    stale_stock: 4,
  }
  return items.sort((a, b) => order[a.kind] - order[b.kind])
}

/** GET /api/v1/me/businesses — the businesses the seller is an active member of (switcher). */
export function myBusinesses(): Promise<ApiResponse<SellerBusiness[]>> {
  return call('dashboard.businesses', async () => {
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    const index = dbIndex(db)
    const out: SellerBusiness[] = []
    for (const member of actor.memberships) {
      const business = index.businessById.get(member.businessId)
      if (!business) continue
      out.push({
        id: business.id,
        name: business.name,
        slug: business.slug,
        type: business.type,
        monogram: business.monogram,
        role: member.role,
        verification: business.verification,
        publicChannels: business.publicChannels.slice(),
      })
    }
    return ok(out)
  })
}

/**
 * GET /api/v1/me/dashboard?businessId= — KPI tiles (active listings, pending review, views and
 * contact taps in 30 days, each with the previous 30 days and the change), the 30-day views vs.
 * taps series, "Needs attention" (changes requested with the moderator's reason, expired,
 * expiring within 7 days, low stock ≤ 3, stale stock) and the 5 latest enquiries.
 */
export function overview(options: { businessId?: ID } = {}): Promise<ApiResponse<SellerOverview>> {
  return call('dashboard.overview', async () => {
    const { businessId } = parseInput(scopeSchema, options)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    const scope = scoped(db, actor, businessId)
    const now = nowMs()
    const then = now - KPI_DAYS * DAY
    const listings = eachListing(scope)
    const refs = listings.map(({ listingType, listing }) => ({
      listingType,
      listingId: listing.id,
    }))
    const stats = statsIndex(db)
    const series = seriesFor(stats, refs, dayKeys(now, KPI_DAYS))
    const previous = seriesFor(stats, refs, dayKeys(now, KPI_DAYS, KPI_DAYS))
    const count = (status: ListingStatus, at: number | null) =>
      listings.filter(
        ({ listing }) => (at === null ? listing.status : statusAt(listing, at)) === status,
      ).length
    const latest = sellerEnquiriesOf(db, actor, { ...(businessId ? { businessId } : {}), limit: 5 })
    return ok({
      businessId: scope.businessId,
      kpis: {
        activeListings: kpi(count('published', null), count('published', then)),
        pendingReview: kpi(count('submitted', null), count('submitted', then)),
        views30d: kpi(sum(series, 'views'), sum(previous, 'views')),
        contactTaps30d: kpi(sum(series, 'contactTaps'), sum(previous, 'contactTaps')),
      },
      series,
      needsAttention: needsAttention(db, scope, now),
      latestEnquiries: latest.map((e) => toSellerEnquiryView(db, actor, e, now)),
    })
  })
}

function openPromotion(db: Db, ref: ListingRef, now: number): Promotion | null {
  const rows = db.promotions
    .filter((p) => p.listingType === ref.listingType && p.listingId === ref.listingId)
    .filter(
      (p) => p.status === 'requested' || (p.status === 'active' && Date.parse(p.endsAt) > now),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return rows[0] ?? null
}

function tapRate(views: number, taps: number): number | null {
  return views > 0 ? taps / views : null
}

/**
 * GET /api/v1/me/performance?businessId= — one row per listing past the draft stage (views and
 * contact taps in 30 days, tap rate, lifetime counters, a 30-day series, featured state and the
 * open promotion request), most viewed first, plus the combined series and totals.
 */
export function performance(
  options: { businessId?: ID } = {},
): Promise<ApiResponse<SellerPerformance>> {
  return call('dashboard.performance', async () => {
    const { businessId } = parseInput(scopeSchema, options)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    const scope = scoped(db, actor, businessId)
    const now = nowMs()
    const days = dayKeys(now, KPI_DAYS)
    const stats = statsIndex(db)
    const rows: PerformanceRow[] = eachListing(scope)
      .filter(({ listing }) => listing.status !== 'draft')
      .map(({ listingType, listing }) => {
        const ref = { listingType, listingId: listing.id }
        const series = seriesFor(stats, [ref], days)
        const views30d = sum(series, 'views')
        const contactTaps30d = sum(series, 'contactTaps')
        const promotion = openPromotion(db, ref, now)
        const thumbnail = listing.media.slice().sort((a, b) => a.sortOrder - b.sortOrder)[0]
        const featured = isFeaturedAt(listing, now)
        return {
          listingType,
          listingId: listing.id,
          ref: listing.ref,
          slug: listing.slug,
          title: listingTitle(listing),
          status: listing.status,
          price: listing.price,
          ...(thumbnail ? { thumbnail } : {}),
          views30d,
          contactTaps30d,
          tapRate: tapRate(views30d, contactTaps30d),
          views: listing.views,
          contactTaps: listing.contactTaps,
          series,
          featured,
          promotion,
          canRequestPromotion: listing.status === 'published' && !promotion && !featured,
        }
      })
      .sort((a, b) => b.views30d - a.views30d || a.ref.localeCompare(b.ref))
    const series = seriesFor(
      stats,
      rows.map((r) => ({ listingType: r.listingType, listingId: r.listingId })),
      days,
    )
    const views30d = sum(series, 'views')
    const contactTaps30d = sum(series, 'contactTaps')
    return ok({
      businessId: scope.businessId,
      rows,
      series,
      totals: { views30d, contactTaps30d, tapRate: tapRate(views30d, contactTaps30d) },
    })
  })
}

/**
 * POST /api/v1/promotions — "Request featured placement" for `days` days (1–60) from now. Own
 * published listings only (forbidden { reason: 'not_owner' }, conflict { reason: 'not_published' });
 * one open request per listing (conflict { reason: 'already_requested' | 'already_featured' }).
 * Creates a 'requested' Promotion and notifies every admin ('promotion_requested').
 */
export function requestPromotion(
  ref: ListingRef,
  input: { days: number },
): Promise<ApiResponse<Promotion>> {
  return call('dashboard.requestPromotion', async () => {
    const value = parseInput(listingRefSchema, ref)
    const { days } = parseInput(promotionRequestSchema, input)
    const db = await getDb()
    const actor = requireSeller(getActor(db))
    const listing = listingRecord(db, value)
    if (!listing || !canSeeListing(listing, actor)) throw fail.notFound('Listing')
    if (!canEditListing(permissionActor(actor), listing)) {
      throw fail.forbidden('You can only promote your own listings.', { reason: 'not_owner' })
    }
    if (listing.status !== 'published') {
      throw fail.conflict('Only published listings can be featured.', { reason: 'not_published' })
    }
    const now = nowMs()
    const open = openPromotion(db, value, now)
    if (open) {
      throw fail.conflict('Featured placement is already requested for this listing.', {
        reason: open.status === 'requested' ? 'already_requested' : 'already_featured',
        promotionId: open.id,
      })
    }
    if (isFeaturedAt(listing, now)) {
      throw fail.conflict('This listing is already featured.', { reason: 'already_featured' })
    }
    const at = nowIso()
    const promotion: Promotion = {
      id: `promo-${randomId()}`,
      listingType: value.listingType,
      listingId: value.listingId,
      requestedByUserId: actor.userId,
      startsAt: at,
      endsAt: new Date(now + days * DAY).toISOString(),
      status: 'requested',
      createdAt: at,
    }
    const title = listingTitle(listing)
    const notifications: Notification[] = db.users
      .filter((u) => u.role === 'admin' && u.status === 'active' && isStaff(u.role))
      .map((u) =>
        notificationFor({
          userId: u.id,
          type: 'promotion_requested',
          payload: { title, days },
          href: '/admin/promotions',
          at,
        }),
      )
    write((w) => {
      w.upsert('promotions', promotion)
      w.upsert('notifications', ...notifications)
    })
    return ok(promotion)
  })
}
