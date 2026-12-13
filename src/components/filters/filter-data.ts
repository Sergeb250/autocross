import {
  carQueryOf,
  partQueryOf,
  patchPartSearch,
  resetPartFilters,
  type CarUrlState,
  type PartUrlState,
} from '@/lib/search-params'
import {
  useCarCount,
  useCarFacets,
  useCarPriceHistogram,
  usePartCount,
  usePartFacets,
  usePartPriceHistogram,
} from '@/services/queries'
import type { CarFacets, PartFacets, PriceHistogram } from '@/types'

/** Data the filter panels and sheets show. Overrides are for previews (/dev/ui) and tests. */
export interface CarFilterOverrides {
  facets?: CarFacets
  histogram?: PriceHistogram
  count?: number
}

export interface PartFilterOverrides {
  facets?: PartFacets
  histogram?: PriceHistogram
  count?: number
}

/** Facets, price histogram (in the state's currency) and the live result count for /cars. */
export function useCarFilterData(state: CarUrlState, overrides: CarFilterOverrides = {}) {
  const query = carQueryOf(state)
  const currency = state.currency ?? 'RWF'
  // the histogram ignores the price bounds so the bars stay put while the range moves
  const { priceMin: _min, priceMax: _max, ...withoutPrice } = query
  const facets = useCarFacets(query)
  const histogram = useCarPriceHistogram(withoutPrice, currency)
  const count = useCarCount(query)
  return {
    facets: overrides.facets ?? facets.data,
    facetsLoading: !overrides.facets && facets.isPending,
    histogram: overrides.histogram ?? histogram.data,
    histogramLoading: !overrides.histogram && histogram.isPending,
    count: overrides.count ?? count.data,
    countLoading: overrides.count === undefined && count.isFetching,
  }
}

/** The same for /parts. */
export function usePartFilterData(state: PartUrlState, overrides: PartFilterOverrides = {}) {
  const query = partQueryOf(state)
  const currency = state.currency ?? 'RWF'
  const { priceMin: _min, priceMax: _max, ...withoutPrice } = query
  const facets = usePartFacets(query)
  const histogram = usePartPriceHistogram(withoutPrice, currency)
  const count = usePartCount(query)
  return {
    facets: overrides.facets ?? facets.data,
    facetsLoading: !overrides.facets && facets.isPending,
    histogram: overrides.histogram ?? histogram.data,
    histogramLoading: !overrides.histogram && histogram.isPending,
    count: overrides.count ?? count.data,
    countLoading: overrides.count === undefined && count.isFetching,
  }
}

/** Mileage steps for the From / To selects (km). */
export const MILEAGE_STEPS = [
  10_000, 25_000, 50_000, 75_000, 100_000, 150_000, 200_000, 300_000,
] as const

/** Engine capacity steps (cc). */
export const ENGINE_STEPS = [1000, 1300, 1500, 1800, 2000, 2500, 3000, 4000, 5000] as const

/** Every year in the facet range (or the last 16 years), ascending. */
export function yearOptions(
  range: { min: number; max: number } | null | undefined,
  now = 2026,
): number[] {
  const min = range?.min ?? now - 15
  const max = Math.max(range?.max ?? now, min)
  return Array.from({ length: max - min + 1 }, (_, i) => min + i)
}

/** Count of an enum facet value (undefined while loading). */
export function countOf<T extends string>(
  facet: readonly { value: T; count: number }[] | undefined,
  value: T,
): number | undefined {
  if (!facet) return undefined
  return facet.find((f) => f.value === value)?.count ?? 0
}

/** Adds or removes one value of a list filter; an empty list becomes undefined. */
export function toggleIn<T extends string>(
  list: readonly T[] | undefined,
  value: T,
): T[] | undefined {
  const current = list ?? []
  const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
  return next.length > 0 ? next : undefined
}

/** Reset in the parts panel and sheet: clears the filters but keeps the buyer's vehicle. */
export function resetPartPanel(state: PartUrlState): PartUrlState {
  return patchPartSearch(resetPartFilters(state), {
    vehicle: state.vehicle,
    includeUniversal: state.includeUniversal,
  })
}
