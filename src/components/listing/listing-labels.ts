import type { CarView, PartView } from '@/services/types'
import type { Locale, Media } from '@/types'

/** "Toyota RAV4" (catalogue names are never translated). */
export function carHeading(car: Pick<CarView, 'vehicle' | 'title'>): string {
  return car.vehicle ? `${car.vehicle.make.name} ${car.vehicle.model.name}` : car.title
}

/** "/cars/<slug>" */
export function carHref(car: Pick<CarView, 'slug'>): string {
  return `/cars/${car.slug}`
}

/** "/parts/<slug>" */
export function partHref(part: Pick<PartView, 'slug'>): string {
  return `/parts/${part.slug}`
}

/** The part name in the interface language (falls back to English). */
export function partName(part: Pick<PartView, 'name'>, locale: Locale): string {
  return (locale === 'rw' && part.name.rw) || part.name.en
}

/** The cover photo: the first exterior photo in sort order, else the first photo. */
export function coverMedia(media: readonly Media[]): Media | undefined {
  const sorted = [...media].sort((a, b) => a.sortOrder - b.sortOrder)
  return sorted.find((m) => m.kind === 'exterior' || m.kind === 'cutout') ?? sorted[0]
}

/**
 * True for a part photo that comes from the shared photo library (a photo of the part category,
 * served from /images/), not from the seller. Seller uploads are "idb:" (IndexedDB) or blob URLs.
 * Cards and galleries label these "Representative photo" so a library photo never passes for a
 * photo of the actual item.
 */
export function isRepresentativePhoto(media: Pick<Media, 'url'> | null | undefined): boolean {
  if (!media) return false
  return !media.url.startsWith('idb:') && !media.url.startsWith('blob:')
}

/**
 * The word for the GhostTitle: short model names whole ("RAV4", "Santa Fe"), otherwise the last
 * word ("Land Cruiser Prado" → "Prado"), unless that is a number or too short.
 */
export function ghostWord(modelName: string): string {
  if (modelName.length <= 8) return modelName
  const words = modelName.split(/\s+/)
  const last = words[words.length - 1] ?? modelName
  if (/^\d+$/.test(last) || last.length < 4) return modelName
  return last
}
