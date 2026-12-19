import { BadgeCheckIcon, CalendarDaysIcon, ClockIcon, LayersIcon, MapPinIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { SellerSummary } from '@/services/types'
import { Rating } from './rating'
import { TONE_DOT, TONE_TEXT } from './tones'
import { useOpeningText, type OpeningInfo } from './use-opening-text'
import { VerifiedBadge } from './verified-badge'

interface SellerCardProps {
  seller: SellerSummary
  /** published listings (cars + parts) */
  activeListings?: number
  /** from SellerProfile / lib/hours openingStatus; omitted for individual sellers */
  opening?: OpeningInfo
  /** card: full card with the scope text · compact: one block for dense columns */
  variant?: 'card' | 'compact'
  className?: string
}

/** Untitled avatar with the seller's monogram; verified sellers get the gold seal on the rim. */
export function SellerAvatar({
  seller,
  size = 'md',
  className,
}: {
  seller: Pick<SellerSummary, 'monogram' | 'verified'>
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}) {
  const box = {
    sm: 'size-10 text-sm',
    md: 'size-12 text-md',
    lg: 'size-14 text-lg',
    xl: 'size-20 text-display-xs md:size-24 md:text-display-sm',
  }[size]
  const seal = {
    sm: 'size-4',
    md: 'size-4.5',
    lg: 'size-5',
    xl: 'size-6 md:size-7',
  }[size]
  return (
    <span aria-hidden="true" className={cn('relative inline-flex shrink-0', className)}>
      <span
        className={cn(
          'flex items-center justify-center rounded-full bg-gray-100 font-semibold text-gray-700 ring-1 ring-black/8 ring-inset',
          box,
        )}
      >
        {seller.monogram}
      </span>
      {seller.verified ? (
        <BadgeCheckIcon
          strokeWidth={2}
          className={cn(
            'absolute -right-0.5 -bottom-0.5 rounded-full bg-white fill-gold-500 text-white',
            seal,
          )}
        />
      ) : null}
    </span>
  )
}

/**
 * SellerCard: monogram avatar, name, type, VerifiedBadge (with the exact scope written out on the
 * card), rating, joined date, active listings, opening hours / open now and a link to
 * /sellers/:slug.
 */
function SellerCard({
  seller,
  activeListings,
  opening,
  variant = 'card',
  className,
}: SellerCardProps) {
  const t = useT()
  const format = useFormat()
  const type = seller.businessType
    ? t(`enums.businessType.${seller.businessType}`)
    : t('listing.seller.privateSeller')
  const scope = seller.verified && seller.verification.scope ? seller.verification.scope : null
  const hours = useOpeningText(opening)
  const icon = 'size-4 shrink-0 text-gray-400'

  return (
    <section
      data-slot="seller-card"
      data-variant={variant}
      aria-label={seller.name}
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-card border border-line bg-surface shadow-xs',
        variant === 'card' ? 'p-5' : 'p-4',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <SellerAvatar seller={seller} size={variant === 'card' ? 'md' : 'sm'} />
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="truncate text-md font-semibold text-ink">{seller.name}</h3>
          <p className="truncate text-sm text-ink-3">{type}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <VerifiedBadge verification={seller.verification} variant="pill" />
        {seller.verification.status === 'pending' ? (
          <Badge variant="warning" size="sm" dot>
            {t('enums.verificationStatus.pending')}
          </Badge>
        ) : null}
        <Rating rating={seller.rating} />
      </div>

      {scope && variant === 'card' ? (
        <p className="rounded-lg bg-surface-2 px-3.5 py-3 text-sm text-ink-3 ring-1 ring-line ring-inset">
          {t(`verification.scope.${scope.kind}`, { date: format.date(scope.checkedAt) })}
        </p>
      ) : null}
      {seller.verification.status === 'pending' && variant === 'card' ? (
        <p className="rounded-lg bg-surface-2 px-3.5 py-3 text-sm text-ink-3 ring-1 ring-line ring-inset">
          {t('verification.pendingNote')}
        </p>
      ) : null}

      <ul className="flex flex-col gap-2 text-sm text-ink-2">
        {seller.district ? (
          <li className="flex items-center gap-2">
            <MapPinIcon aria-hidden="true" strokeWidth={1.75} className={icon} />
            {seller.district}
          </li>
        ) : null}
        <li className="flex items-center gap-2">
          <CalendarDaysIcon aria-hidden="true" strokeWidth={1.75} className={icon} />
          {t('common.joined', { date: format.monthYear(seller.joinedAt) })}
        </li>
        {activeListings !== undefined ? (
          <li className="flex items-center gap-2 tabular-nums">
            <LayersIcon aria-hidden="true" strokeWidth={1.75} className={icon} />
            {t('common.activeListings', { count: activeListings })}
          </li>
        ) : null}
        {hours ? (
          <li className={cn('flex items-center gap-2 font-medium', TONE_TEXT[hours.tone])}>
            <ClockIcon aria-hidden="true" strokeWidth={1.75} className={icon} />
            <span
              aria-hidden="true"
              className={cn('size-2 shrink-0 rounded-full', TONE_DOT[hours.tone])}
            />
            <span className="min-w-0">{hours.text}</span>
          </li>
        ) : null}
      </ul>

      <Button asChild variant="secondary" className="w-full">
        <Link
          to={`/sellers/${seller.slug}`}
          aria-label={t('listing.seller.viewNamed', { name: seller.name })}
        >
          {t('listing.seller.view')}
        </Link>
      </Button>
    </section>
  )
}

export { SellerCard, type SellerCardProps }
