import {
  ArchiveIcon,
  BadgeCheckIcon,
  CarFrontIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  WrenchIcon,
  type LucideIcon,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import {
  ConfirmDialog,
  DataTable,
  FilterSelect,
  SearchField,
  TableCard,
  type DataColumn,
} from '@/components/data'
import { PortalPage } from '@/components/data/portal'
import { EmptyState } from '@/components/feedback/empty-state'
import { StatusChip } from '@/components/listing/status-chip'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useFormat, useT } from '@/lib/i18n'
import { useBulkChangeStatus, useMyListings } from '@/services/queries'
import type { SellerPartView } from '@/services/seller-types'
import { LISTING_STATUSES, type ListingStatus, type ListingType } from '@/types'
import { ListingActionsMenu } from '../components/listing-actions'
import { ListingCell } from '../components/listing-cell'
import { StockQuantityDialog } from '../components/stock-dialog'
import { StockControls } from '../components/stock-controls'
import {
  detailHref,
  editHref,
  isCarListing,
  listingName,
  listingSearchText,
  listingTypeOf,
  matchesQuery,
  type SellerListing,
} from '../listing-utils'
import { useBusinessScope } from '../use-business-scope'

const SORTS = ['updated', 'price_desc', 'price_asc', 'views', 'taps', 'title'] as const
type Sort = (typeof SORTS)[number]

type BulkAction = 'paused' | 'published' | 'sold' | 'archived'
const BULK: readonly { action: BulkAction; icon: LucideIcon }[] = [
  { action: 'paused', icon: PauseIcon },
  { action: 'published', icon: PlayIcon },
  { action: 'sold', icon: BadgeCheckIcon },
  { action: 'archived', icon: ArchiveIcon },
]

/** Comparable price across currencies is not needed here: sort within one currency first. */
function sortRows(rows: SellerListing[], sort: Sort, locale: 'en' | 'rw'): SellerListing[] {
  const out = rows.slice()
  switch (sort) {
    case 'price_desc':
      return out.sort(
        (a, b) =>
          a.price.currency.localeCompare(b.price.currency) ||
          b.price.amountMinor - a.price.amountMinor,
      )
    case 'price_asc':
      return out.sort(
        (a, b) =>
          a.price.currency.localeCompare(b.price.currency) ||
          a.price.amountMinor - b.price.amountMinor,
      )
    case 'views':
      return out.sort((a, b) => b.views - a.views)
    case 'taps':
      return out.sort((a, b) => b.contactTaps - a.contactTaps)
    case 'title':
      return out.sort((a, b) => listingName(a, locale).localeCompare(listingName(b, locale)))
    default:
      return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }
}

/** The moderator's note on a listing that needs changes (or was not approved). */
function ModerationNote({ item }: { item: SellerListing }) {
  const t = useT()
  if (!item.moderation) return null
  if (item.status === 'changes_requested') {
    return (
      <div className="mt-2 flex max-w-md flex-col gap-1 rounded-md bg-warning-50 px-3 py-2 text-sm ring-1 ring-warning-200 ring-inset">
        <p className="font-semibold text-warning-700">{t('dashboard.inventory.moderatorNote')}</p>
        <p className="text-warning-700 [overflow-wrap:anywhere]">{item.moderation.reason}</p>
        <Link
          to={editHref(listingTypeOf(item), item.id, item.draftId)}
          className="w-fit rounded-xs font-semibold text-gold-ink underline-offset-4 hover:underline"
        >
          {t('common.edit')}
        </Link>
      </div>
    )
  }
  if (item.status === 'rejected') {
    return (
      <div className="mt-2 flex max-w-md flex-col gap-1 rounded-md bg-danger-50 px-3 py-2 text-sm ring-1 ring-danger-200 ring-inset">
        <p className="font-semibold text-danger-700">{t('dashboard.inventory.rejectedNote')}</p>
        <p className="text-danger-700 [overflow-wrap:anywhere]">{item.moderation.reason}</p>
      </div>
    )
  }
  return null
}

function StatusCell({ item }: { item: SellerListing }) {
  const t = useT()
  const format = useFormat()
  const expiresSoon = item.renewable && item.status === 'published' && item.expiresAt
  return (
    <div className="flex flex-col items-start gap-1">
      <StatusChip status={item.status} />
      {item.featured ? (
        <Badge variant="brand" size="sm">
          {t('common.featured')}
        </Badge>
      ) : null}
      {expiresSoon && item.expiresAt ? (
        <span className="text-xs text-warning-700">
          {t('dashboard.inventory.expiresOn', { date: format.date(item.expiresAt) })}
        </span>
      ) : null}
    </div>
  )
}

