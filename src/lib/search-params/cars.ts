import {
  BODY_TYPES,
  COLOUR_FAMILIES,
  CURRENCIES,
  DRIVES,
  FUELS,
  PAGE_SIZE,
  TRANSMISSIONS,
  type CarSearchParams,
} from '@/types'
import {
  CAR_SELLER_KINDS,
  CAR_SORTS,
  CONDITIONS,
  DEFAULT_CAR_SORT,
  MAX_PAGE,
  MAX_PAGE_SIZE,
  MAX_YEAR,
  MIN_YEAR,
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
  toList,
  toNumber,
  toSearchParams,
  type CarUrlState,
  type Entry,
  type SearchInput,
} from './clean'

/**
 * /cars URL state. Params: q make model gen variant cond pmin pmax cur ymin ymax kmin kmax fuel tx
 * emin emax body drive col dist seller verified=1 neg=1 featured=1 sort view page.
 */

/** Canonical form of car search state: valid values only, lists sorted, defaults removed. */
export function normalizeCarSearch(input: CarUrlState): CarUrlState {
  const out: CarUrlState = {}
  const q = cleanText(input.q, 100)
  if (q) out.q = q
  if (isSlug(input.make)) out.make = input.make
  if (isSlug(input.model)) out.model = input.model
  if (isId(input.generation)) out.generation = input.generation
  if (isId(input.variant)) out.variant = input.variant
  const condition = oneOf(input.condition, CONDITIONS)
  if (condition) out.condition = condition

  const currency = oneOf(input.currency, CURRENCIES) ?? 'RWF'
  const decimals = currency === 'USD' ? 2 : 0
  const [priceMin, priceMax] = orderedRange(
    cleanAmount(input.priceMin, decimals),
    cleanAmount(input.priceMax, decimals),
  )
  if (priceMin !== undefined) out.priceMin = priceMin
  if (priceMax !== undefined) out.priceMax = priceMax
  if (currency !== 'RWF') out.currency = currency

  const [yearMin, yearMax] = orderedRange(
    cleanInt(input.yearMin, MIN_YEAR, MAX_YEAR),
    cleanInt(input.yearMax, MIN_YEAR, MAX_YEAR),
  )
  if (yearMin !== undefined) out.yearMin = yearMin
  if (yearMax !== undefined) out.yearMax = yearMax
  const [mileageMin, mileageMax] = orderedRange(
    cleanInt(input.mileageMin, 0, 2_000_000),
    cleanInt(input.mileageMax, 0, 2_000_000),
  )
  if (mileageMin !== undefined) out.mileageMin = mileageMin
  if (mileageMax !== undefined) out.mileageMax = mileageMax

  const fuel = enumList(input.fuel, FUELS)
  if (fuel) out.fuel = fuel
  const transmission = enumList(input.transmission, TRANSMISSIONS)
  if (transmission) out.transmission = transmission
  const [engineMin, engineMax] = orderedRange(
    cleanInt(input.engineMin, 0, 10_000),
    cleanInt(input.engineMax, 0, 10_000),
  )
  if (engineMin !== undefined) out.engineMin = engineMin
  if (engineMax !== undefined) out.engineMax = engineMax
  const body = enumList(input.body, BODY_TYPES)
  if (body) out.body = body
  const drive = enumList(input.drive, DRIVES)
  if (drive) out.drive = drive
  const colour = enumList(input.colour, COLOUR_FAMILIES)
  if (colour) out.colour = colour
  const district = slugList(input.district)
  if (district) out.district = district
  const sellerType = enumList(input.sellerType, CAR_SELLER_KINDS)
  if (sellerType) out.sellerType = sellerType
  if (flag(input.verifiedOnly)) out.verifiedOnly = true
  if (flag(input.negotiableOnly)) out.negotiableOnly = true
  if (flag(input.featuredOnly)) out.featuredOnly = true
  if (isId(input.sellerId)) out.sellerId = input.sellerId

  const sort = oneOf(input.sort, CAR_SORTS)
  if (sort && sort !== DEFAULT_CAR_SORT) out.sort = sort
  const view = oneOf(input.view, RESULT_VIEWS)
  if (view && view !== 'grid') out.view = view
  const page = cleanInt(input.page, 1, MAX_PAGE)
  if (page !== undefined && page > 1) out.page = page
  const pageSize = cleanInt(input.pageSize, 1, MAX_PAGE_SIZE)
  if (pageSize !== undefined && pageSize !== PAGE_SIZE) out.pageSize = pageSize
  return out
}

