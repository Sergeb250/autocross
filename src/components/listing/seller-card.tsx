import { CalendarDaysIcon, ChevronRightIcon, ClockIcon, LayersIcon, MapPinIcon } from 'lucide-react'
import { Link } from 'react-router'
import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { SellerSummary } from '@/services/types'
import type { Weekday } from '@/types'
import { Rating } from './rating'
import { TONE_DOT, TONE_TEXT } from './tones'
import { VerifiedBadge } from './verified-badge'

interface SellerCardProps {
  seller: SellerSummary
  /** published listings (cars + parts) */
  activeListings?: number
  /** from SellerProfile / lib/hours openingStatus; omitted for individual sellers */
  opening?: {
    openNow: boolean
    today: { open: string; close: string } | null
    nextOpen: { day: Weekday; open: string } | null
  }
  /** card: full card with the scope text · compact: one block for dense columns */
  variant?: 'card' | 'compact'
  className?: string
}

/**
 * SellerCard: monogram, name, type, VerifiedBadge (with the exact scope written out on the card),
 * rating, joined date, active listings, opening hours / open now and a link to /sellers/:slug.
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

  let hours: { text: string; tone: 'success' | 'muted' } | null = null
  if (opening) {
    if (opening.openNow && opening.today) {
      hours = {
        text: t('listing.seller.openUntil', { time: opening.today.close }),
        tone: 'success',
      }
    } else if (opening.nextOpen) {
      hours = {
        text: t('listing.seller.opensAt', {
          day: t(`enums.weekdayShort.${opening.nextOpen.day}`),
          time: opening.nextOpen.open,
        }),
        tone: 'muted',
      }
    } else {
      hours = { text: t('common.closedNow'), tone: 'muted' }
    }
  }

  return (
    <section
      data-slot="seller-card"
      data-variant={variant}
      aria-label={seller.name}
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-card border border-line bg-surface shadow-card',
        variant === 'card' ? 'p-5' : 'p-4',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={cn(
            'flex shrink-0 items-center justify-center rounded-full border border-gold bg-gold-soft font-extrabold text-gold-ink',
            variant === 'card' ? 'size-14 text-h3' : 'size-11 text-body',
          )}
        >
          {seller.monogram}
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="truncate text-h3 text-ink">{seller.name}</h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-small text-muted">{type}</span>
            <VerifiedBadge verification={seller.verification} />
          </div>
        </div>
      </div>

      {scope && variant === 'card' ? (
        <p className="rounded-tile bg-surface-2 px-4 py-3 text-small text-ink-2">
          {t(`verification.scope.${scope.kind}`, { date: format.date(scope.checkedAt) })}
        </p>
      ) : null}
      {seller.verification.status === 'pending' && variant === 'card' ? (
        <p className="rounded-tile bg-surface-2 px-4 py-3 text-small text-ink-2">
          {t('verification.pendingNote')}
        </p>
      ) : null}

      <ul className="flex flex-col gap-2 text-small text-ink-2">
        <li>
          <Rating rating={seller.rating} />
        </li>
        {seller.district ? (
          <li className="flex items-center gap-2">
            <MapPinIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-muted" />
            {seller.district}
          </li>
        ) : null}
        <li className="flex items-center gap-2">
          <CalendarDaysIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-muted" />
          {t('common.joined', { date: format.monthYear(seller.joinedAt) })}
        </li>
        {activeListings !== undefined ? (
          <li className="flex items-center gap-2 tabular-nums">
            <LayersIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-muted" />
            {t('common.activeListings', { count: activeListings })}
          </li>
        ) : null}
        {hours ? (
          <li className={cn('flex items-center gap-2 font-semibold', TONE_TEXT[hours.tone])}>
            <ClockIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-muted" />
            <span aria-hidden="true" className={cn('size-2 rounded-full', TONE_DOT[hours.tone])} />
            {hours.text}
          </li>
        ) : null}
      </ul>

      <Link
        to={`/sellers/${seller.slug}`}
        aria-label={t('listing.seller.viewNamed', { name: seller.name })}
        className={cn(
          'inline-flex h-11 items-center justify-center gap-1 self-start rounded-full border border-line px-5 text-body font-semibold text-ink',
          'transition-[background-color,border-color] duration-200 ease-out hover:border-gold active:bg-gold-soft',
        )}
      >
        {t('listing.seller.view')}
        <ChevronRightIcon aria-hidden="true" strokeWidth={1.75} className="size-4.5" />
      </Link>
    </section>
  )
}

export { SellerCard, type SellerCardProps }
