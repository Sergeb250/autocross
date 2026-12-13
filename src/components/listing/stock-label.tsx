import { useFormat, useT } from '@/lib/i18n'
import type { PartStock } from '@/services/types'
import { cn } from '@/lib/utils'
import { TONE_DOT, TONE_TEXT } from './tones'

interface StockLabelProps {
  stock: PartStock
  /** adds "Stock updated 3 days ago" */
  showUpdated?: boolean
  className?: string
}

/**
 * StockLabel: a coloured dot and label for PartStock: In stock, Only 2 left, Available to order,
 * Out of stock, or "Confirm availability with seller" when the stock data is stale (it wins).
 */
function StockLabel({ stock, showUpdated = false, className }: StockLabelProps) {
  const t = useT()
  const format = useFormat()
  return (
    <span
      data-slot="stock-label"
      data-state={stock.state}
      className={cn('inline-flex flex-col', className)}
    >
      <span
        className={cn(
          'inline-flex items-center gap-2 text-small font-semibold',
          TONE_TEXT[stock.tone],
        )}
      >
        <span
          aria-hidden="true"
          className={cn('size-2 shrink-0 rounded-full', TONE_DOT[stock.tone])}
        />
        {t(stock.labelKey, { count: stock.count })}
      </span>
      {showUpdated ? (
        <span className="pl-4 text-small text-muted">
          {t('stock.updated', { when: format.relative(stock.updatedAt) })}
        </span>
      ) : null}
    </span>
  )
}

export { StockLabel, type StockLabelProps }
