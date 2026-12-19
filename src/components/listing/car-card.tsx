import { CalendarIcon, CogIcon, EyeIcon, FuelIcon, GaugeIcon, MapPinIcon } from 'lucide-react'
import { Link } from 'react-router'
import { ListingImage } from '@/components/media/listing-image'
import { carContactTitle } from '@/lib/contact'
import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { CarView } from '@/services/types'
import { ConditionBadge } from './condition-badge'
import { ContactActions } from './contact-actions'
import { FavoriteButton } from './favorite-button'
import { FeaturedBadge } from './featured-badge'
import { carHeading, carHref, coverMedia } from './listing-labels'
import { ListingMenu } from './listing-menu'
import { PriceTag } from './price-tag'
import { Rating } from './rating'
import { VerifiedBadge } from './verified-badge'

interface CarCardProps {
  car: CarView
  /**
   * mobile: BRIEF §9 /cars phone card (title + year/trim, specs top-right, photo, price, Show contacts)
   * grid: desktop catalogue card (ref 05 anatomy: 4:3 photo, heart square, views count, Featured
   *   badge, title, specs, price, seller row and Show contacts)
   * list: desktop horizontal card
   */
  variant?: 'mobile' | 'grid' | 'list'
  /** first card above the fold */
  priority?: boolean
  resolveSrc?: (url: string) => string | undefined
  /** hide contact actions (seller's own listing, previews) */
  showContacts?: boolean
  className?: string
}

/** Card frame shared by the variants (Untitled card: 12px, gray-200 border, xs shadow). */
const CARD = cn(
  'group/card relative isolate flex min-w-0 overflow-hidden rounded-card border border-line bg-surface shadow-xs',
  'transition-[box-shadow,border-color] duration-150 ease-out hover:shadow-md',
  'has-[[data-slot=card-link]:focus-visible]:outline-2 has-[[data-slot=card-link]:focus-visible]:outline-offset-2 has-[[data-slot=card-link]:focus-visible]:outline-focus-ring',
)
/** The title link stretches over the whole card. */
const LINK = 'outline-none after:absolute after:inset-0 after:z-0 after:content-[""]'
const ICON = 'size-4 shrink-0 text-gray-400'

/**
 * CarCard: the car listing card in three variants. Heart, ⋯ menu, verified seal and contact
 * actions sit above the stretched title link, so there are no nested interactive elements.
 */