function BulkBar({
  rows,
  type,
  onDone,
}: {
  rows: SellerListing[]
  type: ListingType
  onDone: () => void
}) {
  const t = useT()
  const bulk = useBulkChangeStatus()
  const [action, setAction] = useState<BulkAction | null>(null)
  const eligible = action ? rows.filter((row) => row.allowedStatuses.includes(action)) : []
  const skipped = rows.length - eligible.length

  return (
    <>
      {BULK.map(({ action: option, icon: Icon }) => {
        const count = rows.filter((row) => row.allowedStatuses.includes(option)).length
        return (
          <Button
            key={option}
            size="sm"
            variant={option === 'archived' ? 'destructive' : 'secondary'}
            disabled={count === 0}
            onClick={() => setAction(option)}
          >
            <Icon aria-hidden="true" className="size-4" />
            {t(`dashboard.inventory.bulk.${option}`)}
          </Button>
        )
      })}
      {action ? (
        <ConfirmDialog
          open
          onOpenChange={(open) => {
            if (!open) setAction(null)
          }}
          icon={BULK.find((b) => b.action === action)?.icon}
          tone={action === 'archived' ? 'error' : 'gray'}
          title={t(`dashboard.inventory.bulk.${action}Title`, { count: eligible.length })}
          description={
            <>
              {t(`dashboard.inventory.bulk.${action}Body`)}
              {skipped > 0 ? (
                <span className="mt-2 block">
                  {t('dashboard.inventory.bulk.skipped', { count: skipped })}
                </span>
              ) : null}
            </>
          }
          confirmLabel={t(`dashboard.inventory.bulk.${action}`)}
          confirmVariant={action === 'archived' ? 'destructive-solid' : 'primary'}
          onConfirm={async () => {
            const results = await bulk.mutateAsync({
              refs: eligible.map((row) => ({ listingType: type, listingId: row.id })),
              to: action,
            })
            const ok = results.filter((r) => r.ok).length
            const failed = results.length - ok
            if (ok > 0) toast.success(t('dashboard.inventory.bulk.done', { count: ok }))
            if (failed > 0) toast.error(t('dashboard.inventory.bulk.failed', { count: failed }))
            onDone()
          }}
        />
      ) : null}
    </>
  )
}

