import { Link } from 'react-router'
import { ListingImage } from '@/components/media/listing-image'
import { partContactTitle } from '@/lib/contact'
import { useLocale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { PartView } from '@/services/types'
import { ContactActions } from './contact-actions'
import { FavoriteButton } from './favorite-button'
import { FitBadge } from './fit-badge'
import { coverMedia, partHref, partName } from './listing-labels'
import { ListingMenu } from './listing-menu'
import { OemNumber } from './oem-number'
import { PriceTag } from './price-tag'
import { StockLabel } from './stock-label'
import { VerifiedBadge } from './verified-badge'

interface PartCardProps {
  part: PartView
  /**
   * mobile: compact horizontal card (photo left) for phones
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
  'group/card relative isolate flex min-w-0 overflow-hidden rounded-card border border-line bg-surface shadow-card',
  'transition-[box-shadow,border-color] duration-200 ease-out hover:shadow-float',
  'has-[[data-slot=card-link]:focus-visible]:outline-2 has-[[data-slot=card-link]:focus-visible]:outline-offset-2 has-[[data-slot=card-link]:focus-visible]:outline-gold',
)
const LINK = 'outline-none after:absolute after:inset-0 after:z-0 after:content-[""]'

/**
 * PartCard: photo on surface-2, name, brand, OEM number with copy, condition and OEM/aftermarket
 * chips, FitBadge (only when a fitment record matched), StockLabel, price (with discount) and
 * Show contacts.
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

  const image = (frame: string, sizes: string) => (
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
  )

  const chips = (
    <div className="flex flex-wrap gap-1.5">
      <span className="inline-flex h-6 items-center rounded-full border border-line bg-surface px-2.5 text-badge tracking-badge text-ink-2 uppercase">
        {t(`enums.partCondition.${part.condition}`)}
      </span>
      <span
        className={cn(
          'inline-flex h-6 items-center rounded-full border px-2.5 text-badge tracking-badge uppercase',
          part.origin === 'oem'
            ? 'border-gold bg-gold-soft text-gold-ink'
            : 'border-line bg-surface-2 text-ink-2',
        )}
      >
        {t(`enums.partOrigin.${part.origin}`)}
      </span>
    </div>
  )

  const title = (
    <div className="flex min-w-0 flex-col gap-0.5">
      <p className="truncate text-small font-semibold text-muted">{part.brand}</p>
      <h3
        className={cn(
          'line-clamp-2 text-ink',
          variant === 'mobile' ? 'text-body font-bold' : 'text-h3',
        )}
      >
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
      size={variant === 'mobile' ? 'md' : 'lg'}
    />
  )

  const contact = showContacts ? (
    <ContactActions
      listingType="part"
      listingId={part.id}
      listingRef={part.ref}
      contactTitle={partContactTitle(part, locale)}
      channels={part.seller.publicChannels}
      variant={variant === 'grid' ? 'pill' : 'reveal'}
      className={variant === 'mobile' ? 'basis-full' : undefined}
    />
  ) : null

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
          <div className="relative w-28 shrink-0">
            {image('aspect-square rounded-tile', '112px')}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex items-start justify-between gap-2">
              {title}
              <FavoriteButton listingType="part" listingId={part.id} />
            </div>
            {oem}
            <StockLabel stock={part.stock} />
          </div>
        </div>
        {chips}
        {fit}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {price}
          {contact}
        </div>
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
        <div className="relative w-full shrink-0 sm:w-56">
          {image('aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-48', '224px')}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2.5 p-5">
          <div className="flex items-start justify-between gap-3">
            {title}
            <div className="flex shrink-0 gap-2">
              <FavoriteButton listingType="part" listingId={part.id} />
              <ListingMenu listingType="part" listingId={part.id} title={name} href={href} />
            </div>
          </div>
          {oem}
          <div className="flex flex-wrap items-center gap-2">
            {chips}
            {fit}
          </div>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-4 rounded-tile bg-surface-2 px-4 py-3">
            <div className="flex flex-col gap-1">
              <StockLabel stock={part.stock} />
              <span className="flex items-center gap-1.5 text-small text-ink-2">
                {part.seller.verified ? (
                  <VerifiedBadge verification={part.seller.verification} variant="icon" />
                ) : null}
                <span className="truncate">{part.seller.name}</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              {price}
              {contact}
            </div>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article data-slot="part-card" data-variant="grid" className={cn(CARD, 'flex-col', className)}>
      <div className="relative">
        {image('aspect-[4/3]', '(min-width: 1280px) 300px, (min-width: 768px) 50vw, 100vw')}
        <div className="absolute top-3 right-3">
          <FavoriteButton listingType="part" listingId={part.id} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        {title}
        {oem}
        {chips}
        {fit}
        <StockLabel stock={part.stock} />
        <div className="mt-auto flex items-center justify-between gap-3 rounded-tile bg-surface-2 px-4 py-3">
          {price}
          {contact}
        </div>
      </div>
    </article>
  )
}

export { PartCard, type PartCardProps }
