import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react'
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon } from 'lucide-react'
import * as React from 'react'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/**
 * Carousel (Embla): swipe, drag or arrow keys, snapping to one slide (or group of slides) at a
 * time. Previous / next are 44px white circles with the card shadow and gold-ink chevrons,
 * overlaid inside the edges. CarouselDots shows one pill per snap point: 6px soft gold dots,
 * the current one a 20×6 gold-ink pill. Slide state comes from Embla's events through
 * useSyncExternalStore, so no effect ever copies it into React state.
 */

type CarouselApi = UseEmblaCarouselType[1]
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
type CarouselOptions = UseCarouselParameters[0]
type CarouselPlugin = UseCarouselParameters[1]

type CarouselProps = {
  opts?: CarouselOptions
  plugins?: CarouselPlugin
  orientation?: 'horizontal' | 'vertical'
  setApi?: (api: CarouselApi) => void
}

type CarouselContextProps = {
  carouselRef: UseEmblaCarouselType[0]
  api: CarouselApi
  orientation: 'horizontal' | 'vertical'
  scrollPrev: () => void
  scrollNext: () => void
  scrollTo: (index: number) => void
  canScrollPrev: boolean
  canScrollNext: boolean
  /** index of the current snap point */
  selectedIndex: number
  /** number of snap points (pages), which is what the dots show */
  snapCount: number
}

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)

  if (!context) {
    throw new Error('useCarousel must be used within a <Carousel />')
  }

  return context
}

const noop = () => {}

/** Reads one value from the Embla API and re-renders when Embla reports a change. */
function useEmblaValue<T>(
  subscribe: (onChange: () => void) => () => void,
  api: CarouselApi,
  read: (api: NonNullable<CarouselApi>) => T,
  fallback: T,
): T {
  return React.useSyncExternalStore(
    subscribe,
    () => (api ? read(api) : fallback),
    () => fallback,
  )
}

function Carousel({
  orientation = 'horizontal',
  opts,
  setApi,
  plugins,
  className,
  children,
  ...props
}: React.ComponentProps<'div'> & CarouselProps) {
  const t = useT()
  const [carouselRef, api] = useEmblaCarousel(
    {
      align: 'start',
      ...opts,
      axis: orientation === 'horizontal' ? 'x' : 'y',
    },
    plugins,
  )

  const subscribe = React.useCallback(
    (onChange: () => void) => {
      if (!api) return noop
      api.on('init', onChange).on('reInit', onChange).on('select', onChange)
      return () => {
        api.off('init', onChange).off('reInit', onChange).off('select', onChange)
      }
    },
    [api],
  )

  const canScrollPrev = useEmblaValue(subscribe, api, (a) => a.canScrollPrev(), false)
  const canScrollNext = useEmblaValue(subscribe, api, (a) => a.canScrollNext(), false)
  const selectedIndex = useEmblaValue(subscribe, api, (a) => a.selectedScrollSnap(), 0)
  const snapCount = useEmblaValue(subscribe, api, (a) => a.scrollSnapList().length, 0)

  React.useEffect(() => {
    if (api) setApi?.(api)
  }, [api, setApi])

  const scrollPrev = React.useCallback(() => api?.scrollPrev(), [api])
  const scrollNext = React.useCallback(() => api?.scrollNext(), [api])
  const scrollTo = React.useCallback((index: number) => api?.scrollTo(index), [api])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const previousKey = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp'
    const nextKey = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown'
    if (event.key === previousKey) {
      event.preventDefault()
      scrollPrev()
    } else if (event.key === nextKey) {
      event.preventDefault()
      scrollNext()
    }
  }

  const context = React.useMemo<CarouselContextProps>(
    () => ({
      carouselRef,
      api,
      orientation,
      scrollPrev,
      scrollNext,
      scrollTo,
      canScrollPrev,
      canScrollNext,
      selectedIndex,
      snapCount,
    }),
    [
      carouselRef,
      api,
      orientation,
      scrollPrev,
      scrollNext,
      scrollTo,
      canScrollPrev,
      canScrollNext,
      selectedIndex,
      snapCount,
    ],
  )

  return (
    <CarouselContext.Provider value={context}>
      <div
        onKeyDownCapture={handleKeyDown}
        className={cn('group/carousel relative', className)}
        role="region"
        aria-roledescription={t('a11y.carousel')}
        data-slot="carousel"
        data-orientation={orientation}
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

/** The clipping viewport and the slide track (16px gutters between slides). */
function CarouselContent({
  className,
  viewportClassName,
  ...props
}: React.ComponentProps<'div'> & { viewportClassName?: string }) {
  const { carouselRef, orientation } = useCarousel()

  return (
    <div
      ref={carouselRef}
      data-slot="carousel-content"
      className={cn(
        'overflow-hidden rounded-[inherit]',
        orientation === 'horizontal' ? 'touch-pan-y touch-pinch-zoom' : 'touch-pan-x touch-pinch-zoom',
        viewportClassName,
      )}
    >
      <div
        className={cn('flex', orientation === 'horizontal' ? '-ml-4' : '-mt-4 flex-col', className)}
        {...props}
      />
    </div>
  )
}

function CarouselItem({ className, ...props }: React.ComponentProps<'div'>) {
  const t = useT()
  const { orientation } = useCarousel()

  return (
    <div
      role="group"
      aria-roledescription={t('a11y.slide')}
      data-slot="carousel-item"
      className={cn(
        'min-w-0 shrink-0 grow-0 basis-full',
        orientation === 'horizontal' ? 'pl-4' : 'pt-4',
        className,
      )}
      {...props}
    />
  )
}

/** 44px white circle with the card shadow and a gold-ink chevron, inside the carousel edge. */
const carouselButtonClassName = cn(
  'absolute z-10 flex size-11 items-center justify-center rounded-full bg-surface text-gold-ink shadow-card',
  'transition-[color,background-color,opacity,box-shadow] duration-200 ease-out',
  'hover:bg-gold-soft active:bg-gold-press',
  'disabled:bg-surface disabled:text-muted disabled:opacity-60 disabled:shadow-none',
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
)

type CarouselButtonProps = React.ComponentProps<'button'> & {
  /** accessible name; defaults to the dictionary ("Previous photo" / "Next photo") */
  label?: string
}

function CarouselPrevious({ className, label, onClick, ...props }: CarouselButtonProps) {
  const t = useT()
  const { orientation, scrollPrev, canScrollPrev } = useCarousel()
  const Icon = orientation === 'horizontal' ? ChevronLeftIcon : ChevronUpIcon

  return (
    <button
      type="button"
      data-slot="carousel-previous"
      aria-label={label ?? t('a11y.previousImage')}
      className={cn(
        carouselButtonClassName,
        orientation === 'horizontal'
          ? 'top-1/2 left-3 -translate-y-1/2'
          : 'top-3 left-1/2 -translate-x-1/2',
        className,
      )}
      disabled={!canScrollPrev}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) scrollPrev()
      }}
      {...props}
    >
      <Icon strokeWidth={1.75} aria-hidden="true" />
    </button>
  )
}

