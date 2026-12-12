import { coreEn } from '@/lib/i18n/core/en'
import type { TKey } from '@/lib/i18n'
import {
  BODY_TYPES,
  COLOUR_FAMILIES,
  CURRENCIES,
  DRIVES,
  FUELS,
  PAGE_SIZE,
  TRANSMISSIONS,
  type CarSearchParams,
  type CarSellerKind,
  type CarSort,
  type Condition,
  type Currency,
  type ID,
  type Locale,
  type PartAvailability,
  type PartCategory,
  type PartCondition,
  type PartOrigin,
  type PartSearchParams,
  type PartSellerKind,
  type PartSort,
  type VehicleSelection,
} from '@/types'
import type { VehicleCatalogue } from './catalogue'
import { indexCatalogue } from './catalogue'
import { vehicleLabel } from './fitment'
import { formatMoney, formatNumber, money } from './money'

/**
 * URL state for /cars and /parts (BRIEF §5 "URL state"): filters, sort, view and page live in the
 * search params so results are shareable and the back button works.
 *
 * Rules: lists are comma-separated; defaults are omitted (sort=newest|relevance, view=grid,
 * page=1, cur=RWF, flags off); invalid values are dropped; keys and list values come out in a
 * stable order; parse(serialize(state)) returns the same state (round-trip safe).
 *
 * Car params:  q make model gen variant cond pmin pmax cur ymin ymax kmin kmax fuel tx emin emax
 *              body drive col dist seller verified=1 neg=1 featured=1 sort view page
 * Part params: q cat sub brand pcond origin pmin pmax cur avail seller verified=1 dist
 *              vmake vmodel vyear vvariant univ=1 sort view page
 * Prices are in MAJOR units of `cur` (RWF by default).
 */

export const CONDITIONS = ['new', 'used'] as const satisfies readonly Condition[]
export const CAR_SORTS = ['newest', 'price_asc', 'price_desc', 'mileage_asc'] as const satisfies readonly CarSort[]
export const PART_SORTS = ['relevance', 'newest', 'price_asc'] as const satisfies readonly PartSort[]
export const PART_CONDITIONS = [
  'new',
  'used',
  'refurbished',
  'reconditioned',
] as const satisfies readonly PartCondition[]
export const PART_ORIGINS = ['oem', 'aftermarket'] as const satisfies readonly PartOrigin[]
export const AVAILABILITIES = ['in_stock', 'to_order'] as const satisfies readonly PartAvailability[]
export const CAR_SELLER_KINDS = ['dealer', 'individual'] as const satisfies readonly CarSellerKind[]
export const PART_SELLER_KINDS = [
  'parts_shop',
  'wholesaler',
  'dealer',
] as const satisfies readonly PartSellerKind[]
export const RESULT_VIEWS = ['grid', 'list'] as const
export type ResultsView = (typeof RESULT_VIEWS)[number]

export const DEFAULT_CAR_SORT: CarSort = 'newest'
export const DEFAULT_PART_SORT: PartSort = 'relevance'
export const MIN_YEAR = 1950
export const MAX_YEAR = 2100
export const MAX_PAGE = 1000
export const MAX_PAGE_SIZE = 60

/** CarSearchParams plus the results view. `sellerId` and `pageSize` are kept but never written to the URL. */
export type CarUrlState = CarSearchParams & { view?: ResultsView }
/** PartSearchParams plus the results view. `sellerId` and `pageSize` are kept but never written to the URL. */
export type PartUrlState = PartSearchParams & { view?: ResultsView }

type SearchInput = URLSearchParams | string | Record<string, string>

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const ID_RE = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,79}$/

// ---------------------------------------------------------------------------------------------
// value cleaning (shared by parse and normalize, so there is one validation path)

function isSlug(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 80 && SLUG_RE.test(value)
}

function isId(value: unknown): value is string {
  return typeof value === 'string' && ID_RE.test(value)
}

function cleanText(value: unknown, max: number): string | undefined {
  if (typeof value !== 'string') return undefined
  const text = value.replace(/\s+/g, ' ').trim().slice(0, max).trim()
  return text.length > 0 ? text : undefined
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T | undefined {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : undefined
}

function toList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((v): v is string => typeof v === 'string')
  if (typeof value === 'string') return value.split(',')
  return []
}

