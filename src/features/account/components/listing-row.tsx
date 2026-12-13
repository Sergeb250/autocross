import type * as React from 'react'
import { Link } from 'react-router'
import { carHeading, carHref, coverMedia, partHref, partName, PriceTag } from '@/components/listing'
import { ListingImage } from '@/components/media/listing-image'
import { useLocale } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { ListingView } from '@/services/types'

/** Title and link of a listing view (cars: "Toyota RAV4 2019", parts: localized name). */
function useListingLabel() {
  const locale = useLocale()
  return (item: ListingView) =>
    item.listingType === 'car'
      ? {
          title: `${carHeading(item.listing)} ${item.listing.year}`,
          href: carHref(item.listing),
        }
      : { title: partName(item.listing, locale), href: partHref(item.listing) }
}

/**
 * A compact listing row (thumbnail, title, a meta line, price or a trailing slot) for enquiry
 * history and recently viewed. The whole row is one link when the listing is still visible.
 */
export function ListingRow({
  item,
  fallbackTitle,
  meta,
  trailing,
  className,
}: {
  /** null when the listing is no longer visible */
  item: ListingView | null
  fallbackTitle: string
  meta?: React.ReactNode
  /** replaces the price on the right */
  trailing?: React.ReactNode
  className?: string
}) {
  const label = useListingLabel()
  const info = item ? label(item) : null
  const title = info?.title ?? fallbackTitle
  const cover = item ? coverMedia(item.listing.media) : null

  return (
    <div
      className={cn(
        'relative flex items-center gap-3.5 rounded-tile p-2 transition-colors duration-200 ease-out',
        info &&
          'hover:bg-surface-2 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-gold',
        className,
      )}
    >
      <ListingImage
        media={cover}
        alt=""
        sizes="96px"
        fit={item?.listingType === 'part' ? 'contain' : 'cover'}
        fallback={
          item?.listingType === 'car'
            ? { make: item.listing.vehicle?.make.name, model: item.listing.vehicle?.model.name }
            : { label: title }
        }
        wellSize="sm"
        className="aspect-[4/3] w-20 shrink-0 rounded-btn sm:w-24"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-body font-bold text-ink">
          {info ? (
            <Link
              to={info.href}
              className='outline-none after:absolute after:inset-0 after:content-[""]'
            >
              {title}
            </Link>
          ) : (
            title
          )}
        </p>
        {meta ? <div className="text-small text-muted">{meta}</div> : null}
      </div>
      {trailing ??
        (item ? (
          <PriceTag price={item.listing.price} compact size="sm" align="end" className="shrink-0" />
        ) : null)}
    </div>
  )
}
