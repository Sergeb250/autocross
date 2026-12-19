import type * as React from 'react'
import { Link } from 'react-router'
import { coverMedia, PriceTag } from '@/components/listing'
import { ListingImage } from '@/components/media/listing-image'
import { effectivePrice, useListingLabel } from '../lib/listing-label'
import { cn } from '@/lib/utils'
import { useMediaSrc } from '@/services/queries'
import type { ListingView } from '@/services/types'

/**
 * Listing thumbnail for rows and tables: seed photos and seller uploads (IndexedDB) alike, with
 * the ImageWell when there is no photo.
 */
export function ListingThumb({
  item,
  label,
  className,
}: {
  item: ListingView | null
  label: string
  className?: string
}) {
  const cover = item ? coverMedia(item.listing.media) : null
  const { src } = useMediaSrc(cover)
  return (
    <ListingImage
      media={cover}
      alt=""
      sizes="96px"
      resolveSrc={() => src}
      fit={item?.listingType === 'part' ? 'contain' : 'cover'}
      fallback={
        item?.listingType === 'car'
          ? { make: item.listing.vehicle?.make.name, model: item.listing.vehicle?.model.name }
          : { label }
      }
      wellSize="sm"
      className={cn('aspect-[4/3] w-20 shrink-0 rounded-md ring-1 ring-black/5', className)}
    />
  )
}

/**
 * A compact listing row (thumbnail, title, a meta line, then the price or a trailing slot) for
 * the account lists. The whole row is one link while the listing is still visible.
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

  return (
    <div
      className={cn(
        'relative flex min-w-0 items-center gap-3 px-4 py-3 transition-colors duration-100 ease-linear md:px-6',
        info &&
          'hover:bg-surface-2 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-focus-ring',
        className,
      )}
    >
      <ListingThumb item={item} label={title} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-sm font-semibold text-ink">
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
        {meta ? <div className="min-w-0 truncate text-sm text-ink-3">{meta}</div> : null}
      </div>
      {trailing ??
        (item ? (
          <PriceTag
            price={effectivePrice(item)}
            compact
            size="sm"
            align="end"
            className="shrink-0"
          />
        ) : null)}
    </div>
  )
}
