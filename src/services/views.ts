import { fitInfo, isSelectionComplete, matchFitment } from '@/lib/fitment'
import { isFeaturedAt } from '@/lib/listing-query'
import { canViewPrivateFields, isStaff, ownsListing } from '@/lib/permissions'
import { stockInfo } from '@/lib/stock'
import type {
  Business,
  CarListing,
  ID,
  ListingStatus,
  Location,
  Money,
  PartListing,
  User,
  VehicleSelection,
} from '@/types'
import type { Db } from './db'
import { dbIndex } from './db'
import { permissionActor, type Actor } from './session'
import type {
  CarView,
  CategoryRef,
  ListingView,
  PartView,
  PublicBusiness,
  SellerSummary,
  VehicleRef,
} from './types'

/**
 * Hydration and privacy: turns stored records into the public views the screens receive.
 * PRIVACY: vinPrivate and plateNumberPrivate are copied only for the owner, their business team
 * and staff; statusHistory and moderation notes never leave through public views; a business TIN
 * never leaves through public reads.
 */

/** Statuses anyone may open on a detail page (search lists `published` only). */
const PUBLICLY_VISIBLE: ReadonlySet<ListingStatus> = new Set(['published', 'sold', 'out_of_stock'])

export function isPubliclyVisible(status: ListingStatus): boolean {
  return PUBLICLY_VISIBLE.has(status)
}

/** Public statuses for everyone; any status for the owner, their business team and staff. */
export function canSeeListing(listing: Pick<CarListing, 'status' | 'sellerUserId' | 'businessId'>, actor: Actor): boolean {
  if (isPubliclyVisible(listing.status)) return true
  return ownsListing(permissionActor(actor), listing) || isStaff(actor.role)
}

/** /sellers/:slug of an individual seller: the user id without the "usr-" prefix. */
export function individualSellerSlug(userId: ID): string {
  return userId.replace(/^usr-/, '')
}

function monogramOf(name: string): string {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join('')
  return letters || '?'
}

function unknownLocation(id: ID): Location {
  return { id, province: 'kigali', district: '', districtSlug: '', displayName: '' }
}

export function locationOf(db: Db, id: ID): Location {
  return dbIndex(db).locationById.get(id) ?? unknownLocation(id)
}

export function businessSummary(business: Business, db: Db): SellerSummary {
  const location = dbIndex(db).locationById.get(business.locationId)
  return {
    kind: 'business',
    id: business.id,
    slug: business.slug,
    name: business.name,
    businessType: business.type,
    monogram: business.monogram,
    verified: business.verification.status === 'verified',
    verification: business.verification,
    ...(business.rating ? { rating: business.rating } : {}),
    locationId: business.locationId,
    ...(location?.district ? { district: location.district } : {}),
    publicChannels: business.publicChannels.slice(),
    joinedAt: business.joinedAt,
  }
}

export function individualSummary(user: User, db: Db): SellerSummary {
  const location = dbIndex(db).locationById.get(user.locationId)
  const verification = user.verification ?? { status: 'unverified' as const }
  return {
    kind: 'individual',
    id: user.id,
    slug: individualSellerSlug(user.id),
    name: user.name,
    monogram: monogramOf(user.name),
    verified: verification.status === 'verified',
    verification,
    locationId: user.locationId,
    ...(location?.district ? { district: location.district } : {}),
    publicChannels: (user.publicChannels ?? ['call', 'whatsapp']).slice(),
    joinedAt: user.createdAt,
  }
}

/** The seller behind a listing: its business, or the individual seller. */
export function sellerOf(listing: { businessId?: ID; sellerUserId: ID }, db: Db): SellerSummary {
  const index = dbIndex(db)
  const business = listing.businessId ? index.businessById.get(listing.businessId) : undefined
  if (business) return businessSummary(business, db)
  const user = index.userById.get(listing.sellerUserId)
  if (user) return individualSummary(user, db)
  return {
    kind: 'individual',
    id: listing.sellerUserId,
    slug: individualSellerSlug(listing.sellerUserId),
    name: '',
    monogram: '?',
    verified: false,
    verification: { status: 'unverified' },
    locationId: '',
    publicChannels: [],
    joinedAt: '',
  }
}

export function publicBusiness(business: Business): PublicBusiness {
  const { tin: _tin, ...rest } = business
  return rest
}

