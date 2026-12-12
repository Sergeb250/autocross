import type {
  CategoryFacet,
  Currency,
  FacetCount,
  ID,
  PartAvailability,
  PartCategory,
  PartFacets,
  PartListing,
  PartSearchParams,
  PartSort,
  PriceHistogram,
} from '@/types'
import { isSelectionComplete, matchFitment } from '../fitment'
import { toRwfMinor } from '../money'
import {
  AVAILABILITIES,
  PART_CONDITIONS,
  PART_ORIGINS,
  PART_SELLER_KINDS,
  normalizePartSearch,
} from '../search-params'
import { parseQuery, partNumberMatch, searchableText, type ParsedQuery } from '../search-parser'
import { stockState, type StockState } from '../stock'
import {
  buildPriceHistogram,
  compareNewest,
  countBy,
  districtLabel,
  districtSlugOf,
  enumFacet,
  inRange,
  isPublicListing,
  isVerifiedSeller,
  meaningfulTokens,
  namedFacet,
  omitKeys,
  paginate,
  partSellerKind,
  priceBounds,
  priceInCurrency,
  soldBy,
  type ListingQueryContext,
  type PageResult,
} from './shared'

/**
 * Spare-part search for /parts (BRIEF §9): vehicle-first filtering on fitment records only (never
 * on the part name), category tree, stock availability, relevance sort, facets and the price
 * histogram. Only `published` parts are public.
 */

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

/** OEM number, alternate numbers and barcode. */
export function partNumbers(part: Pick<PartListing, 'oemNumber' | 'altNumbers' | 'barcode'>): string[] {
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

function relevanceOf(
  part: PartListing,
  query: PreparedPartQuery,
  ctx: ListingQueryContext,
): PartRelevance {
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
  const matches = sortPartsPrepared(
    parts.filter(query.test),
    query.params.sort ?? 'relevance',
    query,
    ctx,
  )
  return paginate(matches, query.params.page, query.params.pageSize)
}

export function countParts(
  parts: readonly PartListing[],
  params: PartSearchParams,
  ctx: ListingQueryContext,
): number {
  return filterParts(parts, params, ctx).length
}

/** The category tree (top level in input order, children under their parent) with counts. */
export function categoryTree(
  categories: readonly PartCategory[],
  counts: ReadonlyMap<string, number>,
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

/** Parts per category id: each part counts once for its category and once for its subcategory. */
export function countPartsByCategory(parts: readonly PartListing[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const part of parts) {
    counts.set(part.categoryId, (counts.get(part.categoryId) ?? 0) + 1)
    if (part.subcategoryId) {
      counts.set(part.subcategoryId, (counts.get(part.subcategoryId) ?? 0) + 1)
    }
  }
  return counts
}

/** Facet counts for the /parts filter panel (see PartFacets). */
export function partFacets(
  parts: readonly PartListing[],
  input: PartSearchParams,
  ctx: ListingQueryContext,
): PartFacets {
  const params = normalizePartSearch(input)
  const without = (...keys: (keyof PartSearchParams)[]) =>
    filterParts(parts, omitKeys(params, keys), ctx)
  const matches = without()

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
    category: categoryTree(
      Array.from(ctx.categoryById.values()),
      countPartsByCategory(without('category', 'subcategory')),
    ),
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
  const list = filterParts(
    parts,
    omitKeys(normalizePartSearch(params), ['priceMin', 'priceMax']),
    ctx,
  )
  const values = list.map((part) => priceInCurrency(part.price, currency, ctx.fxRwfPerUsd))
  return buildPriceHistogram(values, currency, targetBins)
}
