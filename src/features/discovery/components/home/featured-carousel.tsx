import { ResultsSkeleton } from '@/components/data'
import { FeaturedCard } from '@/components/listing'
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { CarView } from '@/services/types'

/**
 * FeaturedCard carousel (ref 03, left phone): one card at a time with a peek of the next one on
 * phones, pill dots under it. size "hero" is the desktop split-hero stage (one full card).
 */
export function FeaturedCarousel({
  cars,
  loading,
  size = 'card',
  className,
}: {
  cars: readonly CarView[]
  loading?: boolean
  size?: 'card' | 'hero'
  className?: string
}) {
  const t = useT()
  if (loading) return <ResultsSkeleton kind="featured" count={1} className={className} />
  if (cars.length === 0) return null

  return (
    <Carousel
      opts={{ align: 'start', loop: size === 'hero' && cars.length > 1 }}
      aria-label={t('discovery.home.featured.label')}
      className={className}
    >
      <CarouselContent
        viewportClassName={cn(
          size === 'hero' ? 'rounded-sheet py-2' : '-mx-4 px-4 py-2 md:mx-0 md:px-0',
        )}
      >
        {cars.map((car, index) => (
          <CarouselItem
            key={car.id}
            className={size === 'hero' ? 'basis-full' : 'basis-[88%] md:basis-1/2 xl:basis-1/3'}
          >
            <FeaturedCard car={car} priority={index === 0} size={size} className="h-full" />
          </CarouselItem>
        ))}
      </CarouselContent>
      {size === 'hero' ? (
        <>
          <CarouselPrevious className="top-[44%] left-3" />
          <CarouselNext className="top-[44%] right-3" />
        </>
      ) : null}
      <CarouselDots
        className="mt-3"
        getLabel={(index) =>
          t('discovery.home.featured.goTo', {
            title: cars[index] ? `${cars[index].vehicle.make.name} ${cars[index].vehicle.model.name}` : '',
          })
        }
      />
    </Carousel>
  )
}