export function vehicleRefOf(variantId: ID, db: Db): VehicleRef {
  const { catalogue } = dbIndex(db)
  const variant = catalogue.variantById.get(variantId)
  const model = variant ? catalogue.modelById.get(variant.modelId) : undefined
  const make = model ? catalogue.makeById.get(model.makeId) : undefined
  return {
    make: { id: make?.id ?? '', name: make?.name ?? '', slug: make?.slug ?? '' },
    model: {
      id: model?.id ?? '',
      name: model?.name ?? '',
      slug: model?.slug ?? '',
      generation: model?.generation ?? '',
    },
    variant: {
      id: variantId,
      trim: variant?.trim ?? '',
      ...(variant?.engineCode ? { engineCode: variant.engineCode } : {}),
    },
  }
}

export function toCarView(car: CarListing, db: Db, actor: Actor, now: number): CarView {
  const {
    vinPrivate,
    plateNumberPrivate,
    statusHistory: _statusHistory,
    moderation: _moderation,
    ...rest
  } = car
  const privateAllowed = canViewPrivateFields(permissionActor(actor), car)
  return {
    ...rest,
    media: car.media.slice().sort((a, b) => a.sortOrder - b.sortOrder),
    featured: isFeaturedAt(car, now),
    vehicle: vehicleRefOf(car.variantId, db),
    location: locationOf(db, car.locationId),
    seller: sellerOf(car, db),
    vinProvided: Boolean(vinPrivate),
    plateProvided: Boolean(plateNumberPrivate),
    ...(privateAllowed && vinPrivate ? { vinPrivate } : {}),
    ...(privateAllowed && plateNumberPrivate ? { plateNumberPrivate } : {}),
  }
}

function categoryRef(db: Db, id: ID | undefined): CategoryRef | undefined {
  if (!id) return undefined
  const category = dbIndex(db).categoryById.get(id)
  if (!category) return undefined
  return { id: category.id, slug: category.slug, name: category.name }
}

/** Price after a percentage discount, rounded to the currency's minor unit. */
export function discounted(price: Money, pct: number | undefined): Money | undefined {
  if (!pct || pct <= 0) return undefined
  return { currency: price.currency, amountMinor: Math.round((price.amountMinor * (100 - pct)) / 100) }
}

export interface PartViewOptions {
  /** the buyer's vehicle: adds `fit` when a fitment record matches */
  vehicle?: VehicleSelection
}

export function toPartView(
  part: PartListing,
  db: Db,
  now: number,
  options: PartViewOptions = {},
): PartView {
  const { statusHistory: _statusHistory, moderation: _moderation, ...rest } = part
  const index = dbIndex(db)
  const category = categoryRef(db, part.categoryId) ?? {
    id: part.categoryId,
    slug: '',
    name: { en: '', rw: '' },
  }
  const subcategory = categoryRef(db, part.subcategoryId)
  const stock = stockInfo(part, { staleStockDays: db.settings.staleStockDays, now })
  const discountedPrice = discounted(part.price, part.discountPct)
  const match = isSelectionComplete(options.vehicle)
    ? matchFitment(part, options.vehicle, index.catalogue)
    : null
  return {
    ...rest,
    media: part.media.slice().sort((a, b) => a.sortOrder - b.sortOrder),
    featured: isFeaturedAt(part, now),
    category,
    ...(subcategory ? { subcategory } : {}),
    location: locationOf(db, part.pickupLocationId),
    seller: sellerOf(part, db),
    stock,
    ...(discountedPrice ? { discountedPrice } : {}),
    ...(match ? { fit: fitInfo(match) } : {}),
  }
}

/** A car or part by id as a ListingView, or null when missing or not visible to the actor. */
export function listingViewOf(
  ref: { listingType: 'car' | 'part'; listingId: ID },
  db: Db,
  actor: Actor,
  now: number,
): ListingView | null {
  const index = dbIndex(db)
  if (ref.listingType === 'car') {
    const car = index.carById.get(ref.listingId)
    if (!car || !canSeeListing(car, actor)) return null
    return { listingType: 'car', listing: toCarView(car, db, actor, now) }
  }
  const part = index.partById.get(ref.listingId)
  if (!part || !canSeeListing(part, actor)) return null
  return { listingType: 'part', listing: toPartView(part, db, now) }
}

/** Title used in notifications and enquiry messages. */
export function listingTitle(listing: CarListing | PartListing): string {
  if ('variantId' in listing) return `${listing.title} ${listing.year}`
  return listing.name.en
}
