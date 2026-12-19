import {
  CalendarCheckIcon,
  CheckIcon,
  ClockAlertIcon,
  PackageIcon,
  PackageXIcon,
  PlusIcon,
  TriangleAlertIcon,
  Undo2Icon,
  type LucideIcon,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { DataTable, FeaturedIcon, SearchField, TableCard, type DataColumn } from '@/components/data'
import { PortalPage } from '@/components/data/portal'
import { EmptyState } from '@/components/feedback/empty-state'
import { StatusChip } from '@/components/listing/status-chip'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { nowMs } from '@/lib/clock'
import { useFormat, useT } from '@/lib/i18n'
import { isLowStock, isStockStale } from '@/lib/stock'
import { cn } from '@/lib/utils'
import { apiErrorKey } from '@/services/api'
import { useMyListings, usePublicSettings, useUpdateStock } from '@/services/queries'
import type { SellerPartView } from '@/services/seller-types'
import { ListingCell } from '../components/listing-cell'
import { QuantityStepper } from '../components/quantity-stepper'
import { InStockSwitch } from '../components/stock-controls'
import {
  canEditListing,
  detailHref,
  listingName,
  listingSearchText,
  matchesQuery,
  MAX_QUANTITY,
} from '../listing-utils'
import { useBusinessScope } from '../use-business-scope'

const FILTERS = ['all', 'low', 'stale', 'out'] as const
type StockFilter = (typeof FILTERS)[number]

const DEFAULT_STALE_DAYS = 7

function isOut(part: SellerPartView) {
  return part.status === 'out_of_stock' || part.quantity <= 0
}

/** Untitled metric card that filters the table (pressed when its filter is on). */
function FilterTile({
  icon,
  label,
  hint,
  value,
  pressed,
  onClick,
}: {
  icon: LucideIcon
  label: string
  hint: string
  value: string
  pressed: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        'flex min-w-0 cursor-pointer flex-col gap-4 rounded-card border bg-surface p-5 text-left shadow-xs transition-[border-color,box-shadow] duration-100',
        pressed ? 'border-gold-500 ring-1 ring-gold-500' : 'border-line hover:border-line-strong',
      )}
    >
      <span className="flex items-center gap-3">
        <FeaturedIcon icon={icon} theme="modern" size="md" />
        <span className="min-w-0 text-sm font-medium text-ink-3">{label}</span>
      </span>
      <span className="flex flex-col gap-1">
        <span className="text-display-sm font-semibold text-ink tabular-nums">{value}</span>
        <span className="text-sm text-ink-3">{hint}</span>
      </span>
    </button>
  )
}