/** URL search params (or a query string) → canonical car search state. */
export function parseCarSearch(input: SearchInput): CarUrlState {
  const sp = toSearchParams(input)
  return normalizeCarSearch({
    q: readParam(sp, 'q'),
    make: readParam(sp, 'make'),
    model: readParam(sp, 'model'),
    generation: readParam(sp, 'gen'),
    variant: readParam(sp, 'variant'),
    condition: readParam(sp, 'cond') as CarSearchParams['condition'],
    priceMin: toNumber(sp.get('pmin')),
    priceMax: toNumber(sp.get('pmax')),
    currency: readParam(sp, 'cur') as CarSearchParams['currency'],
    yearMin: toNumber(sp.get('ymin')),
    yearMax: toNumber(sp.get('ymax')),
    mileageMin: toNumber(sp.get('kmin')),
    mileageMax: toNumber(sp.get('kmax')),
    fuel: toList(readRaw(sp, 'fuel')) as CarSearchParams['fuel'],
    transmission: toList(readRaw(sp, 'tx')) as CarSearchParams['transmission'],
    engineMin: toNumber(sp.get('emin')),
    engineMax: toNumber(sp.get('emax')),
    body: toList(readRaw(sp, 'body')) as CarSearchParams['body'],
    drive: toList(readRaw(sp, 'drive')) as CarSearchParams['drive'],
    colour: toList(readRaw(sp, 'col')) as CarSearchParams['colour'],
    district: toList(readRaw(sp, 'dist')),
    sellerType: toList(readRaw(sp, 'seller')) as CarSearchParams['sellerType'],
    verifiedOnly: flag(sp.get('verified')),
    negotiableOnly: flag(sp.get('neg')),
    featuredOnly: flag(sp.get('featured')),
    sort: readParam(sp, 'sort') as CarSearchParams['sort'],
    view: readParam(sp, 'view') as CarUrlState['view'],
    page: toNumber(sp.get('page')),
  })
}

function carEntries(state: CarUrlState): Entry[] {
  const s = normalizeCarSearch(state)
  const { entries, add, addList } = entryWriter()
  add('q', s.q)
  add('make', s.make)
  add('model', s.model)
  add('gen', s.generation)
  add('variant', s.variant)
  add('cond', s.condition)
  add('pmin', s.priceMin)
  add('pmax', s.priceMax)
  add('cur', s.currency)
  add('ymin', s.yearMin)
  add('ymax', s.yearMax)
  add('kmin', s.mileageMin)
  add('kmax', s.mileageMax)
  addList('fuel', s.fuel)
  addList('tx', s.transmission)
  add('emin', s.engineMin)
  add('emax', s.engineMax)
  addList('body', s.body)
  addList('drive', s.drive)
  addList('col', s.colour)
  addList('dist', s.district)
  addList('seller', s.sellerType)
  if (s.verifiedOnly) add('verified', '1')
  if (s.negotiableOnly) add('neg', '1')
  if (s.featuredOnly) add('featured', '1')
  add('sort', s.sort)
  add('view', s.view)
  add('page', s.page)
  return entries
}

/** Canonical URLSearchParams (React Router's setSearchParams encodes commas as %2C). */
export function serializeCarSearch(state: CarUrlState): URLSearchParams {
  return new URLSearchParams(carEntries(state))
}

/** Pretty search string with raw commas, "?make=toyota&fuel=diesel,petrol", or "" when empty. Use with navigate({ search }) or <Link to>. */
export function carSearchString(state: CarUrlState): string {
  return entriesToString(carEntries(state))
}

/** The service query for a URL state: drops the results view. */
export function carQueryOf(state: CarUrlState): CarSearchParams {
  const { view: _view, ...query } = normalizeCarSearch(state)
  return query
}

/** Applies a filter change and resets to page 1 unless the patch sets a page. */
export function patchCarSearch(state: CarUrlState, patch: Partial<CarUrlState>): CarUrlState {
  return normalizeCarSearch({ ...state, page: undefined, ...patch })
}

/** "Reset" in the filter panel: clears every filter, keeps sort and view (and the search text unless keepQuery is false). */
export function resetCarFilters(
  state: CarUrlState,
  options: { keepQuery?: boolean } = {},
): CarUrlState {
  const { keepQuery = true } = options
  return normalizeCarSearch({
    q: keepQuery ? state.q : undefined,
    sort: state.sort,
    view: state.view,
    sellerId: state.sellerId,
    pageSize: state.pageSize,
  })
}
