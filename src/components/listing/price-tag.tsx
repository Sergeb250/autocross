import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { Money } from '@/types'

interface PriceTagProps {
  price: Money
  /** "RWF 32.5M" instead of "RWF 32,500,000" (dense rows only) */
  compact?: boolean
  /** shows "Negotiable" under the price */
  negotiable?: boolean
  /** parts with a discount: the price after discountPct; `price` is then shown struck through */
  discountedPrice?: Money
  discountPct?: number
  /** sm 15px · md 18px · lg 24px · xl 32px */
  size?: 'sm' | 'md' | 'lg' | 'xl'
  align?: 'start' | 'end'
  className?: string
}

const NBSP = String.fromCharCode(160)

/** "RWF 32,500,000" → ["RWF", "32,500,000"]; "$24,900" stays whole. */
function splitCurrency(text: string): [unit: string | null, amount: string] {
  const at = text.indexOf(NBSP)
  return at > 0 ? [text.slice(0, at), text.slice(at + 1)] : [null, text]
}

const SIZE: Record<NonNullable<PriceTagProps['size']>, { amount: string; unit: string }> = {
  sm: { amount: 'text-body', unit: 'text-badge' },
  md: { amount: 'text-h3', unit: 'text-small' },
  lg: { amount: 'text-h2', unit: 'text-small' },
  xl: { amount: 'text-h1', unit: 'text-body' },
}

/**
 * PriceTag: a price in bold tabular figures with the currency as a smaller muted unit
 * ("RWF 32,500,000", compact "RWF 32.5M", USD "$24,900"), an optional "Negotiable" line, and for
 * discounted parts the new price with the old one struck through and the discount.
 */
function PriceTag({
  price,
  compact = false,
  negotiable = false,
  discountedPrice,
  discountPct,
  size = 'md',
  align = 'start',
  className,
}: PriceTagProps) {
  const t = useT()
  const format = useFormat()
  const shown = discountedPrice ?? price
  const [unit, amount] = splitCurrency(format.money(shown, { compact }))
  const original = discountedPrice ? format.money(price, { compact }) : null
  const styles = SIZE[size]

  return (
    <div
      data-slot="price-tag"
      className={cn(
        'flex min-w-0 flex-col',
        align === 'end' ? 'items-end text-right' : 'items-start',
        className,
      )}
    >
      <p
        className={cn(
          'flex items-baseline gap-1 font-bold whitespace-nowrap text-ink tabular-nums',
          styles.amount,
        )}
      >
        {unit ? <span className={cn('font-semibold text-muted', styles.unit)}>{unit}</span> : null}
        <span>{amount}</span>
      </p>
      {original ? (
        <p className="flex items-center gap-1.5 text-small whitespace-nowrap text-muted">
          <span className="sr-only">
            {t('listing.price.discountLabel', { pct: discountPct ?? 0, price: original })}
          </span>
          <s aria-hidden="true" className="tabular-nums">
            {original}
          </s>
          {discountPct ? (
            <span
              aria-hidden="true"
              className="rounded-full bg-gold-soft px-1.5 text-badge font-bold text-gold-ink"
            >
              {t('listing.price.discount', { pct: discountPct })}
            </span>
          ) : null}
        </p>
      ) : null}
      {negotiable ? (
        <p className="text-small font-semibold text-gold-ink">{t('common.negotiable')}</p>
      ) : null}
    </div>
  )
}

export { PriceTag, type PriceTagProps }