function InlineQuantity({ part }: { part: SellerPartView }) {
  const t = useT()
  const format = useFormat()
  const update = useUpdateStock()
  const [value, setValue] = useState<number | null>(part.quantity)
  const name = listingName(part, format.locale)
  const valid = value !== null && value >= 0 && value <= MAX_QUANTITY
  const dirty = value !== part.quantity

  const save = () => {
    if (!valid || value === null) return
    update.mutate(
      { partId: part.id, quantity: value },
      {
        onSuccess: () =>
          toast.success(t('dashboard.stock.saved', { name, count: format.number(value) })),
        onError: (error) => toast.error(t(apiErrorKey(error))),
      },
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <QuantityStepper
        size="sm"
        value={value}
        onChange={setValue}
        label={t('dashboard.stock.quantityAria', { name })}
        invalid={!valid}
        disabled={update.isPending}
      />
      {dirty ? (
        <span className="flex items-center gap-1">
          <Button
            size="icon-sm"
            aria-label={t('dashboard.stock.saveAria', { name })}
            loading={update.isPending}
            disabled={!valid}
            onClick={save}
          >
            <CheckIcon aria-hidden="true" strokeWidth={2} />
          </Button>
          <Button
            size="icon-sm"
            variant="tertiary"
            aria-label={t('dashboard.stock.undo', { name })}
            disabled={update.isPending}
            onClick={() => setValue(part.quantity)}
          >
            <Undo2Icon aria-hidden="true" strokeWidth={2} />
          </Button>
        </span>
      ) : null}
    </div>
  )
}

function LastConfirmed({ part, stale }: { part: SellerPartView; stale: boolean }) {
  const t = useT()
  const format = useFormat()
  return (
    <span className="flex flex-wrap items-center gap-2">
      <time
        dateTime={part.stockUpdatedAt}
        title={format.dateTime(part.stockUpdatedAt)}
        className="whitespace-nowrap"
      >
        {format.relative(part.stockUpdatedAt)}
      </time>
      {stale ? (
        <Badge variant="warning" size="sm" dot>
          {t('dashboard.stock.stale')}
        </Badge>
      ) : null}
    </span>
  )
}

function useMarkChecked() {
  const update = useUpdateStock()
  return {
    pending: update.isPending,
    /** Re-saves the current quantity: stamps the stock as confirmed now, status unchanged. */
    run: async (parts: readonly SellerPartView[]) => {
      let done = 0
      for (const part of parts) {
        await update.mutateAsync({
          partId: part.id,
          quantity: part.quantity,
          inStock: part.status !== 'out_of_stock',
        })
        done += 1
      }
      return done
    },
  }
}

function MarkCheckedButton({ part }: { part: SellerPartView }) {
  const t = useT()
  const format = useFormat()
  const mark = useMarkChecked()
  return (
    <Button
      variant="tertiary"
      size="icon-sm"
      title={t('dashboard.stock.markChecked')}
      aria-label={t('dashboard.stock.markCheckedAria', { name: listingName(part, format.locale) })}
      loading={mark.pending}
      onClick={() =>
        mark
          .run([part])
          .then((count) => toast.success(t('dashboard.stock.checkedToast', { count })))
          .catch((error: unknown) => toast.error(t(apiErrorKey(error))))
      }
    >
      <CalendarCheckIcon aria-hidden="true" strokeWidth={1.75} />
    </Button>
  )
}

function BulkChecked({ parts, onDone }: { parts: SellerPartView[]; onDone: () => void }) {
  const t = useT()
  const mark = useMarkChecked()
  return (
    <Button
      size="sm"
      variant="secondary"
      loading={mark.pending}
      onClick={() =>
        mark
          .run(parts)
          .then((count) => {
            toast.success(t('dashboard.stock.checkedToast', { count }))
            onDone()
          })
          .catch((error: unknown) => toast.error(t(apiErrorKey(error))))
      }
    >
      <CalendarCheckIcon aria-hidden="true" className="size-4" />
      {t('dashboard.stock.bulkChecked')}
    </Button>
  )
}

export default function StockPage() {
  const t = useT()
  const format = useFormat()
  const business = useBusinessScope()
  const [params, setParams] = useSearchParams()
  const query = useMyListings({ listingType: 'part', businessId: business?.id })
  const settings = usePublicSettings()
  const staleDays = settings.data?.staleStockDays ?? DEFAULT_STALE_DAYS
  const filterParam = params.get('filter')
  const filter: StockFilter = FILTERS.find((f) => f === filterParam) ?? 'all'
  const search = params.get('q') ?? ''

  const setParam = (key: string, value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )

  const tracked = useMemo(
    () => (query.data ?? []).filter((part) => canEditListing(part.status)),
    [query.data],
  )
  const now = nowMs()
  const staleIds = new Set(
    tracked
      .filter((part) => isStockStale(part.stockUpdatedAt, staleDays, now))
      .map((part) => part.id),
  )
  const counts = {
    all: tracked.length,
    low: tracked.filter((part) => isLowStock(part.quantity)).length,
    stale: staleIds.size,
    out: tracked.filter(isOut).length,
  }
  const rows = tracked.filter(
    (part) =>
      (filter === 'all' ||
        (filter === 'low' && isLowStock(part.quantity)) ||
        (filter === 'stale' && staleIds.has(part.id)) ||
        (filter === 'out' && isOut(part))) &&
      (!search.trim() || matchesQuery(listingSearchText(part), search)),
  )
  const addHref = `/sell/part${business ? `?business=${encodeURIComponent(business.id)}` : ''}`

  const columns: DataColumn<SellerPartView>[] = [
    {
      id: 'part',
      header: t('dashboard.stock.columns.part'),
      className: 'min-w-60',
      cell: (part) => (
        <ListingCell
          type="part"
          media={part.media[0]}
          title={listingName(part, format.locale)}
          reference={part.ref}
          href={detailHref('part', part.id)}
          meta={<span>{t('dashboard.inventory.sku', { sku: part.sku })}</span>}
        />
      ),
    },
    {
      id: 'quantity',
      header: t('dashboard.stock.columns.quantity'),
      cell: (part) => <InlineQuantity key={`${part.id}-${part.quantity}`} part={part} />,
    },
    {
      id: 'inStock',
      header: t('dashboard.stock.columns.inStock'),
      cell: (part) => <InStockSwitch part={part} />,
    },
    {
      id: 'confirmed',
      header: t('dashboard.stock.confirmed'),
      hideBelow: 'lg',
      cell: (part) => <LastConfirmed part={part} stale={staleIds.has(part.id)} />,
    },
    {
      id: 'status',
      header: t('dashboard.common.status'),
      hideBelow: 'xl',
      cell: (part) => <StatusChip status={part.status} />,
    },
  ]

  return (
    <PortalPage
      title="dashboard.meta.stock"
      description={t('dashboard.stock.description', { days: staleDays })}
    >
      {query.isSuccess && tracked.length === 0 ? (
        <EmptyState
          icon={PackageIcon}
          title={t('dashboard.stock.empty')}
          body={t('dashboard.stock.emptyBody')}
          actions={
            <Button asChild>
              <Link to={addHref}>
                <PlusIcon aria-hidden="true" />
                {t('dashboard.common.addPart')}
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          <section aria-label={t('dashboard.stock.filter.label')}>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <FilterTile
                icon={PackageIcon}
                label={t('dashboard.stock.tiles.tracked')}
                hint={t('dashboard.stock.filter.all')}
                value={format.number(counts.all)}
                pressed={filter === 'all'}
                onClick={() => setParam('filter', null)}
              />
              <FilterTile
                icon={TriangleAlertIcon}
                label={t('dashboard.stock.tiles.low')}
                hint={t('dashboard.stock.tiles.lowHint')}
                value={format.number(counts.low)}
                pressed={filter === 'low'}
                onClick={() => setParam('filter', filter === 'low' ? null : 'low')}
              />
              <FilterTile
                icon={ClockAlertIcon}
                label={t('dashboard.stock.tiles.stale')}
                hint={t('dashboard.stock.tiles.staleHint', { days: staleDays })}
                value={format.number(counts.stale)}
                pressed={filter === 'stale'}
                onClick={() => setParam('filter', filter === 'stale' ? null : 'stale')}
              />
              <FilterTile
                icon={PackageXIcon}
                label={t('dashboard.stock.tiles.out')}
                hint={t('dashboard.stock.tiles.outHint')}
                value={format.number(counts.out)}
                pressed={filter === 'out'}
                onClick={() => setParam('filter', filter === 'out' ? null : 'out')}
              />
            </div>
          </section>
          <TableCard
            title={t('dashboard.stock.title')}
            badge={
              query.data ? (
                <Badge variant="brand" size="sm" className="tabular-nums">
                  {format.number(rows.length)}
                </Badge>
              ) : null
            }
            description={t('dashboard.stock.tableDescription')}
            actions={
              <Button asChild variant="secondary">
                <Link to={addHref}>
                  <PlusIcon aria-hidden="true" />
                  {t('dashboard.common.addPart')}
                </Link>
              </Button>
            }
            toolbar={
              <SearchField
                label={t('dashboard.ui.search')}
                value={search}
                onChange={(value) => setParam('q', value || null)}
                className="md:max-w-sm"
              />
            }
          >
            <DataTable
              key={`${filter}-${search}`}
              rows={rows}
              columns={columns}
              getRowId={(part) => part.id}
              getRowLabel={(part) => listingName(part, format.locale)}
              pageSize={20}
              loading={query.isPending}
              error={query.isError}
              onRetry={() => void query.refetch()}
              filtered={filter !== 'all' || search.trim() !== ''}
              onClearFilters={() =>
                setParams(
                  (prev) => {
                    const next = new URLSearchParams(prev)
                    next.delete('filter')
                    next.delete('q')
                    return next
                  },
                  { replace: true },
                )
              }
              selectable
              bulkActions={(ids, clear) => (
                <BulkChecked parts={rows.filter((part) => ids.includes(part.id))} onDone={clear} />
              )}
              rowActions={(part) => <MarkCheckedButton part={part} />}
              mobile={(part) => (
                <div className="flex flex-col gap-3">
                  <div className="flex items-start gap-2">
                    <ListingCell
                      className="flex-1"
                      size="lg"
                      type="part"
                      media={part.media[0]}
                      title={listingName(part, format.locale)}
                      reference={part.ref}
                      href={detailHref('part', part.id)}
                    />
                    <MarkCheckedButton part={part} />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                    <InlineQuantity key={`${part.id}-${part.quantity}`} part={part} />
                    <InStockSwitch part={part} showLabel />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-ink-3">
                    <StatusChip status={part.status} />
                    <span>{t('dashboard.stock.confirmed')}:</span>
                    <LastConfirmed part={part} stale={staleIds.has(part.id)} />
                  </div>
                </div>
              )}
            />
          </TableCard>
        </>
      )}
    </PortalPage>
  )
}
