import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {marketplace,type FeedParams} from '../marketplace'
import * as cars from '../cars'
import * as parts from '../parts'
import * as sellers from '../sellers'
import { useSessionScope } from './core'
import type { CarSearchParams, Currency, PartSearchParams, VehicleSelection } from '@/types'

/**
 * Cars, parts and sellers (public side). Results keep the previous page on screen while the next
 * one loads (placeholderData), so filters and pagination never flash a skeleton.
 * Detail queries carry the session scope: owners and staff receive more fields.
 */

// ---- cars ------------------------------------------------------------------------------------

export function useCarSearch(params: CarSearchParams) {
  return useQuery({
    queryKey: ['cars', 'search', params],
    queryFn: () => cars.search(params),
    placeholderData: keepPreviousData,
  })
}

/** Live "Show 128 cars" count. */
export function useCarCount(params: CarSearchParams) {
  return useQuery({
    queryKey: ['cars', 'count', params],
    queryFn: () => cars.count(params).then((r) => r.data),
    placeholderData: keepPreviousData,
  })
}

export function useCarFacets(params: CarSearchParams) {
  return useQuery({
    queryKey: ['cars', 'facets', params],
    queryFn: () => cars.facets(params).then((r) => r.data),
    placeholderData: keepPreviousData,
  })
}

export function useCarPriceHistogram(params: CarSearchParams, currency: Currency = 'RWF') {
  return useQuery({
    queryKey: ['cars', 'histogram', params, currency],
    queryFn: () => cars.priceHistogram(params, currency).then((r) => r.data),
    placeholderData: keepPreviousData,
  })
}

export function useCar(slug: string | undefined) {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['cars', 'detail', slug, scope],
    queryFn: () => cars.get(slug!).then((r) => r.data),
    enabled: Boolean(slug),
  })
}

export function useSimilarCars(id: string | undefined, limit = 8) {
  return useQuery({
    queryKey: ['cars', 'similar', id, limit],
    queryFn: () => cars.similar(id!, { limit }).then((r) => r.data),
    enabled: Boolean(id),
  })
}

export function useFeaturedCars(limit = 6) {
  return useQuery({
    queryKey: ['cars', 'featured', limit],
    queryFn: () => cars.featured({ limit }).then((r) => r.data),
  })
}

export function useNewArrivals(options: { make?: string; limit?: number } = {}) {
  return useQuery({
    queryKey: ['cars', 'newArrivals', options],
    queryFn: () => cars.newArrivals(options).then((r) => r.data),
    placeholderData: keepPreviousData,
  })
}

/** "Also available in": the seller's other units of the same model. */
export function useAlsoAvailable(id: string | undefined) {
  return useQuery({
    queryKey: ['cars', 'alsoAvailable', id],
    queryFn: () => cars.alsoAvailable(id!).then((r) => r.data),
    enabled: Boolean(id),
  })
}

export function useCarsByIds(ids: readonly string[]) {
  return useQuery({
    queryKey: ['cars', 'byIds', ids],
    queryFn: () => cars.byIds(ids).then((r) => r.data),
    enabled: ids.length > 0,
  })
}

// ---- parts -----------------------------------------------------------------------------------

export function usePartSearch(params: PartSearchParams) {
  return useQuery({
    queryKey: ['parts', 'search', params],
    queryFn: () => parts.search(params),
    placeholderData: keepPreviousData,
  })
}

export function usePartCount(params: PartSearchParams) {
  return useQuery({
    queryKey: ['parts', 'count', params],
    queryFn: () => parts.count(params).then((r) => r.data),
    placeholderData: keepPreviousData,
  })
}

export function usePartFacets(params: PartSearchParams) {
  return useQuery({
    queryKey: ['parts', 'facets', params],
    queryFn: () => parts.facets(params).then((r) => r.data),
    placeholderData: keepPreviousData,
  })
}

export function usePartPriceHistogram(params: PartSearchParams, currency: Currency = 'RWF') {
  return useQuery({
    queryKey: ['parts', 'histogram', params, currency],
    queryFn: () => parts.priceHistogram(params, currency).then((r) => r.data),
    placeholderData: keepPreviousData,
  })
}

/** Part detail; with a vehicle, `fit` is set when a fitment record matches it. */
export function usePart(slug: string | undefined, vehicle?: VehicleSelection) {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['parts', 'detail', slug, vehicle ?? null, scope],
    queryFn: () => parts.get(slug!, vehicle ? { vehicle } : {}).then((r) => r.data),
    enabled: Boolean(slug),
  })
}

export function usePartFitments(id: string | undefined) {
  return useQuery({
    queryKey: ['parts', 'fitments', id],
    queryFn: () => parts.fitments(id!).then((r) => r.data),
    enabled: Boolean(id),
  })
}

export function usePartAlternatives(id: string | undefined, limit = 8) {
  return useQuery({
    queryKey: ['parts', 'alternatives', id, limit],
    queryFn: () => parts.alternatives(id!, { limit }).then((r) => r.data),
    enabled: Boolean(id),
  })
}

export function usePopularParts(limit = 8) {
  return useQuery({
    queryKey: ['parts', 'popular', limit],
    queryFn: () => parts.popular({ limit }).then((r) => r.data),
  })
}

export function usePartsByIds(ids: readonly string[], vehicle?: VehicleSelection) {
  return useQuery({
    queryKey: ['parts', 'byIds', ids, vehicle ?? null],
    queryFn: () => parts.byIds(ids, vehicle ? { vehicle } : {}).then((r) => r.data),
    enabled: ids.length > 0,
  })
}

// ---- sellers ---------------------------------------------------------------------------------

export function useSeller(slug: string | undefined) {
  return useQuery({
    queryKey: ['sellers', 'detail', slug],
    queryFn: () => sellers.get(slug!).then((r) => r.data),
    enabled: Boolean(slug),
  })
}

/** Verified sellers strip (Home, desktop). */
/** Public seller directory (/sellers): filters live in the URL, so the key carries them. */
export function useSellerDirectory(query: sellers.SellerDirectoryQuery, enabled = true) {
  return useQuery({
    enabled,
    queryKey: ['sellers', 'directory', query],
    queryFn: () => sellers.directory(query),
    placeholderData: (previous) => previous,
  })
}

export function useVerifiedSellers(limit = 8) {
  return useQuery({
    queryKey: ['sellers', 'verified', limit],
    queryFn: () => sellers.verified({ limit }).then((r) => r.data),
  })
}

export function useSellerReviews(businessId: string | undefined) {
  return useQuery({
    queryKey: ['sellers', 'reviews', businessId],
    queryFn: () => sellers.reviews(businessId!).then((r) => r.data),
    enabled: Boolean(businessId),
  })
}

export function useBodyGroups() {
  return useQuery({
    queryKey: ['cars', 'bodyGroups'],
    queryFn: () => cars.bodyGroups().then((r) => r.data),
  })
}

export function useMarketplace(params:FeedParams) {
 return useQuery({
 queryKey:['marketplace',params],
 queryFn:()=>marketplace(params).then(r=>r.data),
 placeholderData:keepPreviousData
 })
}