function CarouselNext({ className, label, onClick, ...props }: CarouselButtonProps) {
  const t = useT()
  const { orientation, scrollNext, canScrollNext } = useCarousel()
  const Icon = orientation === 'horizontal' ? ChevronRightIcon : ChevronDownIcon

  return (
    <button
      type="button"
      data-slot="carousel-next"
      aria-label={label ?? t('a11y.nextImage')}
      className={cn(
        carouselButtonClassName,
        orientation === 'horizontal'
          ? 'top-1/2 right-3 -translate-y-1/2'
          : 'bottom-3 left-1/2 -translate-x-1/2',
        className,
      )}
      disabled={!canScrollNext}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) scrollNext()
      }}
      {...props}
    >
      <Icon strokeWidth={1.75} aria-hidden="true" />
    </button>
  )
}

/**
 * One pill per snap point: inactive 6px dots in champagne gold at 45% (full gold on hover), the
 * current one a 20×6 gold-ink pill. Each dot jumps to its slide; nothing renders for a single
 * page. Swipe, arrows and the arrow keys stay the main way to move.
 */
function CarouselDots({
  className,
  getLabel,
  ...props
}: React.ComponentProps<'div'> & {
  /** accessible name of each dot; defaults to "Go to slide {index}" */
  getLabel?: (index: number) => string
}) {
  const t = useT()
  const { orientation, scrollTo, selectedIndex, snapCount } = useCarousel()

  if (snapCount < 2) return null

  return (
    <div
      data-slot="carousel-dots"
      className={cn(
        'flex items-center justify-center',
        orientation === 'vertical' && 'flex-col',
        className,
      )}
      {...props}
    >
      {Array.from({ length: snapCount }, (_, index) => {
        const current = index === selectedIndex
        return (
          <button
            key={index}
            type="button"
            data-slot="carousel-dot"
            data-current={current || undefined}
            aria-label={getLabel ? getLabel(index) : t('a11y.goToSlide', { index: index + 1 })}
            aria-current={current || undefined}
            onClick={() => scrollTo(index)}
            className={cn(
              'group/dot flex items-center justify-center rounded-full',
              orientation === 'horizontal' ? 'h-6 px-0.75' : 'w-6 py-0.75',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'block rounded-full transition-[width,height,background-color] duration-250 ease-out',
                orientation === 'horizontal' ? 'h-1.5' : 'w-1.5',
                current
                  ? cn('bg-gold-ink', orientation === 'horizontal' ? 'w-5' : 'h-5')
                  : cn(
                      'bg-gold/45 group-hover/dot:bg-gold group-active/dot:bg-gold-ink',
                      orientation === 'horizontal' ? 'w-1.5' : 'h-1.5',
                    ),
              )}
            />
          </button>
        )
      })}
    </div>
  )
}

export {
  type CarouselApi,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  CarouselDots,
  useCarousel,
}
