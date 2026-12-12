import {
  BODY_TYPES,
  COLOUR_FAMILIES,
  DRIVES,
  FUELS,
  PAGE_SIZE,
  TRANSMISSIONS,
  type ApiMeta,
  type Business,
  type CarFacets,
  type CarListing,
  type CarSearchParams,
  type CarSellerKind,
  type CarSort,
  type CategoryFacet,
  type Currency,
  type EnumFacet,
  type FacetCount,
  type ID,
  type ISODateTime,
  type ListingStatus,
  type Location,
  type ModelFacet,
  type Money,
  type PartAvailability,
  type PartCategory,
  type PartFacets,
  type PartListing,
  type PartSearchParams,
  type PartSellerKind,
  type PartSort,
  type PriceHistogram,
  type RangeFacet,
  type User,
  type VehicleModel,
  type VehicleVariant,
} from '@/types'
import { yearSpan, type CatalogueIndex } from './catalogue'
import { isSelectionComplete, matchFitment } from './fitment'
import { toMinor, toRwfMinor } from './money'
import {
  AVAILABILITIES,
  CAR_SELLER_KINDS,
  CONDITIONS,
  MAX_PAGE_SIZE,
  PART_CONDITIONS,
  PART_ORIGINS,
  PART_SELLER_KINDS,
  normalizeCarSearch,
  normalizePartSearch,
} from './search-params'
import {
  normalizePartNumber,
  parseQuery,
  partNumberMatch,
  searchableText,
  textTokens,
  type ParsedQuery,
} from './search-parser'
import { stockState, type StockState } from './stock'

