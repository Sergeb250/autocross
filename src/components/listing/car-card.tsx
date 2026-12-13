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
   * grid: desktop catalogue card (ref 05: 4:3 photo, heart square, views pill, Featured tab,
   *   title + outline Show contacts pill, grey price panel)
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

/** Card frame shared by the variants: the title link stretches over the card. */
const CARD = cn(
  'group/card relative isolate flex min-w-0 overflow-hidden rounded-card border border-line bg-surface shadow-card',
  'transition-[box-shadow,border-color] duration-200 ease-out hover:shadow-float',
  'has-[[data-slot=card-link]:focus-visible]:outline-2 has-[[data-slot=card-link]:focus-visible]:outline-offset-2 has-[[data-slot=card-link]:focus-visible]:outline-gold',
)
const LINK = 'outline-none after:absolute after:inset-0 after:z-0 after:content-[""]'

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
  const contact = showContacts ? (
    <ContactActions
      listingType="car"
      listingId={car.id}
      listingRef={car.ref}
      contactTitle={carContactTitle(car)}
      channels={car.seller.publicChannels}
      variant={variant === 'mobile' ? 'reveal' : 'pill'}
    />
  ) : null

  if (variant === 'mobile') {
    return (
      <article
        data-slot="car-card"
        data-variant="mobile"
        className={cn(CARD, 'flex-col gap-3 p-4', className)}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col">
            <h3 className="truncate text-h3 text-ink">
              <Link to={href} data-slot="card-link" className={LINK}>
                {heading}
              </Link>
            </h3>
            <p className="truncate text-small text-muted">
              {t('listing.card.yearTrim', {
                year: car.year,
                trim: car.vehicle?.variant.trim ?? car.title,
              })}
            </p>
          </div>
          <ul className="flex shrink-0 flex-col items-end gap-0.5 text-small text-ink-2">
            <li className="flex items-center gap-1.5 tabular-nums">
              <GaugeIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-muted" />
              {format.km(car.mileageKm)}
            </li>
            <li className="flex items-center gap-1.5">
              <CogIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-muted" />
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
            className="aspect-[16/10] rounded-tile"
          />
          <div className="absolute top-3 left-3 flex flex-wrap gap-2">
            <ConditionBadge condition={car.condition} />
            {car.featured ? <FeaturedBadge /> : null}
          </div>
          <div className="absolute top-3 right-3 flex gap-2">
            <FavoriteButton listingType="car" listingId={car.id} />
            <ListingMenu listingType="car" listingId={car.id} title={heading} href={href} />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PriceTag price={car.price} negotiable={car.negotiable} size="md" />
          {contact ? (
            <div className="has-[[role=group]]:basis-full max-[359px]:basis-full">{contact}</div>
          ) : null}
        </div>
        <p className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-small text-muted">
          <VerifiedBadge verification={car.seller.verification} />
          {district ? (
            <span className="inline-flex items-center gap-1">
              <MapPinIcon aria-hidden="true" strokeWidth={1.75} className="size-4" />
              {district}
            </span>
          ) : null}
        </p>
      </article>
    )
  }

  const views = (
    <span className="absolute right-3 bottom-3 z-10 inline-flex h-7 items-center gap-1.5 rounded-full bg-surface px-2.5 text-small font-semibold text-ink tabular-nums shadow-card">
      <EyeIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-muted" />
      <span aria-hidden="true">{format.number(car.views)}</span>
      <span className="sr-only">{t('listing.card.viewsCount', { count: car.views })}</span>
    </span>
  )

  const meta = (
    <p className="flex flex-wrap items-center gap-x-2 text-small text-muted tabular-nums">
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
  )

  const sellerPanel = (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="flex min-w-0 items-center gap-1.5">
        {car.seller.verified ? (
          <VerifiedBadge verification={car.seller.verification} variant="icon" />
        ) : null}
        <span className="truncate text-small font-semibold text-ink-2">{car.seller.name}</span>
      </span>
      <Rating rating={car.seller.rating} />
    </div>
  )

  if (variant === 'list') {
    return (
      <article
        data-slot="car-card"
        data-variant="list"
        className={cn(
          CARD,
          'flex-col sm:flex-row',
          car.featured && 'border-[1.5px] border-gold',
          className,
        )}
      >
        <div className="relative w-full shrink-0 sm:w-[42%] sm:max-w-80">
          <ListingImage
            media={cover}
            alt={cover?.alt ?? heading}
            sizes="320px"
            priority={priority}
            resolveSrc={resolveSrc}
            fallback={fallback}
            className="aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-56"
          />
          {car.featured ? (
            <FeaturedBadge variant="tab" className="absolute top-0 left-0 z-10" />
          ) : null}
          {views}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex items-center gap-2">
                <ConditionBadge condition={car.condition} />
              </div>
              <h3 className="truncate text-h3 text-ink">
                <Link to={href} data-slot="card-link" className={LINK}>
                  {heading}{' '}
                  <span className="font-semibold text-ink-2">{car.vehicle?.variant.trim}</span>
                </Link>
              </h3>
            </div>
            <div className="flex shrink-0 gap-2">
              <FavoriteButton listingType="car" listingId={car.id} />
              <ListingMenu listingType="car" listingId={car.id} title={heading} href={href} />
            </div>
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-small text-ink-2 tabular-nums">
            <li className="flex items-center gap-1.5">
              <CalendarIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-muted" />
              {car.year}
            </li>
            <li className="flex items-center gap-1.5">
              <GaugeIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-muted" />
              {format.km(car.mileageKm)}
            </li>
            <li className="flex items-center gap-1.5">
              <FuelIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-muted" />
              {t(`enums.fuel.${car.fuel}`)}
            </li>
            <li className="flex items-center gap-1.5">
              <CogIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-muted" />
              {t(`enums.transmission.${car.transmission}`)}
            </li>
            {district ? (
              <li className="flex items-center gap-1.5">
                <MapPinIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-muted" />
                {district}
              </li>
            ) : null}
          </ul>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 rounded-tile bg-surface-2 px-4 py-3">
            {sellerPanel}
            <div className="flex shrink-0 items-center gap-4">
              <PriceTag price={car.price} negotiable={car.negotiable} size="lg" align="end" />
              {contact}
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
      className={cn(CARD, 'flex-col', car.featured && 'border-[1.5px] border-gold', className)}
    >
      <div className="relative">
        <ListingImage
          media={cover}
          alt={cover?.alt ?? heading}
          sizes="(min-width: 1280px) 300px, (min-width: 768px) 50vw, 100vw"
          priority={priority}
          resolveSrc={resolveSrc}
          fallback={fallback}
          className="aspect-[4/3]"
        />
        {car.featured ? (
          <FeaturedBadge variant="tab" className="absolute top-0 left-0 z-10" />
        ) : null}
        <div className="absolute top-3 right-3">
          <FavoriteButton listingType="car" listingId={car.id} />
        </div>
        {views}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="min-w-0 truncate text-h3 text-ink">
              <Link to={href} data-slot="card-link" className={LINK}>
                {heading}
              </Link>
            </h3>
            {contact}
          </div>
          {meta}
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 rounded-tile bg-surface-2 px-4 py-3">
          {sellerPanel}
          <PriceTag
            price={car.price}
            negotiable={car.negotiable}
            size="md"
            align="end"
            className="shrink-0"
          />
        </div>
      </div>
    </article>
  )
}

export { CarCard, type CarCardProps }
