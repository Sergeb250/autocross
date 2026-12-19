import { nowMs } from '@/lib/clock'
import { openingStatus } from '@/lib/hours'
import { z } from 'zod'
import { isPublicListing, paginate } from '@/lib/listing-query'
import type { ApiResponse, Business, CarListing, ID, Paginated, PartListing, Review, User } from '@/types'
import { call, fail, ok, paged, parseInput } from './api'
import { dbIndex, getDb, type Db } from './db'
import { idSchema, limitSchema, slugSchema } from './schemas'
import type { SellerProfile, SellerStripItem } from './types'
import { businessSummary, individualSellerSlug, individualSummary, locationOf } from './views'

/**
 * Public seller profiles (/sellers/:slug) for businesses and individual sellers. Only public
 * channels are listed (no phone numbers: enquiries.create releases them), no TIN, and only
 * published reviews.
 */

type Listing = CarListing | PartListing

function listedBy(listing: Listing, seller: { kind: 'business' | 'individual'; id: ID }): boolean {
  return seller.kind === 'business'
    ? listing.businessId === seller.id
    : listing.sellerUserId === seller.id && !listing.businessId
}

export function activeCounts(db: Db, seller: { kind: 'business' | 'individual'; id: ID }) {
  return {
    activeCars: db.cars.filter((c) => isPublicListing(c) && listedBy(c, seller)).length,
    activeParts: db.parts.filter((p) => isPublicListing(p) && listedBy(p, seller)).length,
  }
}

