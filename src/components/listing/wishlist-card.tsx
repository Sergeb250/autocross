import { MapPinIcon } from 'lucide-react'
import { Link } from 'react-router'
import { ListingImage } from '@/components/media/listing-image'
import { useLocale } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { ListingView } from '@/services/types'
import { ConditionBadge } from './condition-badge'
import { FavoriteButton } from './favorite-button'
import { carHeading, carHref, coverMedia, partHref, partName } from './listing-labels'
import { PriceTag } from './price-tag'
import { Rating } from './rating'

interface WishlistCardProps {
  item: ListingView
  priority?: boolean
  resolveSrc?: (url: string) => string | undefined
  className?: string
}

/**
 * WishlistCard (ref 02, middle phone) for /favorites: NEW/USED badge, heart, photo, title, seller
 * rating, price and district. Works for cars and parts.
 */
function WishlistCard({ item, priority = false, resolveSrc, className }: WishlistCardProps) {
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

  return (
    <article
      data-slot="wishlist-card"
      className={cn(
        'group/card relative isolate flex min-w-0 flex-col gap-3 overflow-hidden rounded-card border border-line bg-surface p-4 shadow-card',
        'transition-shadow duration-200 ease-out hover:shadow-float',
        'has-[[data-slot=card-link]:focus-visible]:outline-2 has-[[data-slot=card-link]:focus-visible]:outline-offset-2 has-[[data-slot=card-link]:focus-visible]:outline-gold',
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <ConditionBadge condition={listing.condition} />
        <FavoriteButton listingType={item.listingType} listingId={listing.id} />
      </div>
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
        className="aspect-[16/9] rounded-tile"
      />
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="line-clamp-2 text-h3 text-ink">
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
        <p className="flex items-center gap-1 text-small text-muted">
          <MapPinIcon aria-hidden="true" strokeWidth={1.75} className="size-4" />
          {district}
        </p>
      ) : null}
    </article>
  )
}

export { WishlistCard, type WishlistCardProps }