/**
 * Filtering, sorting, pagination, facets and price histograms for /cars and /parts (BRIEF §5, §9).
 * Pure functions over plain arrays: the services pass the merged seed + overlay data and a
 * context with lookups, the demo exchange rate and the demo clock.
 *
 * - Only `published` listings are public; every function here starts from those.
 * - Prices in search params are MAJOR units of `currency` (RWF by default). RWF and USD prices are
 *   compared through toRwfMinor() with the admin setting `fxRwfPerUsd` (D-014).
 * - 24 results per page; `meta` is { page, pageSize, total }. A page past the end is clamped to
 *   the last page.
 * - Fit is matched on fitment records only (lib/fitment), never on the part name.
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

// ---------------------------------------------------------------------------------------------
// shared helpers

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
  if (price.currency === currency) return currency === 'USD' ? price.amountMinor / 100 : price.amountMinor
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

function districtSlugOf(ctx: ListingQueryContext, locationId: ID): string | undefined {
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
function soldBy(listing: { businessId?: ID; sellerUserId: ID }, sellerId: ID): boolean {
  return listing.businessId === sellerId || listing.sellerUserId === sellerId
}

function inRange(value: number, min: number | undefined, max: number | undefined): boolean {
  return (min === undefined || value >= min) && (max === undefined || value <= max)
}

function priceBounds(
  params: { priceMin?: number; priceMax?: number; currency?: Currency },
  fx: number,
): { min?: number; max?: number } {
  const currency = params.currency ?? 'RWF'
  return {
    ...(params.priceMin !== undefined ? { min: boundToRwfMinor(params.priceMin, currency, fx) } : {}),
    ...(params.priceMax !== undefined ? { max: boundToRwfMinor(params.priceMax, currency, fx) } : {}),
  }
}

function meaningfulTokens(rest: string): string[] {
  return textTokens(rest).filter((token) => !FILLER_WORDS.has(token))
}

// ---------------------------------------------------------------------------------------------
// cars

interface CarVehicle {
  model?: VehicleModel
  variant?: VehicleVariant
  makeSlug?: string
  makeName?: string
}

function carVehicle(car: CarListing, ctx: ListingQueryContext): CarVehicle {
  const variant = ctx.catalogue.variantById.get(car.variantId)
  const model = variant ? ctx.catalogue.modelById.get(variant.modelId) : undefined
  const make = model ? ctx.catalogue.makeById.get(model.makeId) : undefined
  return { variant, model, makeSlug: make?.slug, makeName: make?.name }
}

function carHaystack(car: CarListing, vehicle: CarVehicle, ctx: ListingQueryContext): string {
  const location = ctx.locationById.get(car.locationId)
  const sellerName = car.businessId
    ? ctx.businessById.get(car.businessId)?.name
    : ctx.userById.get(car.sellerUserId)?.name
  return searchableText(
    car.title,
    vehicle.makeName,
    vehicle.model?.name,
    vehicle.model?.generation,
    vehicle.variant?.trim,
    vehicle.variant?.engineCode,
    car.ref,
    car.exteriorColour.name,
    car.interiorColour.name,
    location?.displayName,
    location?.district,
    sellerName,
    car.description.en,
    car.description.rw,
  )
}

interface PreparedCarQuery {
  params: CarSearchParams
  parsed: ParsedQuery | null
  tokens: string[]
  price: { min?: number; max?: number }
  test: (car: CarListing) => boolean
}

function textMatchesCar(
  car: CarListing,
  vehicle: CarVehicle,
  parsed: ParsedQuery,
  tokens: string[],
  ctx: ListingQueryContext,
): boolean {
  if (parsed.models.length > 0) {
    const model = vehicle.model
    if (!model) return false
    const matched = parsed.models.some(
      (m) => m.makeId === model.makeId && m.slug === model.slug && m.modelIds.includes(model.id),
    )
    if (!matched) return false
  } else if (parsed.makes.length > 0) {
    if (!vehicle.makeSlug || !parsed.makes.some((m) => m.slug === vehicle.makeSlug)) return false
  }
  if (!inRange(car.year, parsed.yearMin, parsed.yearMax)) return false
  if (parsed.engine) {
    if (car.engineCc === null || !inRange(car.engineCc, parsed.engine.ccMin, parsed.engine.ccMax)) {
      return false
    }
  }
  if (parsed.fuel && car.fuel !== parsed.fuel) return false
  if (parsed.transmission && car.transmission !== parsed.transmission) return false
  if (parsed.drive && car.drive !== parsed.drive) return false
  if (parsed.body && car.bodyType !== parsed.body) return false
  if (parsed.condition && car.condition !== parsed.condition) return false
  if (parsed.partNumbers.length === 0 && tokens.length === 0) return true

  const haystack = carHaystack(car, vehicle, ctx)
  const compactHaystack = normalizePartNumber(haystack)
  const ref = normalizePartNumber(car.ref)
  // number-like words (a listing ref such as "AX-1042") match the ref or any text
  for (const number of parsed.partNumbers) {
    if (!ref.startsWith(number) && !compactHaystack.includes(number)) return false
  }
  return tokens.every((token) => haystack.includes(token))
}

function prepareCarQuery(input: CarSearchParams, ctx: ListingQueryContext): PreparedCarQuery {
  const params = normalizeCarSearch(input)
  const parsed = params.q ? parseQuery(params.q, ctx.catalogue) : null
  const tokens = parsed ? meaningfulTokens(parsed.rest) : []
  const price = priceBounds(params, ctx.fxRwfPerUsd)
  const fuel = params.fuel ? new Set<string>(params.fuel) : null
  const transmission = params.transmission ? new Set<string>(params.transmission) : null
  const body = params.body ? new Set<string>(params.body) : null
  const drive = params.drive ? new Set<string>(params.drive) : null
  const colour = params.colour ? new Set<string>(params.colour) : null
  const district = params.district ? new Set(params.district) : null
  const sellerType = params.sellerType ? new Set<string>(params.sellerType) : null

  const test = (car: CarListing): boolean => {
    if (!isPublicListing(car)) return false
    const vehicle = carVehicle(car, ctx)
    if (params.make && vehicle.makeSlug !== params.make) return false
    if (params.model && vehicle.model?.slug !== params.model) return false
    if (params.generation && vehicle.model?.id !== params.generation) return false
    if (params.variant && car.variantId !== params.variant) return false
    if (params.condition && car.condition !== params.condition) return false
    if (price.min !== undefined || price.max !== undefined) {
      if (!inRange(toRwfMinor(car.price, ctx.fxRwfPerUsd), price.min, price.max)) return false
    }
    if (!inRange(car.year, params.yearMin, params.yearMax)) return false
    if (!inRange(car.mileageKm, params.mileageMin, params.mileageMax)) return false
    if (fuel && !fuel.has(car.fuel)) return false
    if (transmission && !transmission.has(car.transmission)) return false
    if (params.engineMin !== undefined || params.engineMax !== undefined) {
      if (car.engineCc === null || !inRange(car.engineCc, params.engineMin, params.engineMax)) {
        return false
      }
    }
    if (body && !body.has(car.bodyType)) return false
    if (drive && !drive.has(car.drive)) return false
    if (colour && !colour.has(car.exteriorColour.family)) return false
    if (district) {
      const slug = districtSlugOf(ctx, car.locationId)
      if (!slug || !district.has(slug)) return false
    }
    if (sellerType && !sellerType.has(carSellerKind(car))) return false
    if (params.verifiedOnly && !isVerifiedSeller(car, ctx)) return false
    if (params.negotiableOnly && !car.negotiable) return false
    if (params.featuredOnly && !isFeaturedAt(car, ctx.now)) return false
    if (params.sellerId && !soldBy(car, params.sellerId)) return false
    if (parsed && !textMatchesCar(car, vehicle, parsed, tokens, ctx)) return false
    return true
  }

  return { params, parsed, tokens, price, test }
}

/** Published cars matching every filter in `params` (unsorted, in input order). */
export function filterCars(
  cars: readonly CarListing[],
  params: CarSearchParams,
  ctx: ListingQueryContext,
): CarListing[] {
  const query = prepareCarQuery(params, ctx)
  return cars.filter(query.test)
}

