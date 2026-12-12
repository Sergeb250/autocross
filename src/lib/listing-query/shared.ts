import {
  PAGE_SIZE,
  type ApiMeta,
  type Business,
  type CarListing,
  type CarSellerKind,
  type Currency,
  type EnumFacet,
  type FacetCount,
  type ID,
  type ISODateTime,
  type ListingStatus,
  type Location,
  type Money,
  type PartCategory,
  type PartListing,
  type PartSellerKind,
  type PriceHistogram,
  type RangeFacet,
  type User,
} from '@/types'
import type { CatalogueIndex } from '../catalogue'
import { toMinor, toRwfMinor } from '../money'
import { MAX_PAGE_SIZE } from '../search-params'
import { textTokens } from '../search-parser'

/**
 * Shared pieces of the listing queries (lib/listing-query): the query context, pagination,
 * price comparison across currencies, seller helpers, facet builders and the price histogram.
 * Pure functions over plain data; the services pass the merged seed + overlay.
 */

export interface ListingQueryContext {
  catalogue: CatalogueIndex
  locationById: ReadonlyMap<ID, Location>
  businessById: ReadonlyMap<ID, Business>
  userById: ReadonlyMap<ID, User>
  categoryById: ReadonlyMap<ID, PartCategory>
  /** demo exchange rate, admin setting (1,450 by default) */
  fxRwfPerUsd: number
  /** admin setting, 7 by default */
  staleStockDays: number
  /** demo clock in ms (lib/clock nowMs()) */
  now: number
}

export interface PageResult<T> {
  data: T[]
  meta: ApiMeta
}

/** Words that carry no meaning in a listing search ("rav4 for sale"). */
const FILLER_WORDS = new Set([
  'a',
  'an',
  'and',
  'buy',
  'car',
  'cars',
  'for',
  'in',
  'of',
  'on',
  'or',
  'part',
  'parts',
  'sale',
  'spare',
  'spares',
  'the',
  'to',
  'vehicle',
  'vehicles',
  'with',
])

/** Free-text words that still need matching after the parser took what it recognised. */
export function meaningfulTokens(rest: string): string[] {
  return textTokens(rest).filter((token) => !FILLER_WORDS.has(token))
}

export function isPublicStatus(status: ListingStatus): boolean {
  return status === 'published'
}

export function isPublicListing(listing: { status: ListingStatus }): boolean {
  return isPublicStatus(listing.status)
}

/** Featured while featuredUntil lies in the future. */
export function isFeaturedAt(listing: { featuredUntil?: ISODateTime }, now: number): boolean {
  if (!listing.featuredUntil) return false
  const until = Date.parse(listing.featuredUntil)
  return !Number.isNaN(until) && until > now
}

/** A price bound typed by the buyer (major units of `currency`) in whole RWF, for comparison. */
export function boundToRwfMinor(amountMajor: number, currency: Currency, fxRwfPerUsd: number): number {
  return toRwfMinor({ amountMinor: toMinor(amountMajor, currency), currency }, fxRwfPerUsd)
}

/** A listing price converted to major units of `currency` (display maths only, never stored). */
export function priceInCurrency(price: Money, currency: Currency, fxRwfPerUsd: number): number {
  if (price.currency === currency) {
    return currency === 'USD' ? price.amountMinor / 100 : price.amountMinor
  }
  const rwf = toRwfMinor(price, fxRwfPerUsd)
  if (currency === 'RWF') return rwf
  return Math.round((rwf / fxRwfPerUsd) * 100) / 100
}

function publishedTime(listing: { publishedAt?: ISODateTime; createdAt: ISODateTime }): number {
  const value = Date.parse(listing.publishedAt ?? listing.createdAt)
  return Number.isNaN(value) ? 0 : value
}

function byId(a: { id: ID }, b: { id: ID }): number {
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
}

/** Newest first (publishedAt, then createdAt), ties broken by id so the order is stable. */
export function compareNewest(
  a: { id: ID; publishedAt?: ISODateTime; createdAt: ISODateTime },
  b: { id: ID; publishedAt?: ISODateTime; createdAt: ISODateTime },
): number {
  return publishedTime(b) - publishedTime(a) || byId(a, b)
}

/**
 * Slices one page. `page` is clamped to 1..lastPage (an empty list reports page 1) and
 * `pageSize` to 1..60 (24 by default).
 */
export function paginate<T>(items: readonly T[], page = 1, pageSize = PAGE_SIZE): PageResult<T> {
  const size = Math.min(MAX_PAGE_SIZE, Math.max(1, Math.floor(pageSize) || PAGE_SIZE))
  const lastPage = Math.max(1, Math.ceil(items.length / size))
  const current = Math.min(lastPage, Math.max(1, Math.floor(page) || 1))
  const start = (current - 1) * size
  return {
    data: items.slice(start, start + size),
    meta: { page: current, pageSize: size, total: items.length },
  }
}

export function districtSlugOf(ctx: Pick<ListingQueryContext, 'locationById'>, locationId: ID): string | undefined {
  return ctx.locationById.get(locationId)?.districtSlug
}

/** Business sellers are verified through the business; individual sellers through their identity check. */
export function isVerifiedSeller(
  listing: { businessId?: ID; sellerUserId: ID },
  ctx: Pick<ListingQueryContext, 'businessById' | 'userById'>,
): boolean {
  if (listing.businessId) {
    return ctx.businessById.get(listing.businessId)?.verification.status === 'verified'
  }
  return ctx.userById.get(listing.sellerUserId)?.verification?.status === 'verified'
}

