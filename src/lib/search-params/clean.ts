import type {
  CarSearchParams,
  CarSellerKind,
  CarSort,
  Condition,
  PartAvailability,
  PartCondition,
  PartOrigin,
  PartSearchParams,
  PartSellerKind,
  PartSort,
} from '@/types'

/**
 * Constants and value cleaning shared by the car and part URL state (lib/search-params).
 * One validation path: parse (URL → state) and normalize (state → canonical state) both use the
 * helpers below, so invalid values are dropped the same way everywhere.
 */

export const CONDITIONS = ['new', 'used'] as const satisfies readonly Condition[]
export const CAR_SORTS = [
  'newest',
  'price_asc',
  'price_desc',
  'mileage_asc',
] as const satisfies readonly CarSort[]
export const PART_SORTS = ['relevance', 'newest', 'price_asc'] as const satisfies readonly PartSort[]
export const PART_CONDITIONS = [
  'new',
  'used',
  'refurbished',
  'reconditioned',
] as const satisfies readonly PartCondition[]
export const PART_ORIGINS = ['oem', 'aftermarket'] as const satisfies readonly PartOrigin[]
export const AVAILABILITIES = [
  'in_stock',
  'to_order',
] as const satisfies readonly PartAvailability[]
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

export type SearchInput = URLSearchParams | string | Record<string, string>

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const ID_RE = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,79}$/

export function isSlug(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 80 && SLUG_RE.test(value)
}

export function isId(value: unknown): value is string {
  return typeof value === 'string' && ID_RE.test(value)
}

export function cleanText(value: unknown, max: number): string | undefined {
  if (typeof value !== 'string') return undefined
  const text = value.replace(/\s+/g, ' ').trim().slice(0, max).trim()
  return text.length > 0 ? text : undefined
}

export function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T | undefined {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : undefined
}

export function toList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((v): v is string => typeof v === 'string')
  if (typeof value === 'string') return value.split(',')
  return []
}

/** Allowed enum values in their canonical (declaration) order. */
export function enumList<T extends string>(value: unknown, allowed: readonly T[]): T[] | undefined {
  const wanted = new Set(toList(value).map((v) => v.trim()))
  const list = allowed.filter((v) => wanted.has(v))
  return list.length > 0 ? list : undefined
}

/** Valid slugs, deduplicated and sorted alphabetically. */
export function slugList(value: unknown): string[] | undefined {
  const list = Array.from(new Set(toList(value).map((v) => v.trim()).filter(isSlug))).sort()
  return list.length > 0 ? list : undefined
}

/** Free-text values (brands): trimmed, deduplicated case-insensitively, sorted case-insensitively. */
export function textList(value: unknown, max = 40): string[] | undefined {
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

export function toNumber(value: unknown): number | undefined {
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined
  if (typeof value !== 'string' || value.trim() === '') return undefined
  const n = Number(value.trim())
  return Number.isFinite(n) ? n : undefined
}

export function cleanInt(value: unknown, min: number, max: number): number | undefined {
  const n = toNumber(value)
  if (n === undefined || !Number.isInteger(n) || n < min || n > max) return undefined
  return n
}

export function cleanAmount(value: unknown, decimals: number): number | undefined {
  const n = toNumber(value)
  if (n === undefined || n < 0 || n > 1e12) return undefined
  const factor = 10 ** decimals
  return Math.round(n * factor) / factor
}

/** Both ends optional; swapped when reversed. */
export function orderedRange(
  min: number | undefined,
  max: number | undefined,
): [number | undefined, number | undefined] {
  if (min !== undefined && max !== undefined && min > max) return [max, min]
  return [min, max]
}

export function flag(value: unknown): true | undefined {
  return value === true || value === '1' || value === 'true' ? true : undefined
}

/** Every value of a repeated or comma-separated param, joined with commas. */
export function readRaw(sp: URLSearchParams, name: string): string | undefined {
  const all = sp.getAll(name)
  if (all.length === 0) return undefined
  return all.join(',')
}

/** URLSearchParams.get() without the null. */
export function readParam(sp: URLSearchParams, name: string): string | undefined {
  return sp.get(name) ?? undefined
}

export function toSearchParams(input: SearchInput): URLSearchParams {
  return input instanceof URLSearchParams ? input : new URLSearchParams(input)
}

export type Entry = [name: string, value: string]

/** Collects URL entries in a fixed order, skipping empty values. */
export function entryWriter(): {
  entries: Entry[]
  add: (name: string, value: string | number | undefined) => void
  addList: (name: string, list: readonly string[] | undefined) => void
} {
  const entries: Entry[] = []
  return {
    entries,
    add: (name, value) => {
      if (value !== undefined) entries.push([name, String(value)])
    },
    addList: (name, list) => {
      if (list && list.length > 0) entries.push([name, list.join(',')])
    },
  }
}

function encodeValue(value: string): string {
  return encodeURIComponent(value).replace(/%20/g, '+').replace(/%2C/gi, ',')
}

/** "?make=toyota&fuel=diesel,petrol" (raw commas), or "" when there are no entries. */
export function entriesToString(entries: readonly Entry[]): string {
  if (entries.length === 0) return ''
  return `?${entries.map(([name, value]) => `${name}=${encodeValue(value)}`).join('&')}`
}
