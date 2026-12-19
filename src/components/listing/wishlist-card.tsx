import { MapPinIcon } from 'lucide-react'
import { Link } from 'react-router'
import { ListingImage } from '@/components/media/listing-image'
import { useLocale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { ListingView } from '@/services/types'
import { ConditionBadge } from './condition-badge'
import { FavoriteButton } from './favorite-button'
import {
  carHeading,
  carHref,
  coverMedia,
  isRepresentativePhoto,
  partHref,
  partName,
} from './listing-labels'
import { PriceTag } from './price-tag'
import { Rating } from './rating'

interface WishlistCardProps {
  item: ListingView
  priority?: boolean
  resolveSrc?: (url: string) => string | undefined
  className?: string
}

/**
 * WishlistCard (ref 02, middle phone) for favorites: New / Used badge, heart, photo, title, seller
 * rating, price and district, in the Untitled card look. Works for cars and parts; part library
 * photos are labelled "Representative photo".
 */
function WishlistCard({ item, priority = false, resolveSrc, className }: WishlistCardProps) {
  const t = useT()
  const locale = useLocale()
  const isCar = item.listingType === 'car'
  const listing = item.listing
  const title = isCar
    ? `${carHeading(item.listing)} ${item.listing.year}`
    : partName(item.listing, locale)
  const href = isCar ? carHref(item.listing) : partHref(item.listing)
  const cover = coverMedia(listing.media)
  const district = listing.location.district
  const discounted = isCar ? undefined : item.listing.discountedPrice
  const representative = !isCar && isRepresentativePhoto(cover)

  return (
    <article
      data-slot="wishlist-card"
      className={cn(
        'group/card relative isolate flex min-w-0 flex-col gap-3 overflow-hidden rounded-card border border-line bg-surface p-4 shadow-xs',
        'transition-shadow duration-150 ease-out hover:shadow-md',
        'has-[[data-slot=card-link]:focus-visible]:outline-2 has-[[data-slot=card-link]:focus-visible]:outline-offset-2 has-[[data-slot=card-link]:focus-visible]:outline-focus-ring',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <ConditionBadge condition={listing.condition} />
        <FavoriteButton listingType={item.listingType} listingId={listing.id} />
      </div>
      <div className="relative">
        <ListingImage
          media={cover}
          alt={cover?.alt ?? title}
          sizes="(min-width: 768px) 360px, 90vw"
          priority={priority}
          resolveSrc={resolveSrc}
          fit={isCar ? 'cover' : 'contain'}
          fallback={
            isCar
              ? { make: item.listing.vehicle?.make.name, model: item.listing.vehicle?.model.name }
              : { label: title }
          }
          className="aspect-[16/9] rounded-lg"
          imgClassName={isCar ? undefined : 'p-3 mix-blend-multiply'}
        />
        {representative ? (
          <span className="pointer-events-none absolute bottom-2 left-2 rounded-sm bg-surface/95 px-1.5 py-0.5 text-xs font-medium text-ink-3 shadow-xs ring-1 ring-black/8 ring-inset">
            {t('parts.photo.representative')}
          </span>
        ) : null}
      </div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="line-clamp-2 text-md font-semibold text-ink">
            <Link
              to={href}
              data-slot="card-link"
              className='outline-none after:absolute after:inset-0 after:z-0 after:content-[""]'
            >
              {title}
            </Link>
          </h3>
          <Rating rating={listing.seller.rating} />
        </div>
        <PriceTag
          price={listing.price}
          discountedPrice={discounted}
          discountPct={isCar ? undefined : item.listing.discountPct}
          size="md"
          align="end"
          className="shrink-0"
        />
      </div>
      {district ? (
        <p className="flex items-center gap-1 text-sm text-ink-3">
          <MapPinIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-gray-400" />
          {district}
        </p>
      ) : null}
    </article>
  )
}

export { WishlistCard, type WishlistCardProps }
