import { PencilIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { apiErrorKey } from '@/services/api'
import { useUpdateStock } from '@/services/queries'
import type { SellerPartView } from '@/services/seller-types'
import { canEditListing, listingName } from '../listing-utils'

/**
 * In-stock switch of a part: published ↔ out of stock. Other statuses (draft, in review, paused,
 * expired) keep their status, so the switch is disabled there.
 */
export function InStockSwitch({ part, showLabel = false }: { part: SellerPartView; showLabel?: boolean }) {
  const t = useT()
  const format = useFormat()
  const update = useUpdateStock()
  const name = listingName(part, format.locale)
  const switchable = part.status === 'published' || part.status === 'out_of_stock'
  const checked = update.isPending
    ? Boolean(update.variables?.inStock)
    : part.status !== 'out_of_stock'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 text-sm',
        switchable ? 'text-ink-2' : 'text-muted',
      )}
    >
      <Switch
        checked={checked}
        disabled={!switchable || update.isPending}
        aria-label={t('dashboard.stock.inStockAria', { name })}
        onCheckedChange={(inStock) =>
          update.mutate(
            { partId: part.id, inStock },
            {
              onSuccess: () =>
                toast.success(
                  t(inStock ? 'dashboard.stock.backInStock' : 'dashboard.inventory.toast.out_of_stock', {
                    name,
                  }),
                ),
              onError: (error) => toast.error(t(apiErrorKey(error))),
            },
          )
        }
      />
      {showLabel ? (
        <span aria-hidden="true">{t(checked ? 'stock.inStock' : 'stock.outOfStock')}</span>
      ) : null}
    </span>
  )
}

/**
 * Stock cell of the inventory: the quantity as a button ("Stock quantity · 12 · <part>") that
 * opens the stock dialog, and the in-stock switch. Sold, archived and rejected parts show the
 * quantity only.
 */
export function StockControls({
  part,
  onEdit,
  className,
}: {
  part: SellerPartView
  onEdit: (part: SellerPartView) => void
  className?: string
}) {
  const t = useT()
  const format = useFormat()
  const name = listingName(part, format.locale)
  if (!canEditListing(part.status)) {
    return (
      <span className={cn('text-sm text-ink-3 tabular-nums', className)}>
        {t('stock.quantity', { count: part.quantity })}
      </span>
    )
  }
  return (
    <div className={cn('flex flex-wrap items-center gap-3', className)}>
      <Button
        variant="secondary"
        size="sm"
        className="min-w-16 tabular-nums"
        aria-label={t('dashboard.inventory.stockButton', { count: format.number(part.quantity), name })}
        onClick={() => onEdit(part)}
      >
        {format.number(part.quantity)}
        <PencilIcon aria-hidden="true" className="size-4" />
      </Button>
      <InStockSwitch part={part} />
    </div>
  )
}
