import { PackageIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { toast } from 'sonner'
import { FeaturedIcon } from '@/components/data/featured-icon'
import { StatusChip } from '@/components/listing/status-chip'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useFormat, useT } from '@/lib/i18n'
import { apiErrorKey } from '@/services/api'
import { useUpdateStock } from '@/services/queries'
import type { SellerPartView } from '@/services/seller-types'
import { listingName, MAX_QUANTITY } from '../listing-utils'
import { QuantityStepper } from './quantity-stepper'

function StockForm({ part, onDone }: { part: SellerPartView; onDone: () => void }) {
  const t = useT()
  const format = useFormat()
  const id = useId()
  const update = useUpdateStock()
  const [value, setValue] = useState<number | null>(part.quantity)
  const [error, setError] = useState('')
  const name = listingName(part, format.locale)

  const submit = async () => {
    if (value === null || value < 0 || value > MAX_QUANTITY) {
      setError(t('dashboard.stockDialog.invalid'))
      return
    }
    setError('')
    try {
      await update.mutateAsync({ partId: part.id, quantity: value })
      toast.success(t('dashboard.stockDialog.saved', { name, count: format.number(value) }))
      onDone()
    } catch (err) {
      setError(t(apiErrorKey(err)))
    }
  }

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-qty`} className="text-sm font-medium text-ink-2">
          {t('dashboard.stockDialog.label')}
        </label>
        <QuantityStepper
          id={`${id}-qty`}
          label={t('dashboard.stockDialog.label')}
          value={value}
          onChange={(next) => {
            setValue(next)
            setError('')
          }}
          invalid={Boolean(error)}
          describedBy={`${id}-hint`}
        />
        <p id={`${id}-hint`} className="text-sm text-ink-3">
          {t('dashboard.stockDialog.zeroHint')}
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-3 rounded-lg bg-surface-2 px-4 py-3 text-sm">
        <div className="flex min-w-0 flex-col gap-1">
          <dt className="text-ink-3">{t('dashboard.common.status')}</dt>
          <dd>
            <StatusChip status={part.status} />
          </dd>
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <dt className="text-ink-3">{t('dashboard.stock.confirmed')}</dt>
          <dd className="font-medium text-ink-2">{format.relative(part.stockUpdatedAt)}</dd>
        </div>
      </dl>
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <DialogFooter>
        <Button type="button" variant="secondary" disabled={update.isPending} onClick={onDone}>
          {t('common.cancel')}
        </Button>
        <Button
          type="submit"
          loading={update.isPending}
          aria-label={t('dashboard.stockDialog.saveAria')}
        >
          {t('common.save')}
        </Button>
      </DialogFooter>
    </form>
  )
}

/**
 * "Stock quantity" dialog of the inventory and stock pages: a stepper for the units on hand.
 * Saving stamps the stock as confirmed now; 0 moves a published part to out of stock.
 */
export function StockQuantityDialog({
  part,
  open,
  onOpenChange,
}: {
  part: SellerPartView | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const t = useT()
  const format = useFormat()
  return (
    <Dialog open={open && part !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        {part ? (
          <>
            <DialogHeader>
              <FeaturedIcon icon={PackageIcon} theme="modern" size="lg" className="mb-3" />
              <DialogTitle>{t('dashboard.stock.quantity')}</DialogTitle>
              <DialogDescription className="[overflow-wrap:anywhere]">
                {listingName(part, format.locale)} · {part.ref}
              </DialogDescription>
            </DialogHeader>
            <StockForm key={part.id} part={part} onDone={() => onOpenChange(false)} />
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
