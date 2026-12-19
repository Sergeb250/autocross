import type { ListingType } from '@/types'

/** Steps of the sell wizards, in order (keys of sell.steps.*). Shared with the dashboard drafts. */
export const CAR_STEPS = ['vehicle', 'specs', 'price', 'history', 'photos', 'location', 'preview'] as const
export const PART_STEPS = ['identity', 'fitment', 'condition', 'stock', 'photos', 'pickup', 'preview'] as const

export type CarStep = (typeof CAR_STEPS)[number]
export type PartStep = (typeof PART_STEPS)[number]
export type SellStep = CarStep | PartStep

export function stepsOf(listingType: ListingType): readonly SellStep[] {
  return listingType === 'car' ? CAR_STEPS : PART_STEPS
}

/** "Toyota RAV4 2.5 GX 2019" or the part name a draft was saved with, or '' when untitled. */
export function draftTitle(values: Record<string, unknown>): string {
  const title = typeof values.title === 'string' ? values.title.trim() : ''
  const year = typeof values.year === 'number' ? values.year : null
  if (title) return year ? `${title} ${year}` : title
  return typeof values.nameEn === 'string' ? values.nameEn.trim() : ''
}