/**
 * Car sorts: newest (publishedAt), price_asc / price_desc (compared in RWF through the demo
 * exchange rate), mileage_asc (lowest mileage, then newest). Ties fall back to newest, then id.
 */
export function sortCars(
  cars: readonly CarListing[],
  sort: CarSort = 'newest',
  ctx: Pick<ListingQueryContext, 'fxRwfPerUsd'>,
): CarListing[] {
  const fx = ctx.fxRwfPerUsd
  const sorted = cars.slice()
  switch (sort) {
    case 'price_asc':
      return sorted.sort(
        (a, b) => toRwfMinor(a.price, fx) - toRwfMinor(b.price, fx) || compareNewest(a, b),
      )
    case 'price_desc':
      return sorted.sort(
        (a, b) => toRwfMinor(b.price, fx) - toRwfMinor(a.price, fx) || compareNewest(a, b),
      )
    case 'mileage_asc':
      return sorted.sort((a, b) => a.mileageKm - b.mileageKm || compareNewest(a, b))
    case 'newest':
    default:
      return sorted.sort(compareNewest)
  }
}

/** Filter, sort and paginate published cars: what GET /api/v1/cars returns. */
export function searchCars(
  cars: readonly CarListing[],
  params: CarSearchParams,
  ctx: ListingQueryContext,
): PageResult<CarListing> {
  const normalized = normalizeCarSearch(params)
  const matches = sortCars(filterCars(cars, normalized, ctx), normalized.sort, ctx)
  return paginate(matches, normalized.page, normalized.pageSize)
}

export function countCars(
  cars: readonly CarListing[],
  params: CarSearchParams,
  ctx: ListingQueryContext,
): number {
  return filterCars(cars, params, ctx).length
}

function omit<T extends object>(params: T, keys: readonly (keyof T)[]): T {
  const copy = { ...params }
  for (const key of keys) delete copy[key]
  return copy
}

