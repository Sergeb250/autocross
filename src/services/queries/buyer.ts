import { useQuery, useQueryClient } from '@tanstack/react-query'
import * as enquiries from '../enquiries'
import * as favorites from '../favorites'
import * as recentlyViewed from '../recently-viewed'
import * as reports from '../reports'
import * as savedSearches from '../saved-searches'
import { useServiceMutation, useSessionScope } from './core'
import type { ListingRef, ListingType } from '@/types'

/**
 * Buyer-side data: favorites (optimistic), saved searches, recently viewed, contact taps and
 * reports. Calls that need a login reject with ApiError('unauthorized'); the UI then opens the
 * login sheet (see components/auth/auth-gate).
 */

// ---- favorites -------------------------------------------------------------------------------

function refKey(ref: ListingRef): string {
  return `${ref.listingType}:${ref.listingId}`
}

/** Refs of the user's favorites ([] for visitors). */
export function useFavoriteIds() {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['me', 'favoriteIds', scope],
    queryFn: () => favorites.ids().then((r) => r.data),
  })
}

/** Set of "car:<id>" / "part:<id>" keys, for heart state in lists. */
export function useFavoriteSet(): Set<string> {
  const { data } = useFavoriteIds()
  return new Set((data ?? []).map(refKey))
}

export function useIsFavorite(ref: ListingRef): boolean {
  return useFavoriteSet().has(refKey(ref))
}

/** Hydrated favorites for /favorites. */
export function useFavorites() {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['me', 'favorites', scope],
    queryFn: () => favorites.list().then((r) => r.data),
    enabled: scope[1] !== null,
  })
}

/**
 * Adds or removes a favorite with an optimistic heart: the ids cache flips at once and is rolled
 * back if the call fails (e.g. a visitor → unauthorized, which opens the login sheet).
 */
export function useToggleFavorite() {
  const client = useQueryClient()
  const scope = useSessionScope()
  const key = ['me', 'favoriteIds', scope]
  return useServiceMutation<
    unknown,
    ListingRef & { favorite: boolean },
    { previous: ListingRef[] | undefined }
  >(
    ({ favorite, ...ref }) => (favorite ? favorites.add(ref) : favorites.remove(ref)),
    {
      onMutate: async ({ favorite, ...ref }) => {
        await client.cancelQueries({ queryKey: key })
        const previous = client.getQueryData<ListingRef[]>(key)
        const without = (previous ?? []).filter((r) => refKey(r) !== refKey(ref))
        client.setQueryData<ListingRef[]>(key, favorite ? [ref, ...without] : without)
        return { previous }
      },
      onError: (_error, _vars, context) => {
        client.setQueryData(key, context?.previous)
      },
    },
  )
}

// ---- saved searches --------------------------------------------------------------------------

export function useSavedSearches() {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['me', 'savedSearches', scope],
    queryFn: () => savedSearches.list().then((r) => r.data),
    enabled: scope[1] !== null,
  })
}

export function useCreateSavedSearch() {
  return useServiceMutation(
    (input: { category: ListingType; query: string; label?: string; alertEnabled?: boolean }) =>
      savedSearches.create(input).then((r) => r.data),
  )
}

export function useUpdateSavedSearch() {
  return useServiceMutation(
    ({ id, ...patch }: { id: string; alertEnabled?: boolean; label?: string }) =>
      savedSearches.update(id, patch).then((r) => r.data),
  )
}

export function useMarkSavedSearchViewed() {
  return useServiceMutation((id: string) => savedSearches.markViewed(id).then((r) => r.data))
}

export function useDeleteSavedSearch() {
  return useServiceMutation((id: string) => savedSearches.remove(id).then((r) => r.data))
}

// ---- recently viewed -------------------------------------------------------------------------

export function useRecentlyViewed(limit = 12) {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['me', 'recentlyViewed', scope, limit],
    queryFn: () => recentlyViewed.list({ limit }).then((r) => r.data),
  })
}

/** Records a detail-page view (counts a view, moves the listing to the top of recently viewed). */
export function useRecordView() {
  return useServiceMutation((ref: ListingRef) => recentlyViewed.record(ref).then((r) => r.data))
}

// ---- contact and reports ---------------------------------------------------------------------

/**
 * Records a Call / WhatsApp / Show contacts tap and returns the seller's public contact details.
 * Works for visitors.
 */
export function useContactSeller() {
  return useServiceMutation((input: enquiries.ContactInput) =>
    enquiries.contact(input).then((r) => r.data),
  )
}

/** Reports a listing (login required; one report per listing per user → conflict). */
export function useReportListing() {
  return useServiceMutation((input: reports.CreateReportInput) =>
    reports.create(input).then((r) => r.data),
  )
}

export function useHasReported(ref: ListingRef) {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['me', 'hasReported', ref.listingType, ref.listingId, scope],
    queryFn: () => reports.hasReported(ref).then((r) => r.data),
    enabled: scope[1] !== null,
  })
}
