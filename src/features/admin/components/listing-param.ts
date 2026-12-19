import type { ListingRef } from '@/types'

/** "car:car-ax-1008" → { listingType: 'car', listingId: 'car-ax-1008' } (the ?listing= param). */
export function parseListingParam(value: string | null): ListingRef | null {
  if (!value) return null
  const index = value.indexOf(':')
  const type = value.slice(0, index)
  const id = value.slice(index + 1)
  if ((type !== 'car' && type !== 'part') || !id) return null
  return { listingType: type, listingId: id }
}

/** The ?listing= value of a listing reference. */
export function listingParam(ref: ListingRef): string {
  return `${ref.listingType}:${ref.listingId}`
}