function InventoryTable({
  type,
  rows,
  total,
  loading,
  error,
  onRetry,
  filtered,
  onClearFilters,
  onEditStock,
  addHref,
}: {
  type: ListingType
  rows: SellerListing[]
  total: number
  loading: boolean
  error: boolean
  onRetry: () => void
  filtered: boolean
  onClearFilters: () => void
  onEditStock: (part: SellerPartView) => void
  addHref: string
}) {
  const t = useT()
  const format = useFormat()

  const columns: DataColumn<SellerListing>[] = [
    {
      id: 'listing',
      header: t('dashboard.common.listing'),
      className: 'min-w-64',
      cell: (row) => (
        <ListingCell
          type={type}
          media={row.media[0]}
          title={listingName(row, format.locale)}
          reference={row.ref}
          href={detailHref(type, row.id)}
          meta={
            isCarListing(row) ? (
              <span>{format.km(row.mileageKm)}</span>
            ) : (
              <span>{t('dashboard.inventory.sku', { sku: row.sku })}</span>
            )
          }
        >
          <ModerationNote item={row} />
        </ListingCell>
      ),
    },
    {
      id: 'price',
      header: t('terms.price'),
      numeric: true,
      cell: (row) => (
        <span className="font-semibold whitespace-nowrap text-ink">{format.money(row.price)}</span>
      ),
    },
    ...(type === 'part'
      ? [
          {
            id: 'stock',
            header: t('dashboard.inventory.columns.stock'),
            cell: (row: SellerListing) =>
              isCarListing(row) ? null : <StockControls part={row} onEdit={onEditStock} />,
          } satisfies DataColumn<SellerListing>,
        ]
      : []),
    {
      id: 'status',
      header: t('dashboard.common.status'),
      cell: (row) => <StatusCell item={row} />,
    },
    {
      id: 'views',
      header: t('dashboard.inventory.columns.views'),
      numeric: true,
      hideBelow: 'lg',
      cell: (row) => format.number(row.views),
    },
    {
      id: 'taps',
      header: t('dashboard.inventory.columns.taps'),
      numeric: true,
      hideBelow: 'lg',
      cell: (row) => format.number(row.contactTaps),
    },
    {
      id: 'updated',
      header: t('dashboard.inventory.columns.updated'),
      hideBelow: 'xl',
      cell: (row) => (
        <time dateTime={row.updatedAt} title={format.dateTime(row.updatedAt)} className="whitespace-nowrap">
          {format.relative(row.updatedAt)}
        </time>
      ),
    },
  ]

  if (!loading && !error && total === 0) {
    const Icon = type === 'car' ? CarFrontIcon : WrenchIcon
    return (
      <EmptyState
        variant="plain"
        icon={Icon}
        title={t(type === 'car' ? 'dashboard.inventory.empty.cars' : 'dashboard.inventory.empty.parts')}
        body={t(
          type === 'car' ? 'dashboard.inventory.empty.carsBody' : 'dashboard.inventory.empty.partsBody',
        )}
        actions={
          <Button asChild>
            <Link to={addHref}>
              <PlusIcon aria-hidden="true" />
              {t(type === 'car' ? 'dashboard.common.addCar' : 'dashboard.common.addPart')}
            </Link>
          </Button>
        }
      />
    )
  }

  return (
    <DataTable
      rows={rows}
      columns={columns}
      getRowId={(row) => row.id}
      getRowLabel={(row) => listingName(row, format.locale)}
      pageSize={20}
      loading={loading}
      error={error}
      onRetry={onRetry}
      filtered={filtered}
      onClearFilters={onClearFilters}
      selectable
      bulkActions={(ids, clear) => (
        <BulkBar rows={rows.filter((row) => ids.includes(row.id))} type={type} onDone={clear} />
      )}
      rowActions={(row) => <ListingActionsMenu item={row} onUpdateStock={onEditStock} />}
      caption={t(type === 'car' ? 'dashboard.inventory.carsTitle' : 'dashboard.inventory.partsTitle')}
      mobile={(row) => (
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex items-start gap-2">
            <ListingCell
              className="flex-1"
              size="lg"
              type={type}
              media={row.media[0]}
              title={listingName(row, format.locale)}
              reference={row.ref}
              href={detailHref(type, row.id)}
            />
            <ListingActionsMenu item={row} onUpdateStock={onEditStock} />
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="text-md font-semibold text-ink">{format.money(row.price)}</span>
            <StatusCell item={row} />
          </div>
          <ModerationNote item={row} />
          <p className="text-sm text-ink-3">
            {t('common.views', { count: row.views })} ·{' '}
            {t('dashboard.inventory.tapsCount', { count: row.contactTaps })} ·{' '}
            {t('time.updated', { when: format.relative(row.updatedAt) })}
          </p>
          {isCarListing(row) ? null : <StockControls part={row} onEdit={onEditStock} />}
        </div>
      )}
    />
  )
}

