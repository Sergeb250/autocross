import * as React from 'react'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { Media } from '@/types'
import { gallerySlides, galleryTabs } from './gallery-groups'
import { ImageWell } from './image-well'
import { ListingImage } from './listing-image'

interface GalleryProps {
  media: readonly Media[]
  /** listing title, for the region label and alt fallbacks */
  title: string
  /** what the ImageWell shows when there are no photos */
  fallback?: { make?: string; model?: string; label?: string }
  resolveSrc?: (url: string) => string | undefined
  /**
   * hero: edge to edge, no frame (phone detail page, over the glow)
   * framed: radius 22 frame with a hairline border (desktop detail, part detail)
   */
  variant?: 'hero' | 'framed'
  /** thumbnail strip under the photos from 1024px (default true) */
  thumbnails?: boolean
  /** the first photo is above the fold */
  priority?: boolean
  /** photo frame aspect ratio classes, default "aspect-[4/3]" */
  aspectClassName?: string
  className?: string
  /** called with the current photo index (0-based) */
  onIndexChange?: (index: number) => void
}

const noop = () => () => {}

/** Current snap of an Embla instance, through useSyncExternalStore (no effect copies state). */
function useSelectedIndex(api: CarouselApi): number {
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      if (!api) return noop()
      api.on('select', onChange).on('reInit', onChange)
      return () => {
        api.off('select', onChange).off('reInit', onChange)
      }
    },
    [api],
  )
  return React.useSyncExternalStore(
    api ? subscribe : noop,
    () => api?.selectedScrollSnap() ?? 0,
    () => 0,
  )
}

/**
 * Gallery (BRIEF §9): a swipeable Embla carousel of the listing photos with Exterior | Interior |
 * Engine tabs (only for kinds present, and only when there are at least two), a "3/12" counter,
 * previous / next buttons from 768px and a thumbnail strip from 1024px. Arrow keys move between
 * photos when the carousel has focus; tabs and thumbnails are buttons.
 */
function Gallery({
  media,
  title,
  fallback,
  resolveSrc,
  variant = 'framed',
  thumbnails = true,
  priority = false,
  aspectClassName = 'aspect-[4/3]',
  className,
  onIndexChange,
}: GalleryProps) {
  const t = useT()
  const slides = React.useMemo(() => gallerySlides(media), [media])
  const tabs = React.useMemo(() => galleryTabs(slides), [slides])
  const [api, setApi] = React.useState<CarouselApi>()
  const selected = useSelectedIndex(api)
  const total = slides.length
  const frame = cn(
    'relative overflow-hidden bg-surface-2',
    variant === 'framed' && 'rounded-card border border-line',
    aspectClassName,
  )

  React.useEffect(() => {
    onIndexChange?.(selected)
  }, [selected, onIndexChange])

  if (total === 0) {
    return (
      <div data-slot="gallery" className={cn('flex flex-col gap-3', className)}>
        <div className={frame}>
          <ImageWell {...fallback} label={fallback?.label ?? title} size="lg" decorative={false} />
        </div>
      </div>
    )
  }

  const activeGroup = slides[selected]?.group
  const showTabs = tabs.length >= 2

  return (
    <div data-slot="gallery" className={cn('flex min-w-0 flex-col gap-3', className)}>
      <Carousel
        setApi={setApi}
        opts={{ loop: false, align: 'start' }}
        aria-label={t('listing.gallery.label', { title })}
        className={cn('group/gallery', variant === 'framed' && 'rounded-card')}
        tabIndex={0}
      >
        <CarouselContent viewportClassName={frame} className="-ml-0 h-full">
          {slides.map((slide, index) => (
            <CarouselItem
              key={slide.media.id}
              className="h-full pl-0"
              aria-label={t('listing.gallery.counter', { index: index + 1, total })}
            >
              <ListingImage
                media={slide.media}
                alt={slide.media.alt || title}
                sizes="(min-width: 1280px) 720px, (min-width: 1024px) 58vw, 100vw"
                priority={priority && index === 0}
                resolveSrc={resolveSrc}
                fallback={fallback}
                wellSize="lg"
                className="size-full"
              />
            </CarouselItem>
          ))}
        </CarouselContent>
        {total > 1 ? (
          <>
            <CarouselPrevious className="hidden md:flex" />
            <CarouselNext className="hidden md:flex" />
          </>
        ) : null}
        <span
          aria-hidden="true"
          data-slot="gallery-counter"
          className="pointer-events-none absolute right-3 bottom-3 z-10 inline-flex h-7 items-center rounded-full bg-surface px-3 text-small font-bold text-ink tabular-nums shadow-card"
        >
          {t('common.photoCount', { index: selected + 1, total })}
        </span>
      </Carousel>

      {showTabs ? (
        <Tabs
          value={activeGroup && activeGroup !== 'other' ? activeGroup : ''}
          onValueChange={(group) => {
            const tab = tabs.find((item) => item.group === group)
            if (tab) api?.scrollTo(tab.first)
          }}
          className="items-center"
        >
          <TabsList aria-label={t('listing.gallery.sections')}>
            {tabs.map((tab) => (
              <TabsTrigger key={tab.group} value={tab.group} className="px-5">
                {t(`enums.mediaKind.${tab.group}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      ) : null}

      {thumbnails && total > 1 ? (
        <div
          role="group"
          aria-label={t('listing.gallery.thumbnails')}
          className="no-scrollbar hidden gap-2 overflow-x-auto p-0.5 lg:flex"
        >
          {slides.map((slide, index) => {
            const current = index === selected
            return (
              <button
                key={slide.media.id}
                type="button"
                aria-label={t('listing.gallery.thumb', { index: index + 1, total })}
                aria-current={current || undefined}
                onClick={() => api?.scrollTo(index)}
                className={cn(
                  'relative w-24 shrink-0 overflow-hidden rounded-btn border-2 transition-[border-color,opacity] duration-200 ease-out',
                  current
                    ? 'border-gold'
                    : 'border-transparent opacity-80 hover:border-gold-soft hover:opacity-100 active:border-gold',
                )}
              >
                <ListingImage
                  media={slide.media}
                  alt=""
                  sizes="96px"
                  resolveSrc={resolveSrc}
                  fallback={fallback}
                  wellSize="sm"
                  className="aspect-[4/3]"
                />
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

export { Gallery, type GalleryProps }