function publishedReviews(db: Db, businessId: ID): Review[] {
  return db.reviews
    .filter((r) => r.businessId === businessId && r.status === 'published')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

function businessProfile(business: Business, db: Db): SellerProfile {
  const status = openingStatus(business.hours, nowMs())
  return {
    ...businessSummary(business, db),
    description: business.description,
    address: business.address,
    location: locationOf(db, business.locationId),
    hours: business.hours.slice(),
    openNow: status.openNow,
    today: status.today,
    nextOpen: status.nextOpen,
    ...activeCounts(db, { kind: 'business', id: business.id }),
    reviews: publishedReviews(db, business.id),
  }
}

function individualProfile(user: User, db: Db): SellerProfile {
  return {
    ...individualSummary(user, db),
    description: {},
    location: locationOf(db, user.locationId),
    hours: [],
    openNow: false,
    today: null,
    nextOpen: null,
    ...activeCounts(db, { kind: 'individual', id: user.id }),
    reviews: [],
  }
}

/** A user who sells as an individual: the individual-seller role, or own listings outside a business. */
function isIndividualSeller(user: User, db: Db): boolean {
  if (user.role === 'individual_seller') return true
  const own = (l: Listing) => l.sellerUserId === user.id && !l.businessId && isPublicListing(l)
  return db.cars.some(own) || db.parts.some(own)
}

/** GET /api/v1/sellers/:slug — business slug, or an individual seller's slug (user id without "usr-"). */
export function get(slug: string): Promise<ApiResponse<SellerProfile>> {
  return call('sellers.get', async () => {
    const value = parseInput(slugSchema, slug)
    const db = await getDb()
    const index = dbIndex(db)
    const business = index.businessBySlug.get(value) ?? index.businessById.get(value)
    if (business) {
      if (business.status !== 'active') throw fail.notFound('Seller')
      return ok(businessProfile(business, db))
    }
    const user =
      index.userById.get(`usr-${value}`) ??
      index.userById.get(value) ??
      db.users.find((u) => individualSellerSlug(u.id) === value)
    if (!user || user.status !== 'active' || !isIndividualSeller(user, db)) throw fail.notFound('Seller')
    return ok(individualProfile(user, db))
  })
}

/** GET /api/v1/sellers?verified=1 — verified active businesses, most active listings first (8 by default). */
export function verified(options: { limit?: number } = {}): Promise<ApiResponse<SellerStripItem[]>> {
  return call('sellers.verified', async () => {
    const limit = parseInput(limitSchema.optional(), options.limit) ?? 8
    const db = await getDb()
    const list = db.businesses
      .filter((b) => b.status === 'active' && b.verification.status === 'verified')
      .map((b) => ({ ...businessSummary(b, db), ...activeCounts(db, { kind: 'business', id: b.id }) }))
      .sort(
        (a, b) =>
          b.activeCars + b.activeParts - (a.activeCars + a.activeParts) || a.name.localeCompare(b.name, 'en'),
      )
      .slice(0, limit)
    return ok(list)
  })
}

const directorySchema = z.object({
  q: z.string().trim().max(80).optional(),
  /** dealer, parts_shop, wholesaler, or individual */
  type: z.enum(['dealer', 'parts_shop', 'wholesaler', 'individual']).optional(),
  /** district slug, e.g. "gasabo" */
  district: z.string().trim().max(60).optional(),
  verified: z.boolean().optional(),
  sort: z.enum(['listings', 'name', 'newest', 'rating']).optional(),
  page: z.number().int().min(1).optional(),
  pageSize: z.number().int().min(1).max(60).optional(),
})
export type SellerDirectoryQuery = z.input<typeof directorySchema>

/**
 * GET /api/v1/sellers — the public seller directory: active businesses and individual sellers with
 * at least one public listing, filterable by text, seller type, district and verification, sorted by
 * active listings (default), name, newest or rating. 24 per page.
 */
export function directory(query: SellerDirectoryQuery = {}): Promise<Paginated<SellerStripItem>> {
  return call('sellers.directory', async () => {
    const input = parseInput(directorySchema, query)
    const db = await getDb()
    const index = dbIndex(db)
    const businesses = db.businesses
      .filter((b) => b.status === 'active')
      .map((b) => ({ ...businessSummary(b, db), ...activeCounts(db, { kind: 'business', id: b.id }) }))
    const individuals = db.users
      .filter((u) => u.status === 'active' && isIndividualSeller(u, db))
      .map((u) => ({ ...individualSummary(u, db), ...activeCounts(db, { kind: 'individual', id: u.id }) }))
      .filter((s) => s.activeCars + s.activeParts > 0)
    const text = input.q?.toLowerCase()
    const list = [...businesses, ...individuals].filter((s) => {
      if (input.type === 'individual' && s.kind !== 'individual') return false
      if (input.type && input.type !== 'individual' && s.businessType !== input.type) return false
      if (input.verified && !s.verified) return false
      if (input.district && index.locationById.get(s.locationId)?.districtSlug !== input.district)
        return false
      if (text && !`${s.name} ${s.district ?? ''}`.toLowerCase().includes(text)) return false
      return true
    })
    const sort = input.sort ?? 'listings'
    list.sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name, 'en')
      if (sort === 'newest') return b.joinedAt.localeCompare(a.joinedAt) || a.name.localeCompare(b.name, 'en')
      if (sort === 'rating')
        return (b.rating?.avg ?? 0) - (a.rating?.avg ?? 0) || a.name.localeCompare(b.name, 'en')
      return b.activeCars + b.activeParts - (a.activeCars + a.activeParts) || a.name.localeCompare(b.name, 'en')
    })
    return paged(paginate(list, input.page ?? 1, input.pageSize ?? 24))
  })
}

/** GET /api/v1/sellers/:businessId/reviews — published reviews only, newest first. */
export function reviews(businessId: string): Promise<ApiResponse<Review[]>> {
  return call('sellers.reviews', async () => {
    const id = parseInput(idSchema, businessId)
    const db = await getDb()
    const index = dbIndex(db)
    const business = index.businessById.get(id) ?? index.businessBySlug.get(id)
    if (!business) throw fail.notFound('Seller')
    return ok(publishedReviews(db, business.id))
  })
}
