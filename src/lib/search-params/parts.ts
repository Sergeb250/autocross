import { CURRENCIES, PAGE_SIZE, type PartSearchParams, type VehicleSelection } from '@/types'
import {
  AVAILABILITIES,
  DEFAULT_PART_SORT,
  MAX_PAGE,
  MAX_PAGE_SIZE,
  MAX_YEAR,
  MIN_YEAR,
  PART_CONDITIONS,
  PART_ORIGINS,
  PART_SELLER_KINDS,
  PART_SORTS,
  RESULT_VIEWS,
  cleanAmount,
  cleanInt,
  cleanText,
  entriesToString,
  entryWriter,
  enumList,
  flag,
  isId,
  isSlug,
  oneOf,
  orderedRange,
  readParam,
  readRaw,
  slugList,
  textList,
  toList,
  toNumber,
  toSearchParams,
  type Entry,
  type PartUrlState,
  type SearchInput,
} from './clean'

/**
 * /parts URL state. Params: q cat sub brand pcond origin pmin pmax cur avail seller verified=1
 * dist vmake vmodel vyear vvariant univ=1 sort view page.
 */

function normalizeVehicle(input: VehicleSelection | undefined): VehicleSelection | undefined {
  if (!input) return undefined
  const out: VehicleSelection = {}
  if (isId(input.makeId)) out.makeId = input.makeId
  if (isId(input.modelId)) out.modelId = input.modelId
  const year = cleanInt(input.year, MIN_YEAR, MAX_YEAR)
  if (year !== undefined) out.year = year
  if (isId(input.variantId) && out.modelId) out.variantId = input.variantId
  return Object.keys(out).length > 0 ? out : undefined
}

/** Canonical form of part search state: valid values only, lists sorted, defaults removed. */
export function normalizePartSearch(input: PartUrlState): PartUrlState {
  const out: PartUrlState = {}
  const q = cleanText(input.q, 100)
  if (q) out.q = q
  if (isSlug(input.category)) out.category = input.category
  if (isSlug(input.subcategory)) out.subcategory = input.subcategory
  const brand = textList(input.brand)
  if (brand) out.brand = brand
  const condition = enumList(input.condition, PART_CONDITIONS)
  if (condition) out.condition = condition
  const origin = enumList(input.origin, PART_ORIGINS)
  if (origin) out.origin = origin

  const currency = oneOf(input.currency, CURRENCIES) ?? 'RWF'
  const decimals = currency === 'USD' ? 2 : 0
  const [priceMin, priceMax] = orderedRange(
    cleanAmount(input.priceMin, decimals),
    cleanAmount(input.priceMax, decimals),
  )
  if (priceMin !== undefined) out.priceMin = priceMin
  if (priceMax !== undefined) out.priceMax = priceMax
  if (currency !== 'RWF') out.currency = currency

  const availability = enumList(input.availability, AVAILABILITIES)
  if (availability) out.availability = availability
  const sellerType = enumList(input.sellerType, PART_SELLER_KINDS)
  if (sellerType) out.sellerType = sellerType
  if (flag(input.verifiedOnly)) out.verifiedOnly = true
  const district = slugList(input.district)
  if (district) out.district = district
  const vehicle = normalizeVehicle(input.vehicle)
  if (vehicle) out.vehicle = vehicle
  if (flag(input.includeUniversal)) out.includeUniversal = true
  if (isId(input.sellerId)) out.sellerId = input.sellerId

  const sort = oneOf(input.sort, PART_SORTS)
  if (sort && sort !== DEFAULT_PART_SORT) out.sort = sort
  const view = oneOf(input.view, RESULT_VIEWS)
  if (view && view !== 'grid') out.view = view
  const page = cleanInt(input.page, 1, MAX_PAGE)
  if (page !== undefined && page > 1) out.page = page
  const pageSize = cleanInt(input.pageSize, 1, MAX_PAGE_SIZE)
  if (pageSize !== undefined && pageSize !== PAGE_SIZE) out.pageSize = pageSize
  return out
}

/** URL search params (or a query string) → canonical part search state. */
export function parsePartSearch(input: SearchInput): PartUrlState {
  const sp = toSearchParams(input)
  const vehicle: VehicleSelection = {
    makeId: readParam(sp, 'vmake'),
    modelId: readParam(sp, 'vmodel'),
    year: toNumber(sp.get('vyear')),
    variantId: readParam(sp, 'vvariant'),
  }
  return normalizePartSearch({
    q: readParam(sp, 'q'),
    category: readParam(sp, 'cat'),
    subcategory: readParam(sp, 'sub'),
    brand: toList(readRaw(sp, 'brand')),
    condition: toList(readRaw(sp, 'pcond')) as PartSearchParams['condition'],
    origin: toList(readRaw(sp, 'origin')) as PartSearchParams['origin'],
    priceMin: toNumber(sp.get('pmin')),
    priceMax: toNumber(sp.get('pmax')),
    currency: readParam(sp, 'cur') as PartSearchParams['currency'],
    availability: toList(readRaw(sp, 'avail')) as PartSearchParams['availability'],
    sellerType: toList(readRaw(sp, 'seller')) as PartSearchParams['sellerType'],
    verifiedOnly: flag(sp.get('verified')),
    district: toList(readRaw(sp, 'dist')),
    vehicle,
    includeUniversal: flag(sp.get('univ')),
    sort: readParam(sp, 'sort') as PartSearchParams['sort'],
    view: readParam(sp, 'view') as PartUrlState['view'],
    page: toNumber(sp.get('page')),
  })
}

function partEntries(state: PartUrlState): Entry[] {
  const s = normalizePartSearch(state)
  const { entries, add, addList } = entryWriter()
  add('q', s.q)
  add('cat', s.category)
  add('sub', s.subcategory)
  addList('brand', s.brand)
  addList('pcond', s.condition)
  addList('origin', s.origin)
  add('pmin', s.priceMin)
  add('pmax', s.priceMax)
  add('cur', s.currency)
  addList('avail', s.availability)
  addList('seller', s.sellerType)
  if (s.verifiedOnly) add('verified', '1')
  addList('dist', s.district)
  add('vmake', s.vehicle?.makeId)
  add('vmodel', s.vehicle?.modelId)
  add('vyear', s.vehicle?.year)
  add('vvariant', s.vehicle?.variantId)
  if (s.includeUniversal) add('univ', '1')
  add('sort', s.sort)
  add('view', s.view)
  add('page', s.page)
  return entries
}

export function serializePartSearch(state: PartUrlState): URLSearchParams {
  return new URLSearchParams(partEntries(state))
}

/** Pretty search string with raw commas, or "" when empty. */
export function partSearchString(state: PartUrlState): string {
  return entriesToString(partEntries(state))
}

/** The service query for a URL state: drops the results view. */
export function partQueryOf(state: PartUrlState): PartSearchParams {
  const { view: _view, ...query } = normalizePartSearch(state)
  return query
}

/** Applies a filter change and resets to page 1 unless the patch sets a page. */
export function patchPartSearch(state: PartUrlState, patch: Partial<PartUrlState>): PartUrlState {
  return normalizePartSearch({ ...state, page: undefined, ...patch })
}

/** "Reset" in the filter panel: clears every filter, keeps sort and view (and the search text unless keepQuery is false). */
export function resetPartFilters(
  state: PartUrlState,
  options: { keepQuery?: boolean } = {},
): PartUrlState {
  const { keepQuery = true } = options
  return normalizePartSearch({
    q: keepQuery ? state.q : undefined,
    sort: state.sort,
    view: state.view,
    sellerId: state.sellerId,
    pageSize: state.pageSize,
  })
}