function countBy<T>(items: readonly T[], key: (item: T) => string | null | undefined): Map<string, number> {
  const counts = new Map<string, number>()
  for (const item of items) {
    const value = key(item)
    if (value === null || value === undefined) continue
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return counts
}

/** Every value of an enum in declaration order, with its count (0 when nothing matches). */
function enumFacet<T extends string>(
  values: readonly T[],
  counts: Map<string, number>,
): EnumFacet<T>[] {
  return values.map((value) => ({ value, count: counts.get(value) ?? 0 }))
}

/** Values with a count, plus the selected ones (count 0) so they can be removed. Sorted by label. */
function namedFacet(
  counts: Map<string, number>,
  label: (value: string) => string,
  selected: readonly string[] = [],
): FacetCount[] {
  const values = new Set([...counts.keys(), ...selected])
  return Array.from(values)
    .map((value) => ({ value, label: label(value), count: counts.get(value) ?? 0 }))
    .sort((a, b) => a.label.localeCompare(b.label, 'en') || a.value.localeCompare(b.value))
}

function rangeOf(values: readonly number[]): RangeFacet | null {
  if (values.length === 0) return null
  let min = Infinity
  let max = -Infinity
  for (const value of values) {
    if (value < min) min = value
    if (value > max) max = value
  }
  return { min, max }
}

function districtLabel(ctx: ListingQueryContext): (slug: string) => string {
  const names = new Map<string, string>()
  for (const location of ctx.locationById.values()) {
    if (!names.has(location.districtSlug)) names.set(location.districtSlug, location.district)
  }
  return (slug) => names.get(slug) ?? slug
}

/** Facet counts for the /cars filter panel (see CarFacets). */
export function carFacets(
  cars: readonly CarListing[],
  input: CarSearchParams,
  ctx: ListingQueryContext,
): CarFacets {
  const params = normalizeCarSearch(input)
  const without = (...keys: (keyof CarSearchParams)[]) => filterCars(cars, omit(params, keys), ctx)
  const vehicleOf = (car: CarListing) => carVehicle(car, ctx)
  const matches = without()

  const makeList = without('make', 'model', 'generation', 'variant')
  const make = namedFacet(
    countBy(makeList, (car) => vehicleOf(car).makeSlug),
    (slug) => ctx.catalogue.makeBySlug.get(slug)?.name ?? slug,
    params.make ? [params.make] : [],
  )

  const modelList = without('model', 'generation', 'variant')
  const modelInfo = new Map<string, { name: string; makeSlug: string }>()
  const modelCounts = countBy(modelList, (car) => {
    const vehicle = vehicleOf(car)
    if (!vehicle.model || !vehicle.makeSlug) return null
    if (!modelInfo.has(vehicle.model.slug)) {
      modelInfo.set(vehicle.model.slug, { name: vehicle.model.name, makeSlug: vehicle.makeSlug })
    }
    return vehicle.model.slug
  })
  if (params.model && !modelInfo.has(params.model)) {
    const generation = ctx.catalogue.generationsBySlug.get(params.model)?.[0]
    const makeSlug = generation ? ctx.catalogue.makeById.get(generation.makeId)?.slug : undefined
    if (generation && makeSlug) modelInfo.set(params.model, { name: generation.name, makeSlug })
  }
  const model: ModelFacet[] = namedFacet(
    modelCounts,
    (slug) => modelInfo.get(slug)?.name ?? slug,
    params.model ? [params.model] : [],
  ).map((facet) => ({ ...facet, makeSlug: modelInfo.get(facet.value)?.makeSlug ?? '' }))

  let generation: FacetCount[] = []
  if (params.model) {
    const list = without('generation', 'variant')
    const counts = countBy(list, (car) => vehicleOf(car).model?.id)
    const generations = (ctx.catalogue.generationsBySlug.get(params.model) ?? []).filter(
      (m) => counts.has(m.id) || m.id === params.generation,
    )
    generation = generations.map((m) => ({
      value: m.id,
      label: `${m.generation} (${yearSpan(m.startYear, m.endYear)})`,
      count: counts.get(m.id) ?? 0,
    }))
  }

  let variant: FacetCount[] = []
  if (params.generation) {
    const counts = countBy(without('variant'), (car) => car.variantId)
    variant = (ctx.catalogue.variantsByModel.get(params.generation) ?? [])
      .filter((v) => counts.has(v.id) || v.id === params.variant)
      .map((v) => ({ value: v.id, label: v.trim, count: counts.get(v.id) ?? 0 }))
  }

  const label = districtLabel(ctx)
  const yearList = without('yearMin', 'yearMax')
  const mileageList = without('mileageMin', 'mileageMax')
  const engineList = without('engineMin', 'engineMax')

  return {
    total: matches.length,
    make,
    model,
    generation,
    variant,
    condition: enumFacet(CONDITIONS, countBy(without('condition'), (car) => car.condition)),
    body: enumFacet(BODY_TYPES, countBy(without('body'), (car) => car.bodyType)),
    fuel: enumFacet(FUELS, countBy(without('fuel'), (car) => car.fuel)),
    transmission: enumFacet(TRANSMISSIONS, countBy(without('transmission'), (car) => car.transmission)),
    drive: enumFacet(DRIVES, countBy(without('drive'), (car) => car.drive)),
    colour: enumFacet(COLOUR_FAMILIES, countBy(without('colour'), (car) => car.exteriorColour.family)),
    district: namedFacet(
      countBy(without('district'), (car) => districtSlugOf(ctx, car.locationId)),
      label,
      params.district ?? [],
    ),
    sellerType: enumFacet(CAR_SELLER_KINDS, countBy(without('sellerType'), carSellerKind)),
    year: rangeOf(yearList.map((car) => car.year)),
    mileage: rangeOf(mileageList.map((car) => car.mileageKm)),
    engine: rangeOf(
      engineList.flatMap((car) => (car.engineCc === null ? [] : [car.engineCc])),
    ),
    verified: without('verifiedOnly').filter((car) => isVerifiedSeller(car, ctx)).length,
    negotiable: without('negotiableOnly').filter((car) => car.negotiable).length,
    featured: without('featuredOnly').filter((car) => isFeaturedAt(car, ctx.now)).length,
  }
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
  const low = Math.min(...values)
  const high = Math.max(...values)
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

/** Histogram of published car prices matching every filter except the price range. */
export function carPriceHistogram(
  cars: readonly CarListing[],
  params: CarSearchParams,
  currency: Currency,
  ctx: ListingQueryContext,
  targetBins = 24,
): PriceHistogram {
  const list = filterCars(cars, omit(normalizeCarSearch(params), ['priceMin', 'priceMax']), ctx)
  const values = list.map((car) => priceInCurrency(car.price, currency, ctx.fxRwfPerUsd))
  return buildPriceHistogram(values, currency, targetBins)
}

// ---------------------------------------------------------------------------------------------
// parts

/** Availability filter buckets: stale stock counts as "to order" (the buyer has to confirm). */
export function partAvailability(state: StockState): PartAvailability | null {
  if (state === 'in_stock' || state === 'low_stock') return 'in_stock'
  if (state === 'to_order' || state === 'confirm') return 'to_order'
  return null
}

function partStock(part: PartListing, ctx: ListingQueryContext): StockState {
  return stockState(part, { staleStockDays: ctx.staleStockDays, now: ctx.now })
}

function categorySlug(ctx: ListingQueryContext, id: ID | undefined): string | undefined {
  return id ? ctx.categoryById.get(id)?.slug : undefined
}

function partNumbers(part: PartListing): string[] {
  return [part.oemNumber, ...part.altNumbers, ...(part.barcode ? [part.barcode] : [])]
}

function partHaystack(part: PartListing, ctx: ListingQueryContext): string {
  const category = part.categoryId ? ctx.categoryById.get(part.categoryId) : undefined
  const subcategory = part.subcategoryId ? ctx.categoryById.get(part.subcategoryId) : undefined
  return searchableText(
    part.name.en,
    part.name.rw,
    part.brand,
    category?.name.en,
    category?.name.rw,
    subcategory?.name.en,
    subcategory?.name.rw,
    part.description.en,
    part.description.rw,
    part.ref,
    ...partNumbers(part),
  )
}

/** Record-based compatibility with the models, years, fuel and engine named in the search text. */
function fitsParsedVehicle(part: PartListing, parsed: ParsedQuery, ctx: ListingQueryContext): boolean {
  const modelIds = new Set(parsed.models.flatMap((m) => m.modelIds))
  return part.fitments.some((fitment) => {
    const variant = ctx.catalogue.variantById.get(fitment.variantId)
    if (!variant || !modelIds.has(variant.modelId)) return false
    if (parsed.yearMin !== undefined && fitment.yearTo < parsed.yearMin) return false
    if (parsed.yearMax !== undefined && fitment.yearFrom > parsed.yearMax) return false
    if (parsed.fuel && variant.fuel !== parsed.fuel) return false
    if (parsed.engine) {
      if (variant.engineCc === null) return false
      if (variant.engineCc < parsed.engine.ccMin || variant.engineCc > parsed.engine.ccMax) return false
    }
    return true
  })
}

function fitsParsedMake(part: PartListing, parsed: ParsedQuery, ctx: ListingQueryContext): boolean {
  const makeIds = new Set(parsed.makes.map((m) => m.id))
  const brand = searchableText(part.brand)
  if (parsed.makes.some((m) => brand.includes(searchableText(m.name)))) return true
  return part.fitments.some((fitment) => {
    const variant = ctx.catalogue.variantById.get(fitment.variantId)
    const model = variant ? ctx.catalogue.modelById.get(variant.modelId) : undefined
    return Boolean(model && makeIds.has(model.makeId))
  })
}

interface PreparedPartQuery {
  params: PartSearchParams
  parsed: ParsedQuery | null
  tokens: string[]
  test: (part: PartListing) => boolean
}

function textMatchesPart(
  part: PartListing,
  parsed: ParsedQuery,
  tokens: string[],
  ctx: ListingQueryContext,
): boolean {
  if (parsed.partNumbers.length > 0) {
    const numbers = partNumbers(part)
    if (!parsed.partNumbers.some((number) => partNumberMatch(number, numbers))) return false
  }
  if (parsed.models.length > 0) {
    if (!fitsParsedVehicle(part, parsed, ctx)) return false
  } else if (parsed.makes.length > 0) {
    if (!fitsParsedMake(part, parsed, ctx)) return false
  }
  if (parsed.condition && part.condition !== parsed.condition) return false
  if (tokens.length === 0) return true
  const haystack = partHaystack(part, ctx)
  return tokens.every((token) => haystack.includes(token))
}

function preparePartQuery(input: PartSearchParams, ctx: ListingQueryContext): PreparedPartQuery {
  const params = normalizePartSearch(input)
  const parsed = params.q ? parseQuery(params.q, ctx.catalogue) : null
  const tokens = parsed ? meaningfulTokens(parsed.rest) : []
  const price = priceBounds(params, ctx.fxRwfPerUsd)
  const brands = params.brand ? new Set(params.brand.map((b) => b.toLowerCase())) : null
  const condition = params.condition ? new Set<string>(params.condition) : null
  const origin = params.origin ? new Set<string>(params.origin) : null
  const availability = params.availability ? new Set<string>(params.availability) : null
  const sellerType = params.sellerType ? new Set<string>(params.sellerType) : null
  const district = params.district ? new Set(params.district) : null
  const vehicle = isSelectionComplete(params.vehicle) ? params.vehicle : null

  const test = (part: PartListing): boolean => {
    if (!isPublicListing(part)) return false
    if (params.category) {
      const slugs = [categorySlug(ctx, part.categoryId), categorySlug(ctx, part.subcategoryId)]
      if (!slugs.includes(params.category)) return false
    }
    if (params.subcategory && categorySlug(ctx, part.subcategoryId) !== params.subcategory) {
      return false
    }
    if (brands && !brands.has(part.brand.toLowerCase())) return false
    if (condition && !condition.has(part.condition)) return false
    if (origin && !origin.has(part.origin)) return false
    if (price.min !== undefined || price.max !== undefined) {
      if (!inRange(toRwfMinor(part.price, ctx.fxRwfPerUsd), price.min, price.max)) return false
    }
    if (availability) {
      const bucket = partAvailability(partStock(part, ctx))
      if (!bucket || !availability.has(bucket)) return false
    }
    if (sellerType) {
      const kind = partSellerKind(part, ctx)
      if (!kind || !sellerType.has(kind)) return false
    }
    if (params.verifiedOnly && !isVerifiedSeller(part, ctx)) return false
    if (district) {
      const slug = districtSlugOf(ctx, part.pickupLocationId)
      if (!slug || !district.has(slug)) return false
    }
    if (vehicle) {
      const fits = matchFitment(part, vehicle, ctx.catalogue) !== null
      if (!fits && !(params.includeUniversal && part.universalFit)) return false
    }
    if (params.sellerId && !soldBy(part, params.sellerId)) return false
    if (parsed && !textMatchesPart(part, parsed, tokens, ctx)) return false
    return true
  }

  return { params, parsed, tokens, test }
}

/** Published parts matching every filter in `params` (unsorted, in input order). */
export function filterParts(
  parts: readonly PartListing[],
  params: PartSearchParams,
  ctx: ListingQueryContext,
): PartListing[] {
  return parts.filter(preparePartQuery(params, ctx).test)
}

export interface PartRelevance {
  /** how well the search text matches: part numbers first, then the name */
  text: number
  /** 3 exact engine, 2 model generation, 1 universal fit, 0 no vehicle selected */
  fit: number
  inStock: boolean
  verified: boolean
}

function textScore(part: PartListing, query: PreparedPartQuery, ctx: ListingQueryContext): number {
  const parsed = query.parsed
  if (!parsed) return 0
  let score = 0
  if (parsed.partNumbers.length > 0) {
    const numbers = partNumbers(part)
    let best = 0
    for (const number of parsed.partNumbers) {
      const match = partNumberMatch(number, numbers)
      best = Math.max(best, match === 'exact' ? 100 : match === 'prefix' ? 60 : 0)
    }
    score += best
  }
  if (parsed.models.length > 0 && fitsParsedVehicle(part, parsed, ctx)) score += 6
  if (query.tokens.length > 0) {
    const name = searchableText(part.name.en, part.name.rw)
    const words = name.split(/\s+/)
    const brand = searchableText(part.brand)
    const category = searchableText(
      ctx.categoryById.get(part.categoryId)?.name.en,
      part.subcategoryId ? ctx.categoryById.get(part.subcategoryId)?.name.en : undefined,
    )
    for (const token of query.tokens) {
      if (name.startsWith(token)) score += 12
      else if (words.some((word) => word.startsWith(token))) score += 8
      else if (name.includes(token)) score += 5
      else if (brand.includes(token)) score += 4
      else if (category.includes(token)) score += 3
      else score += 1
    }
  }
  return score
}

function fitScore(part: PartListing, params: PartSearchParams, ctx: ListingQueryContext): number {
  if (!isSelectionComplete(params.vehicle)) return 0
  const match = matchFitment(part, params.vehicle, ctx.catalogue)
  if (match) return match.exactVariant ? 3 : 2
  return part.universalFit ? 1 : 0
}

function relevanceOf(part: PartListing, query: PreparedPartQuery, ctx: ListingQueryContext): PartRelevance {
  const state = partStock(part, ctx)
  return {
    text: textScore(part, query, ctx),
    fit: fitScore(part, query.params, ctx),
    inStock: state === 'in_stock' || state === 'low_stock',
    verified: isVerifiedSeller(part, ctx),
  }
}

/** The relevance signals of one part for a search (exposed for tests and debugging). */
export function partRelevance(
  part: PartListing,
  params: PartSearchParams,
  ctx: ListingQueryContext,
): PartRelevance {
  return relevanceOf(part, preparePartQuery(params, ctx), ctx)
}

function sortPartsPrepared(
  parts: readonly PartListing[],
  sort: PartSort,
  query: PreparedPartQuery,
  ctx: ListingQueryContext,
): PartListing[] {
  const fx = ctx.fxRwfPerUsd
  if (sort === 'newest') return parts.slice().sort(compareNewest)
  if (sort === 'price_asc') {
    return parts
      .slice()
      .sort((a, b) => toRwfMinor(a.price, fx) - toRwfMinor(b.price, fx) || compareNewest(a, b))
  }
  const scored = parts.map((part) => ({ part, r: relevanceOf(part, query, ctx) }))
  scored.sort(
    (a, b) =>
      b.r.text - a.r.text ||
      b.r.fit - a.r.fit ||
      Number(b.r.inStock) - Number(a.r.inStock) ||
      Number(b.r.verified) - Number(a.r.verified) ||
      compareNewest(a.part, b.part),
  )
  return scored.map((s) => s.part)
}

/**
 * Part sorts: relevance (text score, then fitment match, then in stock, then verified seller,
 * then newest), newest, price_asc (compared in RWF).
 */
export function sortParts(
  parts: readonly PartListing[],
  params: PartSearchParams,
  ctx: ListingQueryContext,
): PartListing[] {
  const query = preparePartQuery(params, ctx)
  return sortPartsPrepared(parts, query.params.sort ?? 'relevance', query, ctx)
}

/** Filter, sort and paginate published parts: what GET /api/v1/parts returns. */
export function searchParts(
  parts: readonly PartListing[],
  params: PartSearchParams,
  ctx: ListingQueryContext,
): PageResult<PartListing> {
  const query = preparePartQuery(params, ctx)
  const matches = sortPartsPrepared(parts.filter(query.test), query.params.sort ?? 'relevance', query, ctx)
  return paginate(matches, query.params.page, query.params.pageSize)
}

export function countParts(
  parts: readonly PartListing[],
  params: PartSearchParams,
  ctx: ListingQueryContext,
): number {
  return filterParts(parts, params, ctx).length
}

function categoryTree(
  categories: readonly PartCategory[],
  counts: Map<string, number>,
): CategoryFacet[] {
  const children = new Map<ID, PartCategory[]>()
  for (const category of categories) {
    if (category.parentId === null) continue
    const list = children.get(category.parentId)
    if (list) list.push(category)
    else children.set(category.parentId, [category])
  }
  const node = (category: PartCategory): CategoryFacet => ({
    id: category.id,
    slug: category.slug,
    name: category.name,
    ...(category.icon ? { icon: category.icon } : {}),
    count: counts.get(category.id) ?? 0,
    children: (children.get(category.id) ?? []).map(node),
  })
  return categories.filter((c) => c.parentId === null).map(node)
}

/** Facet counts for the /parts filter panel (see PartFacets). */
export function partFacets(
  parts: readonly PartListing[],
  input: PartSearchParams,
  ctx: ListingQueryContext,
): PartFacets {
  const params = normalizePartSearch(input)
  const without = (...keys: (keyof PartSearchParams)[]) => filterParts(parts, omit(params, keys), ctx)
  const matches = without()

  const categoryCounts = new Map<string, number>()
  for (const part of without('category', 'subcategory')) {
    categoryCounts.set(part.categoryId, (categoryCounts.get(part.categoryId) ?? 0) + 1)
    if (part.subcategoryId) {
      categoryCounts.set(part.subcategoryId, (categoryCounts.get(part.subcategoryId) ?? 0) + 1)
    }
  }

  const brandLabels = new Map<string, string>()
  const brandCounts = countBy(without('brand'), (part) => {
    const key = part.brand.toLowerCase()
    if (!brandLabels.has(key)) brandLabels.set(key, part.brand)
    return key
  })
  const selectedBrands = (params.brand ?? []).filter((b) => !brandCounts.has(b.toLowerCase()))
  const brand: FacetCount[] = [
    ...Array.from(brandCounts.entries()).map(([key, count]) => ({
      value: brandLabels.get(key) ?? key,
      label: brandLabels.get(key) ?? key,
      count,
    })),
    ...selectedBrands.map((b) => ({ value: b, label: b, count: 0 })),
  ].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'en'))

  return {
    total: matches.length,
    category: categoryTree(Array.from(ctx.categoryById.values()), categoryCounts),
    brand,
    condition: enumFacet(PART_CONDITIONS, countBy(without('condition'), (part) => part.condition)),
    origin: enumFacet(PART_ORIGINS, countBy(without('origin'), (part) => part.origin)),
    availability: enumFacet(
      AVAILABILITIES,
      countBy(without('availability'), (part) => partAvailability(partStock(part, ctx))),
    ),
    sellerType: enumFacet(
      PART_SELLER_KINDS,
      countBy(without('sellerType'), (part) => partSellerKind(part, ctx)),
    ),
    district: namedFacet(
      countBy(without('district'), (part) => districtSlugOf(ctx, part.pickupLocationId)),
      districtLabel(ctx),
      params.district ?? [],
    ),
    verified: without('verifiedOnly').filter((part) => isVerifiedSeller(part, ctx)).length,
    universal: without('vehicle', 'includeUniversal').filter((part) => part.universalFit).length,
  }
}

/** Histogram of published part prices matching every filter except the price range. */
export function partPriceHistogram(
  parts: readonly PartListing[],
  params: PartSearchParams,
  currency: Currency,
  ctx: ListingQueryContext,
  targetBins = 24,
): PriceHistogram {
  const list = filterParts(parts, omit(normalizePartSearch(params), ['priceMin', 'priceMax']), ctx)
  const values = list.map((part) => priceInCurrency(part.price, currency, ctx.fxRwfPerUsd))
  return buildPriceHistogram(values, currency, targetBins)
}
