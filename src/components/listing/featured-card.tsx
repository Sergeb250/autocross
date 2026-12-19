import { ArrowUpRightIcon } from 'lucide-react'
import { Link } from 'react-router'
import { GhostTitle } from '@/components/media/ghost-title'
import { ListingImage } from '@/components/media/listing-image'
import { Podium } from '@/components/media/podium'
import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { CarView } from '@/services/types'
import { FavoriteButton } from './favorite-button'
import { FeaturedBadge } from './featured-badge'
import { carHeading, carHref, coverMedia, ghostWord } from './listing-labels'

interface FeaturedCardProps {
  car: CarView
  /** first slide of a carousel / desktop hero */
  priority?: boolean
  resolveSrc?: (url: string) => string | undefined
  /** hero: taller stage for the desktop split hero */
  size?: 'card' | 'hero'
  className?: string
}

/**
 * FeaturedCard (ref 03, left phone): Featured badge with a gold dot, heart, the GhostTitle behind
 * the car, the framed photo on the Podium (D-006), title, "RWF 68,500,000 · 2.8L Diesel · 4×4"
 * and the black ↗ circle (D-021). A 16px Untitled card with the warm glow behind the car; the
 * whole card opens the listing.
 */
function FeaturedCard({
  car,
  priority = false,
  resolveSrc,
  size = 'card',
  className,
}: FeaturedCardProps) {
  const t = useT()
  const format = useFormat()
  const heading = carHeading(car)
  const cover = coverMedia(car.media)
  const ghost = ghostWord(car.vehicle?.model.name ?? car.title)
  const meta = [
    format.money(car.price),
    [car.engineCc ? format.litres(car.engineCc) : null, t(`enums.fuel.${car.fuel}`)]
      .filter(Boolean)
      .join(' '),
    t(`enums.drive.${car.drive}`),
  ].join(' · ')

  return (
    <article
      data-slot="featured-card"
      className={cn(
        'group/card relative isolate flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface bg-glow shadow-xs',
        'transition-shadow duration-150 ease-out hover:shadow-md',
        'has-[[data-slot=card-link]:focus-visible]:outline-2 has-[[data-slot=card-link]:focus-visible]:outline-offset-2 has-[[data-slot=card-link]:focus-visible]:outline-focus-ring',
        className,
      )}
    >
      <div className="relative z-10 flex items-start justify-between gap-3 p-4 pb-0">
        <FeaturedBadge year={car.year} className="bg-surface shadow-xs" />
        <FavoriteButton listingType="car" listingId={car.id} variant="circle" compact />
      </div>
      <div className={cn('relative px-5', size === 'hero' ? 'pt-6 md:px-10' : 'pt-3')}>
        <GhostTitle size={size === 'hero' ? 'hero' : 'card'} className="top-0">
          {ghost}
        </GhostTitle>
        <Podium contentClassName="px-[7%]">
          <ListingImage
            media={cover}
            alt={cover?.alt ?? heading}
            sizes={
              size === 'hero' ? '(min-width: 1024px) 560px, 90vw' : '(min-width: 768px) 420px, 86vw'
            }
            priority={priority}
            resolveSrc={resolveSrc}
            fallback={{ make: car.vehicle?.make.name, model: car.vehicle?.model.name }}
            className="aspect-[16/10] rounded-lg border-4 border-surface shadow-sm"
          />
        </Podium>
      </div>
      <div className="flex items-end justify-between gap-4 p-5 pt-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h3
            className={cn(
              'truncate font-semibold text-ink',
              size === 'hero' ? 'text-display-xs' : 'text-lg',
            )}
          >
            <Link
              to={carHref(car)}
              data-slot="card-link"
              className='outline-none after:absolute after:inset-0 after:z-0 after:content-[""]'
            >
              {heading}
            </Link>
          </h3>
          <p className="truncate text-sm text-ink-3 tabular-nums">{meta}</p>
        </div>
        <span
          aria-hidden="true"
          className={cn(
            'flex size-12 shrink-0 items-center justify-center rounded-full bg-solid text-white shadow-xs-skeuomorphic',
            'transition-[background-color,transform] duration-150 ease-out group-hover/card:bg-solid-hover motion-safe:group-hover/card:-translate-y-0.5',
          )}
        >
          <ArrowUpRightIcon strokeWidth={2} className="size-5" />
        </span>
      </div>
    </article>
  )
}

export { FeaturedCard, type FeaturedCardProps }