export default function InventoryPage() {
  const t = useT()
  const format = useFormat()
  const business = useBusinessScope()
  const [params, setParams] = useSearchParams()
  const [stockPart, setStockPart] = useState<SellerPartView | null>(null)
  const [stockOpen, setStockOpen] = useState(false)

  const cars = useMyListings({ listingType: 'car', businessId: business?.id })
  const parts = useMyListings({ listingType: 'part', businessId: business?.id })

  const partsFirst = business?.type === 'parts_shop' || business?.type === 'wholesaler'
  const typeParam = params.get('type')
  const tab: ListingType =
    typeParam === 'car' || typeParam === 'part' ? typeParam : partsFirst ? 'part' : 'car'
  const query = params.get('q') ?? ''
  const statusParam = params.get('status')
  const status = LISTING_STATUSES.find((s) => s === statusParam) ?? 'all'
  const sortParam = params.get('sort')
  const sort: Sort = SORTS.find((s) => s === sortParam) ?? 'updated'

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

  const source = (tab === 'car' ? cars.data : parts.data) as SellerListing[] | undefined
  const rows = useMemo(() => {
    const all = source ?? []
    const matching = all.filter(
      (row) =>
        (status === 'all' || row.status === status) &&
        (!query.trim() || matchesQuery(listingSearchText(row), query)),
    )
    return sortRows(matching, sort, format.locale)
  }, [source, status, query, sort, format.locale])

  const statusCounts = useMemo(() => {
    const counts = new Map<ListingStatus, number>()
    for (const row of source ?? []) counts.set(row.status, (counts.get(row.status) ?? 0) + 1)
    return counts
  }, [source])

  const filtered = status !== 'all' || query.trim() !== ''
  const clearFilters = () =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('q')
        next.delete('status')
        return next
      },
      { replace: true },
    )

  const search = business ? `?business=${encodeURIComponent(business.id)}` : ''
  const addHref = `/sell/${tab}${search}`
  const active = tab === 'car' ? cars : parts

  const openStock = (part: SellerPartView) => {
    setStockPart(part)
    setStockOpen(true)
  }

  const toolbar = (
    <>
      <SearchField
        label={t('dashboard.ui.search')}
        value={query}
        onChange={(value) => setParam('q', value || null)}
        className="md:max-w-sm"
      />
      <FilterSelect
        label={t('dashboard.common.status')}
        value={status}
        onChange={(value) => setParam('status', value === 'all' ? null : value)}
        options={[
          { value: 'all', label: t('dashboard.inventory.allStatuses') },
          ...LISTING_STATUSES.filter((s) => statusCounts.has(s) || s === status).map((s) => ({
            value: s,
            label: `${t(`enums.listingStatus.${s}`)} (${format.number(statusCounts.get(s) ?? 0)})`,
          })),
        ]}
      />
      <FilterSelect
        label={t('common.sortBy')}
        value={sort}
        onChange={(value) => setParam('sort', value === 'updated' ? null : value)}
        options={SORTS.map((value) => ({
          value,
          label: t(`dashboard.inventory.sort.${value}`),
        }))}
      />
      <span className="text-sm font-medium text-ink-3 tabular-nums md:ml-auto" aria-live="polite">
        {t('common.results', { count: rows.length })}
      </span>
    </>
  )

  return (
    <PortalPage
      title="dashboard.meta.inventory"
      description={t('dashboard.inventory.description')}
      actions={
        <Button asChild variant="secondary">
          <Link to="/dashboard/drafts">{t('dashboard.inventory.drafts')}</Link>
        </Button>
      }
    >
      <Tabs
        value={tab}
        onValueChange={(value) => setParam('type', value === (partsFirst ? 'part' : 'car') ? null : value)}
        className="gap-6"
      >
        <TabsList variant="underline" aria-label={t('dashboard.inventory.tabs')}>
          {(['car', 'part'] as const).map((value) => {
            const data = value === 'car' ? cars.data : parts.data
            return (
              <TabsTrigger key={value} value={value}>
                {t(value === 'car' ? 'nav.cars' : 'nav.parts')}
                {data ? (
                  <Badge variant={tab === value ? 'brand' : 'gray'} size="sm" className="tabular-nums">
                    {format.number(data.length)}
                  </Badge>
                ) : null}
              </TabsTrigger>
            )
          })}
        </TabsList>
        {(['car', 'part'] as const).map((value) => (
          <TabsContent key={value} value={value} className="min-w-0">
            <TableCard
              title={t(value === 'car' ? 'dashboard.inventory.carsTitle' : 'dashboard.inventory.partsTitle')}
              description={t(
                value === 'car'
                  ? 'dashboard.inventory.carsDescription'
                  : 'dashboard.inventory.partsDescription',
              )}
              actions={
                <Button asChild variant="secondary">
                  <Link to={addHref}>
                    <PlusIcon aria-hidden="true" />
                    {t(value === 'car' ? 'dashboard.common.addCar' : 'dashboard.common.addPart')}
                  </Link>
                </Button>
              }
              toolbar={toolbar}
            >
              <InventoryTable
                key={`${value}-${status}-${sort}-${query}`}
                type={value}
                rows={rows}
                total={source?.length ?? 0}
                loading={active.isPending}
                error={active.isError}
                onRetry={() => void active.refetch()}
                filtered={filtered}
                onClearFilters={clearFilters}
                onEditStock={openStock}
                addHref={addHref}
              />
            </TableCard>
          </TabsContent>
        ))}
      </Tabs>
      <StockQuantityDialog part={stockPart} open={stockOpen} onOpenChange={setStockOpen} />
    </PortalPage>
  )
}
