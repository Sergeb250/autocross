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
  /** sm 16px · md 18px · lg 24px · xl 30px */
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
  sm: { amount: 'text-md', unit: 'text-xs' },
  md: { amount: 'text-lg', unit: 'text-sm' },
  lg: { amount: 'text-display-xs', unit: 'text-sm' },
  xl: { amount: 'text-display-sm', unit: 'text-md' },
}

/**
 * PriceTag: a price in bold tabular figures with the currency as a smaller gray unit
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
        'flex min-w-0 flex-col gap-0.5',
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
        {unit ? (
          <span className={cn('font-semibold text-ink-3', styles.unit)}>{unit}</span>
        ) : null}
        <span>{amount}</span>
      </p>
      {original ? (
        <p className="flex items-center gap-1.5 text-sm whitespace-nowrap text-ink-3">
          <span className="sr-only">
            {t('listing.price.discountLabel', { pct: discountPct ?? 0, price: original })}
          </span>
          <s aria-hidden="true" className="tabular-nums">
            {original}
          </s>
          {discountPct ? (
            <span
              aria-hidden="true"
              className="inline-flex h-5 items-center rounded-full bg-gold-50 px-1.5 text-xs font-medium text-gold-700 ring-1 ring-gold-200 ring-inset"
            >
              {t('listing.price.discount', { pct: discountPct })}
            </span>
          ) : null}
        </p>
      ) : null}
      {negotiable ? (
        <p className="text-sm font-medium text-gold-ink">{t('common.negotiable')}</p>
      ) : null}
    </div>
  )
}

export { PriceTag, type PriceTagProps }