function CarCard({
  car,
  variant = 'grid',
  priority = false,
  resolveSrc,
  showContacts = true,
  className,
}: CarCardProps) {
  const t = useT()
  const format = useFormat()
  const heading = carHeading(car)
  const href = carHref(car)
  const cover = coverMedia(car.media)
  const fallback = { make: car.vehicle?.make.name, model: car.vehicle?.model.name }
  const district = car.location.district
  const trim = car.vehicle?.variant.trim
  const contact = (layout: 'reveal' | 'pill', extra?: string) =>
    showContacts ? (
      <ContactActions
        listingType="car"
        listingId={car.id}
        listingRef={car.ref}
        contactTitle={carContactTitle(car)}
        channels={car.seller.publicChannels}
        variant={layout}
        className={extra}
      />
    ) : null

  const seller = (
    <span className="flex min-w-0 items-center gap-1.5">
      {car.seller.verified ? (
        <VerifiedBadge verification={car.seller.verification} variant="icon" />
      ) : null}
      <span className="truncate text-sm font-medium text-ink-2">{car.seller.name}</span>
    </span>
  )

  if (variant === 'mobile') {
    return (
      <article
        data-slot="car-card"
        data-variant="mobile"
        className={cn(CARD, 'flex-col gap-3 p-4', car.featured && 'border-gold-300', className)}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col">
            <h3 className="truncate text-md font-semibold text-ink">
              <Link to={href} data-slot="card-link" className={LINK}>
                {heading}
              </Link>
            </h3>
            <p className="truncate text-sm text-ink-3">
              {t('listing.card.yearTrim', { year: car.year, trim: trim ?? car.title })}
            </p>
          </div>
          <ul className="flex shrink-0 flex-col items-end gap-0.5 text-sm text-ink-2">
            <li className="flex items-center gap-1.5 tabular-nums">
              <GaugeIcon aria-hidden="true" strokeWidth={1.75} className={ICON} />
              {format.km(car.mileageKm)}
            </li>
            <li className="flex items-center gap-1.5">
              <CogIcon aria-hidden="true" strokeWidth={1.75} className={ICON} />
              {t(`enums.transmission.${car.transmission}`)}
            </li>
          </ul>
        </div>
        <div className="relative">
          <ListingImage
            media={cover}
            alt={cover?.alt ?? heading}
            sizes="(min-width: 768px) 50vw, 100vw"
            priority={priority}
            resolveSrc={resolveSrc}
            fallback={fallback}
            className="aspect-[16/10] rounded-lg"
          />
          <div className="absolute top-3 left-3 flex max-w-[calc(100%-6.5rem)] flex-wrap gap-1.5">
            {car.featured ? <FeaturedBadge variant="tab" /> : null}
            <ConditionBadge condition={car.condition} />
          </div>
          <div className="absolute top-3 right-3 flex gap-2">
            <FavoriteButton listingType="car" listingId={car.id} />
            <ListingMenu listingType="car" listingId={car.id} title={heading} href={href} />
          </div>
        </div>
        <PriceTag price={car.price} negotiable={car.negotiable} size="md" />
        {contact('reveal')}
        <p className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-3">
          {seller}
          {district ? (
            <span className="inline-flex items-center gap-1">
              <MapPinIcon aria-hidden="true" strokeWidth={1.75} className={ICON} />
              {district}
            </span>
          ) : null}
        </p>
      </article>
    )
  }

  const views = (
    <span className="absolute right-3 bottom-3 z-10 inline-flex h-6 items-center gap-1 rounded-md bg-surface/95 px-2 text-xs font-semibold text-ink-2 tabular-nums shadow-xs ring-1 ring-black/8 ring-inset">
      <EyeIcon aria-hidden="true" strokeWidth={2} className="size-3.5 text-gray-400" />
      <span aria-hidden="true">{format.number(car.views)}</span>
      <span className="sr-only">{t('listing.card.viewsCount', { count: car.views })}</span>
    </span>
  )

  const badges = (
    <div className="absolute top-3 left-3 z-10 flex max-w-[calc(100%-6.5rem)] flex-wrap gap-1.5">
      {car.featured ? <FeaturedBadge variant="tab" /> : null}
      <ConditionBadge condition={car.condition} />
    </div>
  )

  if (variant === 'list') {
    return (
      <article
        data-slot="car-card"
        data-variant="list"
        className={cn(CARD, 'flex-col sm:flex-row', car.featured && 'border-gold-300', className)}
      >
        <div className="relative w-full shrink-0 sm:w-[40%] sm:max-w-80">
          <ListingImage
            media={cover}
            alt={cover?.alt ?? heading}
            sizes="320px"
            priority={priority}
            resolveSrc={resolveSrc}
            fallback={fallback}
            className="aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-56"
          />
          {badges}
          {views}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-0.5">
              <h3 className="line-clamp-2 text-lg font-semibold text-ink">
                <Link to={href} data-slot="card-link" className={LINK}>
                  {heading}
                  {trim ? <span className="font-normal text-ink-3"> {trim}</span> : null}
                </Link>
              </h3>
              {district ? (
                <p className="flex items-center gap-1 text-sm text-ink-3">
                  <MapPinIcon aria-hidden="true" strokeWidth={1.75} className={ICON} />
                  {district}
                </p>
              ) : null}
            </div>
            <div className="flex shrink-0 gap-2">
              <FavoriteButton listingType="car" listingId={car.id} />
              <ListingMenu listingType="car" listingId={car.id} title={heading} href={href} />
            </div>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-2 tabular-nums">
            <li className="flex items-center gap-1.5">
              <CalendarIcon aria-hidden="true" strokeWidth={1.75} className={ICON} />
              {car.year}
            </li>
            <li className="flex items-center gap-1.5">
              <GaugeIcon aria-hidden="true" strokeWidth={1.75} className={ICON} />
              {format.km(car.mileageKm)}
            </li>
            <li className="flex items-center gap-1.5">
              <FuelIcon aria-hidden="true" strokeWidth={1.75} className={ICON} />
              {t(`enums.fuel.${car.fuel}`)}
            </li>
            <li className="flex items-center gap-1.5">
              <CogIcon aria-hidden="true" strokeWidth={1.75} className={ICON} />
              {t(`enums.transmission.${car.transmission}`)}
            </li>
          </ul>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-t border-line pt-4">
            <div className="flex min-w-0 flex-col gap-1">
              {seller}
              <Rating rating={car.seller.rating} />
            </div>
            <div className="flex min-w-0 flex-wrap items-center justify-end gap-x-4 gap-y-2">
              <PriceTag price={car.price} negotiable={car.negotiable} size="lg" align="end" />
              {contact('pill')}
            </div>
          </div>
        </div>
      </article>
    )
  }

  // grid
  return (
    <article
      data-slot="car-card"
      data-variant="grid"
      className={cn(CARD, 'flex-col', car.featured && 'border-gold-300', className)}
    >
      <div className="relative">
        <ListingImage
          media={cover}
          alt={cover?.alt ?? heading}
          sizes="(min-width: 1280px) 320px, (min-width: 768px) 50vw, 100vw"
          priority={priority}
          resolveSrc={resolveSrc}
          fallback={fallback}
          className="aspect-[4/3]"
        />
        {badges}
        <div className="absolute top-3 right-3 z-10 flex gap-2">
          <FavoriteButton listingType="car" listingId={car.id} />
          <ListingMenu listingType="car" listingId={car.id} title={heading} href={href} />
        </div>
        {views}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="truncate text-md font-semibold text-ink">
            <Link to={href} data-slot="card-link" className={LINK}>
              {heading}
            </Link>
          </h3>
          <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-ink-3 tabular-nums">
            <span>{car.year}</span>
            <span aria-hidden="true">·</span>
            <span>{format.km(car.mileageKm)}</span>
            <span aria-hidden="true">·</span>
            <span>{t(`enums.transmission.${car.transmission}`)}</span>
            {district ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{district}</span>
              </>
            ) : null}
          </p>
        </div>
        <PriceTag price={car.price} negotiable={car.negotiable} size="md" />
        <div className="mt-auto flex flex-col gap-3">
          <div className="flex min-w-0 items-center justify-between gap-3 border-t border-line pt-3">
            {seller}
            <Rating rating={car.seller.rating} compact className="shrink-0" />
          </div>
          {contact('pill', 'w-full')}
        </div>
      </div>
    </article>
  )
}

export { CarCard, type CarCardProps }
