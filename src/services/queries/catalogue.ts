import { useQuery } from '@tanstack/react-query'
import * as categories from '../categories'
import * as locations from '../locations'
import * as search from '../search'
import * as vehicles from '../vehicles'
import type { SuggestScope } from '@/lib/search-parser'
import type { Locale } from '@/types'

/** Reference data (vehicle catalogue, locations, part categories) and search suggestions. */

const LONG = 10 * 60_000

export function useMakes(options: { withListingsOnly?: boolean } = {}) {
  return useQuery({
    queryKey: ['catalogue', 'makes', options],
    queryFn: () => vehicles.makes(options).then((r) => r.data),
    staleTime: LONG,
  })
}

export function useModels(makeId: string | null | undefined) {
  return useQuery({
    queryKey: ['catalogue', 'models', makeId],
    queryFn: () => vehicles.models(makeId!).then((r) => r.data),
    enabled: Boolean(makeId),
    staleTime: LONG,
  })
}

export function useVariants(modelId: string | null | undefined) {
  return useQuery({
    queryKey: ['catalogue', 'variants', modelId],
    queryFn: () => vehicles.variants(modelId!).then((r) => r.data),
    enabled: Boolean(modelId),
    staleTime: LONG,
  })
}

export function useModelYears(modelId: string | null | undefined) {
  return useQuery({
    queryKey: ['catalogue', 'years', modelId],
    queryFn: () => vehicles.years(modelId!).then((r) => r.data),
    enabled: Boolean(modelId),
    staleTime: LONG,
  })
}

/** Whole vehicle catalogue (makes, models, variants) for pickers that need everything at once. */
export function useVehicleCatalogue() {
  return useQuery({
    queryKey: ['catalogue', 'vehicles'],
    queryFn: () => vehicles.catalogue().then((r) => r.data),
    staleTime: LONG,
  })
}

export function useLocations() {
  return useQuery({
    queryKey: ['catalogue', 'locations'],
    queryFn: () => locations.list().then((r) => r.data),
    staleTime: LONG,
  })
}

/** Districts with car and part counts ("All Rwanda" selector, district filters). */
export function useDistricts() {
  return useQuery({
    queryKey: ['catalogue', 'districts'],
    queryFn: () => locations.districts().then((r) => r.data),
    staleTime: LONG,
  })
}

export function usePartCategories() {
  return useQuery({
    queryKey: ['catalogue', 'partCategories'],
    queryFn: () => categories.partCategories().then((r) => r.data),
    staleTime: LONG,
  })
}

/** Grouped suggestions (models, parts, sellers) for the search pill. Disabled for empty text. */
export function useSuggestions(q: string, scope: SuggestScope = 'all', locale: Locale = 'en') {
  const text = q.trim()
  return useQuery({
    queryKey: ['search', 'suggest', text, scope, locale],
    queryFn: () => search.suggest(text, scope, { locale }).then((r) => r.data),
    enabled: text.length > 0,
    staleTime: 60_000,
  })
}
