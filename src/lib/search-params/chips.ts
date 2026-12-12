import type { TKey } from '@/lib/i18n'
import type {
  CarSearchParams,
  CarSellerKind,
  Currency,
  ID,
  Locale,
  PartAvailability,
  PartCategory,
  PartCondition,
  PartOrigin,
  PartSellerKind,
  VehicleSelection,
} from '@/types'
import { indexCatalogue, type VehicleCatalogue } from '../catalogue'
import { vehicleLabel } from '../fitment'
import { normalizeCarSearch } from './cars'
import type { CarUrlState, PartUrlState } from './clean'
import { normalizePartSearch } from './parts'

/** Active filter chips for /cars and /parts, and removing one chip from the URL state. */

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
  return (values ?? []).map((value) => ({
    key,
    value,
    kind: 'enum' as const,
    labelKey: labelKey(value),
  }))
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

type Fuel = NonNullable<CarSearchParams['fuel']>[number]
type Transmission = NonNullable<CarSearchParams['transmission']>[number]
type Body = NonNullable<CarSearchParams['body']>[number]
type Drive = NonNullable<CarSearchParams['drive']>[number]
type Colour = NonNullable<CarSearchParams['colour']>[number]

/** Active filter chips for /cars, in URL order. The search text (q) comes first. */
export function carFilterChips(state: CarUrlState, names: SearchNames = {}): CarFilterChip[] {
  const s = normalizeCarSearch(state)
  const chips: CarFilterChip[] = []
  if (s.q) chips.push({ key: 'q', value: s.q, kind: 'text', label: s.q })
  if (s.make) {
    chips.push({ key: 'make', value: s.make, kind: 'name', label: names.make?.(s.make) ?? s.make })
  }
  if (s.model) {
    chips.push({
      key: 'model',
      value: s.model,
      kind: 'name',
      label: names.model?.(s.model) ?? s.model,
    })
  }
  if (s.generation) {
    chips.push({
      key: 'gen',
      value: s.generation,
      kind: 'name',
      label: names.generation?.(s.generation) ?? s.generation,
    })
  }
  if (s.variant) {
    chips.push({
      key: 'variant',
      value: s.variant,
      kind: 'name',
      label: names.variant?.(s.variant) ?? s.variant,
    })
  }
  if (s.condition) {
    chips.push({
      key: 'cond',
      value: s.condition,
      kind: 'enum',
      labelKey: `enums.condition.${s.condition}`,
    })
  }
  chips.push(...rangeChip<CarChipKey>('price', 'price', s.priceMin, s.priceMax, s.currency ?? 'RWF'))
  chips.push(...rangeChip<CarChipKey>('year', 'year', s.yearMin, s.yearMax))
  chips.push(...rangeChip<CarChipKey>('km', 'km', s.mileageMin, s.mileageMax))
  chips.push(...enumChips<CarChipKey, Fuel>('fuel', s.fuel, (v) => `enums.fuel.${v}`))
  chips.push(
    ...enumChips<CarChipKey, Transmission>('tx', s.transmission, (v) => `enums.transmission.${v}`),
  )
  chips.push(...rangeChip<CarChipKey>('engine', 'engine', s.engineMin, s.engineMax))
  chips.push(...enumChips<CarChipKey, Body>('body', s.body, (v) => `enums.body.${v}`))
  chips.push(...enumChips<CarChipKey, Drive>('drive', s.drive, (v) => `enums.drive.${v}`))
  chips.push(...enumChips<CarChipKey, Colour>('col', s.colour, (v) => `enums.colourFamily.${v}`))
  for (const slug of s.district ?? []) {
    chips.push({ key: 'dist', value: slug, kind: 'name', label: names.district?.(slug) ?? slug })
  }
  chips.push(
    ...enumChips<CarChipKey, CarSellerKind>('seller', s.sellerType, (v) => `enums.sellerKind.${v}`),
  )
  if (s.verifiedOnly) {
    chips.push({ key: 'verified', value: '1', kind: 'flag', labelKey: 'terms.verifiedSeller' })
  }
  if (s.negotiableOnly) {
    chips.push({ key: 'neg', value: '1', kind: 'flag', labelKey: 'common.negotiable' })
  }
  if (s.featuredOnly) {
    chips.push({ key: 'featured', value: '1', kind: 'flag', labelKey: 'common.featured' })
  }
  return chips
}

/** Active filter chips for /parts, in URL order. */
export function partFilterChips(state: PartUrlState, names: SearchNames = {}): PartFilterChip[] {
  const s = normalizePartSearch(state)
  const chips: PartFilterChip[] = []
  if (s.q) chips.push({ key: 'q', value: s.q, kind: 'text', label: s.q })
  if (s.category) {
    chips.push({
      key: 'cat',
      value: s.category,
      kind: 'name',
      label: names.category?.(s.category) ?? s.category,
    })
  }
  if (s.subcategory) {
    chips.push({
      key: 'sub',
      value: s.subcategory,
      kind: 'name',
      label: names.category?.(s.subcategory) ?? s.subcategory,
    })
  }
  for (const brand of s.brand ?? []) {
    chips.push({ key: 'brand', value: brand, kind: 'name', label: brand })
  }
  chips.push(
    ...enumChips<PartChipKey, PartCondition>('pcond', s.condition, (v) => `enums.partCondition.${v}`),
  )
  chips.push(
    ...enumChips<PartChipKey, PartOrigin>('origin', s.origin, (v) => `enums.partOrigin.${v}`),
  )
  chips.push(...rangeChip<PartChipKey>('price', 'price', s.priceMin, s.priceMax, s.currency ?? 'RWF'))
  chips.push(
    ...enumChips<PartChipKey, PartAvailability>(
      'avail',
      s.availability,
      (v) => `enums.availability.${v}`,
    ),
  )
  chips.push(
    ...enumChips<PartChipKey, PartSellerKind>('seller', s.sellerType, (v) => `enums.sellerKind.${v}`),
  )
  if (s.verifiedOnly) {
    chips.push({ key: 'verified', value: '1', kind: 'flag', labelKey: 'terms.verifiedSeller' })
  }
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
  if (s.includeUniversal) {
    chips.push({ key: 'univ', value: '1', kind: 'flag', labelKey: 'fitment.universal' })
  }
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
export function removeCarFilter(
  state: CarUrlState,
  chip: { key: CarChipKey; value: string },
): CarUrlState {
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

export function removePartFilter(
  state: PartUrlState,
  chip: { key: PartChipKey; value: string },
): PartUrlState {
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
