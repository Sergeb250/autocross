import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { PartStock } from '@/services/types'
import { TONE_DOT, TONE_TEXT } from './tones'

interface StockLabelProps {
  stock: PartStock
  /** adds "Stock updated 3 days ago" */
  showUpdated?: boolean
  className?: string
}

/**
 * StockLabel: an Untitled status dot and label for PartStock: In stock, Only 2 left, Available to
 * order, Out of stock, or "Confirm availability with seller" when the stock data is stale (it
 * wins over the quantity). Long labels wrap.
 */
function StockLabel({ stock, showUpdated = false, className }: StockLabelProps) {
  const t = useT()
  const format = useFormat()
  return (
    <span
      data-slot="stock-label"
      data-state={stock.state}
      className={cn('inline-flex min-w-0 flex-col gap-0.5', className)}
    >
      <span
        className={cn('inline-flex min-w-0 items-start gap-2 text-sm font-medium', TONE_TEXT[stock.tone])}
      >
        <span
          aria-hidden="true"
          className={cn(
            'mt-1.5 size-2 shrink-0 rounded-full ring-2 ring-white',
            TONE_DOT[stock.tone],
          )}
        />
        <span className="min-w-0 [overflow-wrap:anywhere]">
          {t(stock.labelKey, { count: stock.count })}
        </span>
      </span>
      {showUpdated ? (
        <span className="pl-4 text-sm text-ink-3">
          {t('stock.updated', { when: format.relative(stock.updatedAt) })}
        </span>
      ) : null}
    </span>
  )
}

export { StockLabel, type StockLabelProps }
