import {
  BODY_TYPES,
  COLOUR_FAMILIES,
  DRIVES,
  FUELS,
  TRANSMISSIONS,
  type CarFacets,
  type CarListing,
  type CarSearchParams,
  type CarSort,
  type Currency,
  type FacetCount,
  type ModelFacet,
  type PriceHistogram,
  type VehicleModel,
  type VehicleVariant,
} from '@/types'
import { yearSpan } from '../catalogue'
import { toRwfMinor } from '../money'
import { CAR_SELLER_KINDS, CONDITIONS, normalizeCarSearch } from '../search-params'
import { normalizePartNumber, parseQuery, searchableText, type ParsedQuery } from '../search-parser'
import {
  buildPriceHistogram,
  carSellerKind,
  compareNewest,
  countBy,
  districtLabel,
  districtSlugOf,
  enumFacet,
  inRange,
  isFeaturedAt,
  isPublicListing,
  isVerifiedSeller,
  meaningfulTokens,
  namedFacet,
  omitKeys,
  paginate,
  priceBounds,
  priceInCurrency,
  rangeOf,
  soldBy,
  type ListingQueryContext,
  type PageResult,
} from './shared'

/**
 * Car search for /cars (BRIEF §5, §9): filter, sort, paginate, facets and the price histogram.
 * Only `published` cars are public; every function starts from those. Prices in the params are
 * MAJOR units of `currency` (RWF by default) and are compared in RWF through the demo exchange
 * rate (D-014).
 */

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

  return { params, parsed, tokens, test }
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

/** Facet counts for the /cars filter panel (see CarFacets). */
export function carFacets(
  cars: readonly CarListing[],
  input: CarSearchParams,
  ctx: ListingQueryContext,
): CarFacets {
  const params = normalizeCarSearch(input)
  const without = (...keys: (keyof CarSearchParams)[]) =>
    filterCars(cars, omitKeys(params, keys), ctx)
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
    const counts = countBy(without('generation', 'variant'), (car) => vehicleOf(car).model?.id)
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
    transmission: enumFacet(
      TRANSMISSIONS,
      countBy(without('transmission'), (car) => car.transmission),
    ),
    drive: enumFacet(DRIVES, countBy(without('drive'), (car) => car.drive)),
    colour: enumFacet(
      COLOUR_FAMILIES,
      countBy(without('colour'), (car) => car.exteriorColour.family),
    ),
    district: namedFacet(
      countBy(without('district'), (car) => districtSlugOf(ctx, car.locationId)),
      districtLabel(ctx),
      params.district ?? [],
    ),
    sellerType: enumFacet(CAR_SELLER_KINDS, countBy(without('sellerType'), carSellerKind)),
    year: rangeOf(yearList.map((car) => car.year)),
    mileage: rangeOf(mileageList.map((car) => car.mileageKm)),
    engine: rangeOf(engineList.flatMap((car) => (car.engineCc === null ? [] : [car.engineCc]))),
    verified: without('verifiedOnly').filter((car) => isVerifiedSeller(car, ctx)).length,
    negotiable: without('negotiableOnly').filter((car) => car.negotiable).length,
    featured: without('featuredOnly').filter((car) => isFeaturedAt(car, ctx.now)).length,
  }
}

/** Histogram of published car prices matching every filter except the price range. */
export function carPriceHistogram(
  cars: readonly CarListing[],
  params: CarSearchParams,
  currency: Currency,
  ctx: ListingQueryContext,
  targetBins = 24,
): PriceHistogram {
  const list = filterCars(cars, omitKeys(normalizeCarSearch(params), ['priceMin', 'priceMax']), ctx)
  const values = list.map((car) => priceInCurrency(car.price, currency, ctx.fxRwfPerUsd))
  return buildPriceHistogram(values, currency, targetBins)
}