/** Cars listed under a business are dealer stock; everything else is a private seller. */
export function carSellerKind(car: Pick<CarListing, 'businessId'>): CarSellerKind {
  return car.businessId ? 'dealer' : 'individual'
}

/** The type of the business behind a part, or null for an individual seller. */
export function partSellerKind(
  part: Pick<PartListing, 'businessId'>,
  ctx: Pick<ListingQueryContext, 'businessById'>,
): PartSellerKind | null {
  if (!part.businessId) return null
  return ctx.businessById.get(part.businessId)?.type ?? null
}

/** The seller is the business (business id) or the individual (user id). */
export function soldBy(listing: { businessId?: ID; sellerUserId: ID }, sellerId: ID): boolean {
  return listing.businessId === sellerId || listing.sellerUserId === sellerId
}

export function inRange(value: number, min: number | undefined, max: number | undefined): boolean {
  return (min === undefined || value >= min) && (max === undefined || value <= max)
}

/** priceMin/priceMax (major units of `currency`) as whole-RWF bounds. */
export function priceBounds(
  params: { priceMin?: number; priceMax?: number; currency?: Currency },
  fx: number,
): { min?: number; max?: number } {
  const currency = params.currency ?? 'RWF'
  return {
    ...(params.priceMin !== undefined ? { min: boundToRwfMinor(params.priceMin, currency, fx) } : {}),
    ...(params.priceMax !== undefined ? { max: boundToRwfMinor(params.priceMax, currency, fx) } : {}),
  }
}

export function omitKeys<T extends object>(params: T, keys: readonly (keyof T)[]): T {
  const copy = { ...params }
  for (const key of keys) delete copy[key]
  return copy
}

export function countBy<T>(
  items: readonly T[],
  key: (item: T) => string | null | undefined,
): Map<string, number> {
  const counts = new Map<string, number>()
  for (const item of items) {
    const value = key(item)
    if (value === null || value === undefined) continue
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return counts
}

/** Every value of an enum in declaration order, with its count (0 when nothing matches). */
export function enumFacet<T extends string>(
  values: readonly T[],
  counts: Map<string, number>,
): EnumFacet<T>[] {
  return values.map((value) => ({ value, count: counts.get(value) ?? 0 }))
}

/** Values with a count, plus the selected ones (count 0) so they can be removed. Sorted by label. */
export function namedFacet(
  counts: Map<string, number>,
  label: (value: string) => string,
  selected: readonly string[] = [],
): FacetCount[] {
  const values = new Set([...counts.keys(), ...selected])
  return Array.from(values)
    .map((value) => ({ value, label: label(value), count: counts.get(value) ?? 0 }))
    .sort((a, b) => a.label.localeCompare(b.label, 'en') || a.value.localeCompare(b.value))
}

export function rangeOf(values: readonly number[]): RangeFacet | null {
  if (values.length === 0) return null
  let min = Infinity
  let max = -Infinity
  for (const value of values) {
    if (value < min) min = value
    if (value > max) max = value
  }
  return { min, max }
}

/** district slug → district name, from the locations in the context. */
export function districtLabel(ctx: Pick<ListingQueryContext, 'locationById'>): (slug: string) => string {
  const names = new Map<string, string>()
  for (const location of ctx.locationById.values()) {
    if (!names.has(location.districtSlug)) names.set(location.districtSlug, location.district)
  }
  return (slug) => names.get(slug) ?? slug
}

// ---------------------------------------------------------------------------------------------
// price histogram

/** 1, 2, 2.5 or 5 times a power of ten, at least `raw`. */
function niceStep(raw: number): number {
  if (!(raw > 0)) return 1
  const exponent = Math.floor(Math.log10(raw))
  const base = 10 ** exponent
  const fraction = raw / base
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10
  return nice * base
}

function roundAmount(value: number, currency: Currency): number {
  return currency === 'USD' ? Math.round(value * 100) / 100 : Math.round(value)
}

/**
 * Equal-width bins over the given prices (major units of `currency`). The bounds are rounded
 * outwards to a "nice" step (1, 2, 2.5 or 5 × 10ⁿ) so slider labels read well.
 */
export function buildPriceHistogram(
  values: readonly number[],
  currency: Currency,
  targetBins = 24,
): PriceHistogram {
  if (values.length === 0) return { currency, min: 0, max: 0, bins: [] }
  let low = Infinity
  let high = -Infinity
  for (const value of values) {
    if (value < low) low = value
    if (value > high) high = value
  }
  const step =
    high > low
      ? niceStep((high - low) / Math.max(1, targetBins))
      : niceStep(Math.max(high * 0.05, currency === 'USD' ? 1 : 1000))
  const min = Math.max(0, Math.floor(low / step) * step)
  let max = Math.ceil(high / step) * step
  if (max <= min) max = min + step
  const count = Math.max(1, Math.round((max - min) / step))
  const bins = Array.from({ length: count }, (_, i) => ({
    from: roundAmount(min + i * step, currency),
    to: roundAmount(min + (i + 1) * step, currency),
    count: 0,
  }))
  for (const value of values) {
    const index = Math.min(count - 1, Math.max(0, Math.floor((value - min) / step)))
    bins[index]!.count += 1
  }
  return { currency, min: roundAmount(min, currency), max: roundAmount(max, currency), bins }
}