/** Allowed enum values in their canonical (declaration) order. */
function enumList<T extends string>(value: unknown, allowed: readonly T[]): T[] | undefined {
  const wanted = new Set(toList(value).map((v) => v.trim()))
  const list = allowed.filter((v) => wanted.has(v))
  return list.length > 0 ? list : undefined
}

/** Valid slugs, deduplicated and sorted alphabetically. */
function slugList(value: unknown): string[] | undefined {
  const list = Array.from(new Set(toList(value).map((v) => v.trim()).filter(isSlug))).sort()
  return list.length > 0 ? list : undefined
}

/** Free-text values (brands): trimmed, deduplicated case-insensitively, sorted case-insensitively. */
function textList(value: unknown, max = 40): string[] | undefined {
  const byKey = new Map<string, string>()
  for (const raw of toList(value)) {
    const text = cleanText(raw, max)
    if (text && !byKey.has(text.toLowerCase())) byKey.set(text.toLowerCase(), text)
  }
  const list = Array.from(byKey.entries())
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([, text]) => text)
  return list.length > 0 ? list : undefined
}

function toNumber(value: unknown): number | undefined {
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined
  if (typeof value !== 'string' || value.trim() === '') return undefined
  const n = Number(value.trim())
  return Number.isFinite(n) ? n : undefined
}

function cleanInt(value: unknown, min: number, max: number): number | undefined {
  const n = toNumber(value)
  if (n === undefined || !Number.isInteger(n) || n < min || n > max) return undefined
  return n
}

function cleanAmount(value: unknown, decimals: number): number | undefined {
  const n = toNumber(value)
  if (n === undefined || n < 0 || n > 1e12) return undefined
  const factor = 10 ** decimals
  return Math.round(n * factor) / factor
}

/** Both ends optional; swapped when reversed. */
function orderedRange(
  min: number | undefined,
  max: number | undefined,
): [number | undefined, number | undefined] {
  if (min !== undefined && max !== undefined && min > max) return [max, min]
  return [min, max]
}

function flag(value: unknown): true | undefined {
  return value === true || value === '1' || value === 'true' ? true : undefined
}

function readRaw(sp: URLSearchParams, name: string): string | undefined {
  const all = sp.getAll(name)
  if (all.length === 0) return undefined
  return all.join(',')
}

function toSearchParams(input: SearchInput): URLSearchParams {
  return input instanceof URLSearchParams ? input : new URLSearchParams(input)
}

// ---------------------------------------------------------------------------------------------
// cars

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

export function parseCarSearch(input: SearchInput): CarUrlState {
  const sp = toSearchParams(input)
  return normalizeCarSearch({
    q: sp.get('q') ?? undefined,
    make: sp.get('make') ?? undefined,
    model: sp.get('model') ?? undefined,
    generation: sp.get('gen') ?? undefined,
    variant: sp.get('variant') ?? undefined,
    condition: sp.get('cond') as Condition | undefined,
    priceMin: toNumber(sp.get('pmin')),
    priceMax: toNumber(sp.get('pmax')),
    currency: (sp.get('cur') ?? undefined) as Currency | undefined,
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
    sort: (sp.get('sort') ?? undefined) as CarSort | undefined,
    view: (sp.get('view') ?? undefined) as ResultsView | undefined,
    page: toNumber(sp.get('page')),
  })
}

type Entry = [name: string, value: string]

