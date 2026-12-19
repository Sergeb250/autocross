import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { ListingImage } from '@/components/media/listing-image'
import { partContactTitle } from '@/lib/contact'
import { useLocale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { PartView } from '@/services/types'
import { ContactActions } from './contact-actions'
import { FavoriteButton } from './favorite-button'
import { FitBadge } from './fit-badge'
import { coverMedia, isRepresentativePhoto, partHref, partName } from './listing-labels'
import { ListingMenu } from './listing-menu'
import { OemNumber } from './oem-number'
import { PriceTag } from './price-tag'
import { StockLabel } from './stock-label'
import { VerifiedBadge } from './verified-badge'

interface PartCardProps {
  part: PartView
  /**
   * mobile: compact card with the photo on the left, for phones
   * grid: vertical desktop card
   * list: wide horizontal desktop card
   */
  variant?: 'mobile' | 'grid' | 'list'
  priority?: boolean
  resolveSrc?: (url: string) => string | undefined
  showContacts?: boolean
  className?: string
}

const CARD = cn(
  'group/card relative isolate flex min-w-0 overflow-hidden rounded-card border border-line bg-surface shadow-xs',
  'transition-[box-shadow,border-color] duration-150 ease-out hover:shadow-md',
  'has-[[data-slot=card-link]:focus-visible]:outline-2 has-[[data-slot=card-link]:focus-visible]:outline-offset-2 has-[[data-slot=card-link]:focus-visible]:outline-focus-ring',
)
const LINK = 'outline-none after:absolute after:inset-0 after:z-0 after:content-[""]'

/**
 * PartCard: photo on gray (labelled "Representative photo" when it is a library photo of the
 * category, not the seller's own), brand, name, OEM number with copy, condition and OEM /
 * aftermarket badges, FitBadge (only when a fitment record matched), StockLabel, price (with
 * discount), seller and Show contacts. A part without photos shows the ImageWell with its name.
 */
function PartCard({
  part,
  variant = 'grid',
  priority = false,
  resolveSrc,
  showContacts = true,
  className,
}: PartCardProps) {
  const t = useT()
  const locale = useLocale()
  const name = partName(part, locale)
  const href = partHref(part)
  const cover = coverMedia(part.media)
  const representative = isRepresentativePhoto(cover)

  const image = (frame: string, sizes: string, wrapper?: string) => (
    <div className={cn('relative', wrapper)}>
      <ListingImage
        media={cover}
        alt={cover?.alt ?? name}
        sizes={sizes}
        priority={priority}
        resolveSrc={resolveSrc}
        fit="contain"
        fallback={{ label: name }}
        wellSize="sm"
        className={cn('bg-surface-2', frame)}
        imgClassName="p-3 mix-blend-multiply"
      />
      {representative ? (
        <span
          className={cn(
            'pointer-events-none absolute bottom-2 left-2 z-10 max-w-[calc(100%-1rem)] rounded-sm bg-surface/95 px-1.5 py-0.5 text-xs font-medium text-ink-3 shadow-xs ring-1 ring-black/8 ring-inset',
            variant === 'mobile' && 'leading-tight',
          )}
        >
          {t('parts.photo.representative')}
        </span>
      ) : null}
    </div>
  )

  const badges = (
    <div className="flex flex-wrap gap-1.5">
      <Badge variant="gray" size="sm" shape="badge">
        {t(`enums.partCondition.${part.condition}`)}
      </Badge>
      <Badge variant={part.origin === 'oem' ? 'brand' : 'gray'} size="sm" shape="badge">
        {t(`enums.partOrigin.${part.origin}`)}
      </Badge>
    </div>
  )

  const title = (
    <div className="flex min-w-0 flex-col gap-0.5">
      <p className="truncate text-sm font-medium text-ink-3">{part.brand}</p>
      <h3 className="line-clamp-2 text-md font-semibold text-ink">
        <Link to={href} data-slot="card-link" className={LINK}>
          {name}
        </Link>
      </h3>
    </div>
  )

  const price = (
    <PriceTag
      price={part.price}
      discountedPrice={part.discountedPrice}
      discountPct={part.discountPct}
      size={variant === 'list' ? 'lg' : 'md'}
    />
  )

  const contact = (layout: 'reveal' | 'pill', extra?: string) =>
    showContacts ? (
      <ContactActions
        listingType="part"
        listingId={part.id}
        listingRef={part.ref}
        contactTitle={partContactTitle(part, locale)}
        channels={part.seller.publicChannels}
        variant={layout}
        className={extra}
      />
    ) : null

  const seller = (
    <span className="flex min-w-0 items-center gap-1.5">
      {part.seller.verified ? (
        <VerifiedBadge verification={part.seller.verification} variant="icon" />
      ) : null}
      <span className="truncate text-sm font-medium text-ink-2">{part.seller.name}</span>
    </span>
  )

  const oem = <OemNumber number={part.oemNumber} className="relative z-10" />
  const fit = <FitBadge fit={part.fit} universal={!part.fit && part.universalFit} />

  if (variant === 'mobile') {
    return (
      <article
        data-slot="part-card"
        data-variant="mobile"
        className={cn(CARD, 'flex-col gap-3 p-3', className)}
      >
        <div className="flex gap-3">
          <div className="w-28 shrink-0">{image('aspect-square rounded-lg', '112px')}</div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex items-start justify-between gap-2">
              {title}
              <FavoriteButton listingType="part" listingId={part.id} />
            </div>
            {oem}
            <StockLabel stock={part.stock} />
          </div>
        </div>
        {badges}
        {fit}
        <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
          {price}
          {seller}
        </div>
        {contact('reveal')}
      </article>
    )
  }

  if (variant === 'list') {
    return (
      <article
        data-slot="part-card"
        data-variant="list"
        className={cn(CARD, 'flex-col sm:flex-row', className)}
      >
        <div className="w-full shrink-0 sm:w-56">
          {image('aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-52', '224px', 'sm:h-full')}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3 p-5">
          <div className="flex items-start justify-between gap-3">
            {title}
            <div className="flex shrink-0 gap-2">
              <FavoriteButton listingType="part" listingId={part.id} />
              <ListingMenu listingType="part" listingId={part.id} title={name} href={href} />
            </div>
          </div>
          {oem}
          <div className="flex flex-wrap items-center gap-2">
            {badges}
            {fit}
          </div>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-t border-line pt-4">
            <div className="flex min-w-0 flex-col gap-1.5">
              <StockLabel stock={part.stock} />
              {seller}
            </div>
            <div className="flex min-w-0 flex-wrap items-center justify-end gap-x-4 gap-y-2">
              {price}
              {contact('pill')}
            </div>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article data-slot="part-card" data-variant="grid" className={cn(CARD, 'flex-col', className)}>
      <div className="relative">
        {image('aspect-[4/3]', '(min-width: 1280px) 320px, (min-width: 768px) 50vw, 100vw')}
        <div className="absolute top-3 right-3 z-10">
          <FavoriteButton listingType="part" listingId={part.id} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        {title}
        {oem}
        {badges}
        {fit}
        <StockLabel stock={part.stock} />
        <div className="mt-auto flex flex-col gap-3">
          {price}
          <div className="flex min-w-0 items-center border-t border-line pt-3">{seller}</div>
          {contact('pill', 'w-full')}
        </div>
      </div>
    </article>
  )
}

export { PartCard, type PartCardProps }
