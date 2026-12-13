import type { Media, MediaKind } from '@/types'

/**
 * Gallery sections (BRIEF §9 /cars/:slug): Exterior | Interior | Engine, shown only for the kinds a
 * listing actually has. Odometer photos sit with the interior, cut-outs with the exterior; part
 * photos (part number, packaging) follow at the end without a tab. 360° spin frames are not shown
 * until a spin viewer exists (no UI for features without data).
 */
export const GALLERY_GROUPS = ['exterior', 'interior', 'engine'] as const
export type GalleryGroup = (typeof GALLERY_GROUPS)[number] | 'other'

const GROUP_OF: Record<MediaKind, GalleryGroup | null> = {
  exterior: 'exterior',
  cutout: 'exterior',
  interior: 'interior',
  odometer: 'interior',
  engine: 'engine',
  part_number: 'other',
  packaging: 'other',
  spin: null,
}

const ORDER: GalleryGroup[] = ['exterior', 'interior', 'engine', 'other']

export interface GallerySlide {
  media: Media
  group: GalleryGroup
}

/** Slides in section order (each section keeps the seller's sort order), spin frames left out. */
export function gallerySlides(media: readonly Media[]): GallerySlide[] {
  const slides: GallerySlide[] = []
  for (const item of [...media].sort((a, b) => a.sortOrder - b.sortOrder)) {
    const group = GROUP_OF[item.kind]
    if (group) slides.push({ media: item, group })
  }
  return slides.sort((a, b) => ORDER.indexOf(a.group) - ORDER.indexOf(b.group))
}

/** Index of the first slide of each tab section that has photos. */
export function galleryTabs(
  slides: readonly GallerySlide[],
): { group: (typeof GALLERY_GROUPS)[number]; first: number }[] {
  const tabs: { group: (typeof GALLERY_GROUPS)[number]; first: number }[] = []
  for (const group of GALLERY_GROUPS) {
    const first = slides.findIndex((slide) => slide.group === group)
    if (first >= 0) tabs.push({ group, first })
  }
  return tabs
}