function carEntries(state: CarUrlState): Entry[] {
  const s = normalizeCarSearch(state)
  const entries: Entry[] = []
  const add = (name: string, value: string | number | undefined) => {
    if (value !== undefined) entries.push([name, String(value)])
  }
  const addList = (name: string, list: readonly string[] | undefined) => {
    if (list && list.length > 0) entries.push([name, list.join(',')])
  }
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

// ---------------------------------------------------------------------------------------------
// parts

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

export function parsePartSearch(input: SearchInput): PartUrlState {
  const sp = toSearchParams(input)
  const vehicle: VehicleSelection = {
    makeId: sp.get('vmake') ?? undefined,
    modelId: sp.get('vmodel') ?? undefined,
    year: toNumber(sp.get('vyear')),
    variantId: sp.get('vvariant') ?? undefined,
  }
  return normalizePartSearch({
    q: sp.get('q') ?? undefined,
    category: sp.get('cat') ?? undefined,
    subcategory: sp.get('sub') ?? undefined,
    brand: toList(readRaw(sp, 'brand')),
    condition: toList(readRaw(sp, 'pcond')) as PartSearchParams['condition'],
    origin: toList(readRaw(sp, 'origin')) as PartSearchParams['origin'],
    priceMin: toNumber(sp.get('pmin')),
    priceMax: toNumber(sp.get('pmax')),
    currency: (sp.get('cur') ?? undefined) as Currency | undefined,
    availability: toList(readRaw(sp, 'avail')) as PartSearchParams['availability'],
    sellerType: toList(readRaw(sp, 'seller')) as PartSearchParams['sellerType'],
    verifiedOnly: flag(sp.get('verified')),
    district: toList(readRaw(sp, 'dist')),
    vehicle,
    includeUniversal: flag(sp.get('univ')),
    sort: (sp.get('sort') ?? undefined) as PartSort | undefined,
    view: (sp.get('view') ?? undefined) as ResultsView | undefined,
    page: toNumber(sp.get('page')),
  })
}

function partEntries(state: PartUrlState): Entry[] {
  const s = normalizePartSearch(state)
  const entries: Entry[] = []
  const add = (name: string, value: string | number | undefined) => {
    if (value !== undefined) entries.push([name, String(value)])
  }
  const addList = (name: string, list: readonly string[] | undefined) => {
    if (list && list.length > 0) entries.push([name, list.join(',')])
  }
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

function encodeValue(value: string): string {
  return encodeURIComponent(value).replace(/%20/g, '+').replace(/%2C/gi, ',')
}

function entriesToString(entries: Entry[]): string {
  if (entries.length === 0) return ''
  return `?${entries.map(([name, value]) => `${name}=${encodeValue(value)}`).join('&')}`
}

// ---------------------------------------------------------------------------------------------
// state updates

/** Applies a filter change and resets to page 1 unless the patch sets a page. */
export function patchCarSearch(state: CarUrlState, patch: Partial<CarUrlState>): CarUrlState {
  return normalizeCarSearch({ ...state, page: undefined, ...patch })
}

/** Applies a filter change and resets to page 1 unless the patch sets a page. */
export function patchPartSearch(state: PartUrlState, patch: Partial<PartUrlState>): PartUrlState {
  return normalizePartSearch({ ...state, page: undefined, ...patch })
}

/** "Reset" in the filter panel: clears every filter, keeps sort and view (and the search text unless keepQuery is false). */
export function resetCarFilters(state: CarUrlState, options: { keepQuery?: boolean } = {}): CarUrlState {
  const { keepQuery = true } = options
  return normalizeCarSearch({
    q: keepQuery ? state.q : undefined,
    sort: state.sort,
    view: state.view,
    sellerId: state.sellerId,
    pageSize: state.pageSize,
  })
}

export function resetPartFilters(state: PartUrlState, options: { keepQuery?: boolean } = {}): PartUrlState {
  const { keepQuery = true } = options
  return normalizePartSearch({
    q: keepQuery ? state.q : undefined,
    sort: state.sort,
    view: state.view,
    sellerId: state.sellerId,
    pageSize: state.pageSize,
  })
}

// ---------------------------------------------------------------------------------------------
// active filter chips

export type RangeField = 'price' | 'year' | 'km' | 'engine'

export type CarChipKey =
  | 'q'
  | 'make'
  | 'model'
  | 'gen'
  | 'variant'
  | 'cond'
  | RangeField
  | 'fuel'
  | 'tx'
  | 'body'
  | 'drive'
  | 'col'
  | 'dist'
  | 'seller'
  | 'verified'
  | 'neg'
  | 'featured'

export type PartChipKey =
  | 'q'
  | 'cat'
  | 'sub'
  | 'brand'
  | 'pcond'
  | 'origin'
  | 'price'
  | 'avail'
  | 'seller'
  | 'verified'
  | 'dist'
  | 'vehicle'
  | 'univ'

/**
 * One removable chip. Labels:
 * - kind 'enum' and 'flag': t(chip.labelKey)
 * - kind 'name', 'text' and 'vehicle': chip.label (catalogue names are never translated)
 * - kind 'range': format chip.min / chip.max yourself (price in chip.currency, year, km, cc)
 */
export type FilterChip<K extends string = string> =
  | { key: K; value: string; kind: 'enum'; labelKey: TKey }
  | { key: K; value: string; kind: 'flag'; labelKey: TKey }
  | { key: K; value: string; kind: 'name'; label: string }
  | { key: K; value: string; kind: 'text'; label: string }
  | { key: K; value: ''; kind: 'vehicle'; label: string; selection: VehicleSelection }
  | {
      key: K
      value: ''
      kind: 'range'
      field: RangeField
      min?: number
      max?: number
      currency?: Currency
    }

export type CarFilterChip = FilterChip<CarChipKey>
export type PartFilterChip = FilterChip<PartChipKey>

/** Name lookups for chips and search labels; anything missing falls back to the raw value. */
export interface SearchNames {
  make?: (slug: string) => string | undefined
  /** nameplate slug, e.g. "rav4" */
  model?: (slug: string) => string | undefined
  /** VehicleModel id → "RAV4 XA50" */
  generation?: (id: ID) => string | undefined
  /** VehicleVariant id → "2.5 GX" */
  variant?: (id: ID) => string | undefined
  district?: (slug: string) => string | undefined
  /** category or subcategory slug */
  category?: (slug: string) => string | undefined
  /** "RAV4 2019", "RAV4 2.5 2019" */
  vehicle?: (selection: VehicleSelection) => string | undefined
}

/** Builds SearchNames from data the UI already has (vehicles.catalogue(), locations.districts(), categories.partCategories()). */
export function createSearchNames(input: {
  catalogue?: VehicleCatalogue
  districts?: readonly { slug: string; name: string }[]
  categories?: readonly Pick<PartCategory, 'slug' | 'name'>[]
  locale?: Locale
}): SearchNames {
  const locale = input.locale ?? 'en'
  const index = input.catalogue ? indexCatalogue(input.catalogue) : null
  const districts = new Map((input.districts ?? []).map((d) => [d.slug, d.name]))
  const categories = new Map(
    (input.categories ?? []).map((c) => [c.slug, locale === 'rw' ? c.name.rw : c.name.en]),
  )
  return {
    make: (slug) => index?.makeBySlug.get(slug)?.name,
    model: (slug) => index?.generationsBySlug.get(slug)?.[0]?.name,
    generation: (id) => {
      const model = index?.modelById.get(id)
      return model ? `${model.name} ${model.generation}` : undefined
    },
    variant: (id) => index?.variantById.get(id)?.trim,
    district: (slug) => districts.get(slug),
    category: (slug) => categories.get(slug),
    vehicle: (selection) => {
      const model = selection.modelId ? index?.modelById.get(selection.modelId) : undefined
      if (!model) return undefined
      const variant = selection.variantId ? index?.variantById.get(selection.variantId) : undefined
      return vehicleLabel({ model, variant: variant ?? null, year: selection.year ?? null })
    },
  }
}

function enumChips<K extends string, V extends string>(
  key: K,
  values: readonly V[] | undefined,
  labelKey: (value: V) => TKey,
): FilterChip<K>[] {
  return (values ?? []).map((value) => ({ key, value, kind: 'enum' as const, labelKey: labelKey(value) }))
}

function rangeChip<K extends string>(
  key: K,
  field: RangeField,
  min: number | undefined,
  max: number | undefined,
  currency?: Currency,
): FilterChip<K>[] {
  if (min === undefined && max === undefined) return []
  return [
    {
      key,
      value: '',
      kind: 'range',
      field,
      ...(min !== undefined ? { min } : {}),
      ...(max !== undefined ? { max } : {}),
      ...(currency ? { currency } : {}),
    },
  ]
}

/** Active filter chips for /cars, in URL order. The search text (q) comes first. */
export function carFilterChips(state: CarUrlState, names: SearchNames = {}): CarFilterChip[] {
  const s = normalizeCarSearch(state)
  const chips: CarFilterChip[] = []
  if (s.q) chips.push({ key: 'q', value: s.q, kind: 'text', label: s.q })
  if (s.make) chips.push({ key: 'make', value: s.make, kind: 'name', label: names.make?.(s.make) ?? s.make })
  if (s.model) chips.push({ key: 'model', value: s.model, kind: 'name', label: names.model?.(s.model) ?? s.model })
  if (s.generation) {
    chips.push({
      key: 'gen',
      value: s.generation,
      kind: 'name',
      label: names.generation?.(s.generation) ?? s.generation,
    })
  }
  if (s.variant) {
    chips.push({ key: 'variant', value: s.variant, kind: 'name', label: names.variant?.(s.variant) ?? s.variant })
  }
  if (s.condition) {
    chips.push({ key: 'cond', value: s.condition, kind: 'enum', labelKey: `enums.condition.${s.condition}` })
  }
  chips.push(...rangeChip<CarChipKey>('price', 'price', s.priceMin, s.priceMax, s.currency ?? 'RWF'))
  chips.push(...rangeChip<CarChipKey>('year', 'year', s.yearMin, s.yearMax))
  chips.push(...rangeChip<CarChipKey>('km', 'km', s.mileageMin, s.mileageMax))
  chips.push(...enumChips<CarChipKey, NonNullable<CarSearchParams['fuel']>[number]>('fuel', s.fuel, (v) => `enums.fuel.${v}`))
  chips.push(
    ...enumChips<CarChipKey, NonNullable<CarSearchParams['transmission']>[number]>(
      'tx',
      s.transmission,
      (v) => `enums.transmission.${v}`,
    ),
  )
  chips.push(...rangeChip<CarChipKey>('engine', 'engine', s.engineMin, s.engineMax))
  chips.push(...enumChips<CarChipKey, NonNullable<CarSearchParams['body']>[number]>('body', s.body, (v) => `enums.body.${v}`))
  chips.push(...enumChips<CarChipKey, NonNullable<CarSearchParams['drive']>[number]>('drive', s.drive, (v) => `enums.drive.${v}`))
  chips.push(
    ...enumChips<CarChipKey, NonNullable<CarSearchParams['colour']>[number]>('col', s.colour, (v) => `enums.colourFamily.${v}`),
  )
  for (const slug of s.district ?? []) {
    chips.push({ key: 'dist', value: slug, kind: 'name', label: names.district?.(slug) ?? slug })
  }
  chips.push(...enumChips<CarChipKey, CarSellerKind>('seller', s.sellerType, (v) => `enums.sellerKind.${v}`))
  if (s.verifiedOnly) chips.push({ key: 'verified', value: '1', kind: 'flag', labelKey: 'terms.verifiedSeller' })
  if (s.negotiableOnly) chips.push({ key: 'neg', value: '1', kind: 'flag', labelKey: 'common.negotiable' })
  if (s.featuredOnly) chips.push({ key: 'featured', value: '1', kind: 'flag', labelKey: 'common.featured' })
  return chips
}

/** Active filter chips for /parts, in URL order. */
export function partFilterChips(state: PartUrlState, names: SearchNames = {}): PartFilterChip[] {
  const s = normalizePartSearch(state)
  const chips: PartFilterChip[] = []
  if (s.q) chips.push({ key: 'q', value: s.q, kind: 'text', label: s.q })
  if (s.category) {
    chips.push({ key: 'cat', value: s.category, kind: 'name', label: names.category?.(s.category) ?? s.category })
  }
  if (s.subcategory) {
    chips.push({
      key: 'sub',
      value: s.subcategory,
      kind: 'name',
      label: names.category?.(s.subcategory) ?? s.subcategory,
    })
  }
  for (const brand of s.brand ?? []) chips.push({ key: 'brand', value: brand, kind: 'name', label: brand })
  chips.push(
    ...enumChips<PartChipKey, PartCondition>('pcond', s.condition, (v) => `enums.partCondition.${v}`),
  )
  chips.push(...enumChips<PartChipKey, PartOrigin>('origin', s.origin, (v) => `enums.partOrigin.${v}`))
  chips.push(...rangeChip<PartChipKey>('price', 'price', s.priceMin, s.priceMax, s.currency ?? 'RWF'))
  chips.push(
    ...enumChips<PartChipKey, PartAvailability>('avail', s.availability, (v) => `enums.availability.${v}`),
  )
  chips.push(...enumChips<PartChipKey, PartSellerKind>('seller', s.sellerType, (v) => `enums.sellerKind.${v}`))
  if (s.verifiedOnly) chips.push({ key: 'verified', value: '1', kind: 'flag', labelKey: 'terms.verifiedSeller' })
  for (const slug of s.district ?? []) {
    chips.push({ key: 'dist', value: slug, kind: 'name', label: names.district?.(slug) ?? slug })
  }
  if (s.vehicle?.modelId && s.vehicle.year !== undefined) {
    chips.push({
      key: 'vehicle',
      value: '',
      kind: 'vehicle',
      label: names.vehicle?.(s.vehicle) ?? `${s.vehicle.modelId} ${s.vehicle.year}`,
      selection: s.vehicle,
    })
  }
  if (s.includeUniversal) chips.push({ key: 'univ', value: '1', kind: 'flag', labelKey: 'fitment.universal' })
  return chips
}

/** Number of active filters for the filter button badge (the search text is not counted). */
export function countCarFilters(state: CarUrlState): number {
  return carFilterChips(state).filter((chip) => chip.key !== 'q').length
}

export function countPartFilters(state: PartUrlState): number {
  return partFilterChips(state).filter((chip) => chip.key !== 'q').length
}

function without<T extends string>(list: readonly T[] | undefined, value: string): T[] | undefined {
  const next = (list ?? []).filter((v) => v !== value)
  return next.length > 0 ? next : undefined
}

/** Removes one chip (and anything that depends on it, e.g. make → model → generation → variant). Resets the page. */
export function removeCarFilter(state: CarUrlState, chip: { key: CarChipKey; value: string }): CarUrlState {
  const s: CarUrlState = { ...normalizeCarSearch(state), page: undefined }
  switch (chip.key) {
    case 'q':
      s.q = undefined
      break
    case 'make':
      s.make = s.model = s.generation = s.variant = undefined
      break
    case 'model':
      s.model = s.generation = s.variant = undefined
      break
    case 'gen':
      s.generation = s.variant = undefined
      break
    case 'variant':
      s.variant = undefined
      break
    case 'cond':
      s.condition = undefined
      break
    case 'price':
      s.priceMin = s.priceMax = undefined
      break
    case 'year':
      s.yearMin = s.yearMax = undefined
      break
    case 'km':
      s.mileageMin = s.mileageMax = undefined
      break
    case 'engine':
      s.engineMin = s.engineMax = undefined
      break
    case 'fuel':
      s.fuel = without(s.fuel, chip.value)
      break
    case 'tx':
      s.transmission = without(s.transmission, chip.value)
      break
    case 'body':
      s.body = without(s.body, chip.value)
      break
    case 'drive':
      s.drive = without(s.drive, chip.value)
      break
    case 'col':
      s.colour = without(s.colour, chip.value)
      break
    case 'dist':
      s.district = without(s.district, chip.value)
      break
    case 'seller':
      s.sellerType = without(s.sellerType, chip.value)
      break
    case 'verified':
      s.verifiedOnly = undefined
      break
    case 'neg':
      s.negotiableOnly = undefined
      break
    case 'featured':
      s.featuredOnly = undefined
      break
  }
  return normalizeCarSearch(s)
}

export function removePartFilter(state: PartUrlState, chip: { key: PartChipKey; value: string }): PartUrlState {
  const s: PartUrlState = { ...normalizePartSearch(state), page: undefined }
  switch (chip.key) {
    case 'q':
      s.q = undefined
      break
    case 'cat':
      s.category = s.subcategory = undefined
      break
    case 'sub':
      s.subcategory = undefined
      break
    case 'brand':
      s.brand = (s.brand ?? []).filter((b) => b.toLowerCase() !== chip.value.toLowerCase())
      break
    case 'pcond':
      s.condition = without(s.condition, chip.value)
      break
    case 'origin':
      s.origin = without(s.origin, chip.value)
      break
    case 'price':
      s.priceMin = s.priceMax = undefined
      break
    case 'avail':
      s.availability = without(s.availability, chip.value)
      break
    case 'seller':
      s.sellerType = without(s.sellerType, chip.value)
      break
    case 'verified':
      s.verifiedOnly = undefined
      break
    case 'dist':
      s.district = without(s.district, chip.value)
      break
    case 'vehicle':
      s.vehicle = undefined
      s.includeUniversal = undefined
      break
    case 'univ':
      s.includeUniversal = undefined
      break
  }
  return normalizePartSearch(s)
}

// ---------------------------------------------------------------------------------------------
// saved-search labels

const MAX_LABEL_PARTS = 4
const MAX_LABEL_LENGTH = 80

function compactPrice(amount: number, currency: Currency): string {
  return formatMoney(money(amount, currency), { compact: true })
}

function priceLabel(min: number | undefined, max: number | undefined, currency: Currency): string | null {
  if (min !== undefined && max !== undefined) {
    return `${compactPrice(min, currency)}–${compactPrice(max, currency).replace(/^RWF\s|^\$/, '')}`
  }
  if (max !== undefined) return `under ${compactPrice(max, currency)}`
  if (min !== undefined) return `over ${compactPrice(min, currency)}`
  return null
}

function yearLabel(min: number | undefined, max: number | undefined): string | null {
  if (min !== undefined && max !== undefined) return min === max ? String(min) : `${min}–${max}`
  if (min !== undefined) return `${min}+`
  if (max !== undefined) return `up to ${max}`
  return null
}

function joinLabel(parts: (string | null | undefined)[], fallback: string): string {
  const label = parts
    .filter((p): p is string => Boolean(p && p.trim()))
    .slice(0, MAX_LABEL_PARTS)
    .join(' · ')
  if (!label) return fallback
  return label.length > MAX_LABEL_LENGTH ? `${label.slice(0, MAX_LABEL_LENGTH - 1).trimEnd()}…` : label
}

/**
 * Automatic saved-search label (English), e.g. "Toyota RAV4 · 2018+ · under RWF 30M".
 * The UI may pass its own (translated) label to savedSearches.create instead.
 */
export function describeCarSearch(state: CarUrlState, names: SearchNames = {}): string {
  const s = normalizeCarSearch(state)
  const vehicle = [
    s.make ? (names.make?.(s.make) ?? s.make) : null,
    s.model ? (names.model?.(s.model) ?? s.model) : null,
    s.variant ? (names.variant?.(s.variant) ?? null) : null,
  ]
    .filter(Boolean)
    .join(' ')
  const labels = coreEn.enums
  return joinLabel(
    [
      vehicle || (s.q ? `“${s.q}”` : null),
      s.condition ? labels.condition[s.condition] : null,
      yearLabel(s.yearMin, s.yearMax),
      priceLabel(s.priceMin, s.priceMax, s.currency ?? 'RWF'),
      s.mileageMax !== undefined ? `under ${formatNumber(s.mileageMax)} km` : null,
      s.fuel?.map((f) => labels.fuel[f]).join(' or '),
      s.body?.map((b) => labels.body[b]).join(' or '),
      s.transmission?.map((t) => labels.transmission[t]).join(' or '),
      s.drive?.map((d) => labels.drive[d]).join(' or '),
      s.district?.map((d) => names.district?.(d) ?? d).join(', '),
      s.verifiedOnly ? 'Verified sellers' : null,
    ],
    'All cars',
  )
}

/** Automatic saved-search label for parts, e.g. "Brakes · RAV4 2019 · Bosch". */
export function describePartSearch(state: PartUrlState, names: SearchNames = {}): string {
  const s = normalizePartSearch(state)
  const labels = coreEn.enums
  const vehicle =
    s.vehicle?.modelId && s.vehicle.year !== undefined ? (names.vehicle?.(s.vehicle) ?? null) : null
  return joinLabel(
    [
      s.subcategory
        ? (names.category?.(s.subcategory) ?? s.subcategory)
        : s.category
          ? (names.category?.(s.category) ?? s.category)
          : null,
      vehicle,
      s.q ? `“${s.q}”` : null,
      s.brand?.join(', '),
      priceLabel(s.priceMin, s.priceMax, s.currency ?? 'RWF'),
      s.condition?.map((c) => labels.partCondition[c]).join(' or '),
      s.origin?.map((o) => labels.partOrigin[o]).join(' or '),
      s.availability?.map((a) => labels.availability[a]).join(' or '),
      s.district?.map((d) => names.district?.(d) ?? d).join(', '),
    ],
    'All spare parts',
  )
}
