import type { SellerCarView, SellerPartView } from '@/services/seller-types'
import type { ListingStatus, ListingType, Locale } from '@/types'

/** Helpers shared by the seller dashboard pages (no React here, see react-refresh). */

export type SellerListing = SellerCarView | SellerPartView

export function isCarListing(item: SellerListing): item is SellerCarView {
  return 'variantId' in item
}

export function listingTypeOf(item: SellerListing): ListingType {
  return isCarListing(item) ? 'car' : 'part'
}

/** "Toyota RAV4 2.5 GX 2019", or the part name in the interface language. */
export function listingName(item: SellerListing, locale: Locale): string {
  if (isCarListing(item)) return `${item.title} ${item.year}`
  return locale === 'rw' ? item.name.rw || item.name.en : item.name.en
}

export const detailHref = (type: ListingType, id: string) => `/dashboard/listings/${type}/${id}`

export const editHref = (type: ListingType, id: string, draftId?: string) =>
  `/sell/${type}/${id}/edit${draftId ? `?draft=${encodeURIComponent(draftId)}` : ''}`

export const publicHref = (type: ListingType, slug: string) =>
  `/${type === 'car' ? 'cars' : 'parts'}/${slug}`

/** Sold, archived and rejected listings cannot be edited (services/listings.ts). */
const NOT_EDITABLE: readonly ListingStatus[] = ['sold', 'archived', 'rejected']

export function canEditListing(status: ListingStatus): boolean {
  return !NOT_EDITABLE.includes(status)
}

/** Owner status changes offered in the row menu and the bulk bar, in menu order. */
export const STATUS_ACTIONS = ['paused', 'published', 'out_of_stock', 'sold', 'archived'] as const
export type StatusAction = (typeof STATUS_ACTIONS)[number]

export function statusActionsOf(item: SellerListing): StatusAction[] {
  return STATUS_ACTIONS.filter((action) => item.allowedStatuses.includes(action))
}

/** Lower-cased text the inventory search looks in. */
export function listingSearchText(item: SellerListing): string {
  const parts = isCarListing(item)
    ? [item.ref, item.title, String(item.year), item.vehicle.make.name, item.vehicle.model.name]
    : [item.ref, item.name.en, item.name.rw ?? '', item.brand, item.oemNumber, item.sku]
  return parts.join(' ').toLowerCase()
}

/** Matches every word of the query (so "rav4 2019" finds "Toyota RAV4 2.5 GX 2019"). */
export function matchesQuery(text: string, query: string): boolean {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return words.every((word) => text.includes(word))
}

/** Upper bound of a stock quantity (services/schemas.ts stockUpdateSchema). */
export const MAX_QUANTITY = 1_000_000

export function sumLast<T>(points: readonly T[], days: number, value: (point: T) => number) {
  return points.slice(-days).reduce((total, point) => total + value(point), 0)
}
