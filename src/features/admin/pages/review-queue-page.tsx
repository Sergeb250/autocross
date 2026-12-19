import { ClipboardCheckIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  DataTable,
  FilterSelect,
  SearchField,
  TableCard,
  type DataColumn,
} from '@/components/data'
import { PortalPage } from '@/components/data/portal'
import { EmptyState } from '@/components/feedback/empty-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useFormat, useT } from '@/lib/i18n'
import type { ReviewQueueItem } from '@/services/admin/types'
import { useReviewQueue } from '@/services/queries'
import type { ListingRef } from '@/types'
import { listingParam, parseListingParam } from '../components/listing-param'
import { ReviewSheet } from '../components/review-sheet'
import { CountBadge, ListingCell } from '../components/ui'

type TypeFilter = 'all' | 'car' | 'part'
type FlagFilter = 'all' | 'resubmitted' | 'newSeller' | 'plateCheck' | 'own'

function matchesFlag(row: ReviewQueueItem, flag: FlagFilter): boolean {
  switch (flag) {
    case 'resubmitted':
      return row.resubmission
    case 'newSeller':
      return row.sellerHistory.isNewSeller
    case 'plateCheck':
      return row.plateRecheck
    case 'own':
      return row.ownListing
    default:
      return true
  }
}

function Flags({ row }: { row: ReviewQueueItem }) {
  const t = useT()
  const flags = [
    row.plateRecheck ? (
      <Badge key="plate" variant="warning" size="sm">
        {t('admin.review.flags.plateCheck')}
      </Badge>
    ) : row.resubmission ? (
      <Badge key="resubmitted" variant="gray" size="sm">
        {t('admin.review.flags.resubmitted')}
      </Badge>
    ) : null,
    row.sellerHistory.isNewSeller ? (
      <Badge key="new" variant="brand" size="sm">
        {t('admin.review.flags.newSeller')}
      </Badge>
    ) : null,
    row.ownListing ? (
      <Badge key="own" variant="modern" size="sm">
        {t('admin.review.flags.own')}
      </Badge>
    ) : null,
  ].filter(Boolean)
  if (flags.length === 0) return <span className="text-sm text-ink-3">—</span>
  return <div className="flex flex-wrap gap-1.5">{flags}</div>
}

export default function ReviewQueuePage() {
  const t = useT()
  const f = useFormat()
  const query = useReviewQueue()
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [type, setType] = useState<TypeFilter>('all')
  const [flag, setFlag] = useState<FlagFilter>('all')
  const open = parseListingParam(params.get('listing'))

  const setOpen = (ref: ListingRef | null) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (ref) next.set('listing', listingParam(ref))
        else next.delete('listing')
        return next
      },
      { replace: true },
    )

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (query.data ?? []).filter(
      (row) =>
        (type === 'all' || row.listingType === type) &&
        matchesFlag(row, flag) &&
        (!q ||
          [row.ref, row.title, row.seller.name, row.submittedBy.name].some((field) =>
            field.toLowerCase().includes(q),
          )),
    )
  }, [query.data, search, type, flag])

  const filtered = Boolean(search.trim()) || type !== 'all' || flag !== 'all'
  const clear = () => {
    setSearch('')
    setType('all')
    setFlag('all')
  }

  const sellerKind = (row: ReviewQueueItem) =>
    row.seller.kind === 'business' && row.seller.businessType
      ? t(`enums.businessType.${row.seller.businessType}`)
      : t('admin.common.individualSeller')

  const columns: DataColumn<ReviewQueueItem>[] = [
    {
      id: 'listing',
      header: t('admin.review.columns.listing'),
      cell: (row) => (
        <ListingCell
          listing={row}
          sub={<span>{t(row.listingType === 'car' ? 'nav.cars' : 'nav.parts')}</span>}
        />
      ),
      className: 'min-w-64',
    },
    {
      id: 'seller',
      header: t('admin.review.columns.seller'),
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink">{row.seller.name}</p>
          <p className="text-sm text-ink-3">{sellerKind(row)}</p>
        </div>
      ),
    },
    {
      id: 'submitted',
      header: t('admin.review.columns.submitted'),
      sortValue: (row) => Date.parse(row.submittedAt),
      cell: (row) => (
        <div className="whitespace-nowrap">
          <p className="text-sm text-ink-2">{f.relative(row.submittedAt)}</p>
          <p className="text-sm text-ink-3 tabular-nums">{f.date(row.submittedAt)}</p>
        </div>
      ),
    },
    {
      id: 'price',
      header: t('admin.review.columns.price'),
      numeric: true,
      cell: (row) => (
        <span className="text-sm font-semibold whitespace-nowrap text-ink">{f.money(row.price)}</span>
      ),
    },
    {
      id: 'flags',
      header: t('admin.review.columns.flags'),
      hideBelow: 'lg',
      cell: (row) => <Flags row={row} />,
    },
  ]

  return (
    <PortalPage title="admin.meta.review" description={t('admin.review.description')}>
      <TableCard
        title={t('admin.review.tableTitle')}
        badge={<CountBadge count={query.data?.length} />}
        toolbar={
          <>
            <SearchField
              value={search}
              onChange={setSearch}
              label={t('admin.common.searchRecords')}
            />
            <FilterSelect
              label={t('admin.common.type')}
              value={type}
              onChange={setType}
              options={[
                { value: 'all', label: t('admin.common.allTypes') },
                { value: 'car', label: t('nav.cars') },
                { value: 'part', label: t('nav.parts') },
              ]}
            />
            <FilterSelect
              label={t('admin.review.flag')}
              value={flag}
              onChange={setFlag}
              options={[
                { value: 'all', label: t('admin.review.allFlags') },
                { value: 'resubmitted', label: t('admin.review.flags.resubmitted') },
                { value: 'plateCheck', label: t('admin.review.flags.plateCheck') },
                { value: 'newSeller', label: t('admin.review.flags.newSeller') },
                { value: 'own', label: t('admin.review.flags.own') },
              ]}
            />
          </>
        }
      >
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(row) => `${row.listingType}:${row.listingId}`}
          getRowLabel={(row) => `${row.title} (${row.ref})`}
          loading={query.isPending}
          error={query.isError}
          onRetry={() => void query.refetch()}
          filtered={filtered}
          onClearFilters={clear}
          caption={t('admin.review.tableTitle')}
          isRowActive={(row) =>
            open?.listingType === row.listingType && open.listingId === row.listingId
          }
          empty={
            filtered ? undefined : (
              <EmptyState
                variant="plain"
                icon={ClipboardCheckIcon}
                titleAs="p"
                title={t('admin.review.emptyTitle')}
                body={t('admin.review.emptyBody')}
              />
            )
          }
          rowActions={(row) => (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setOpen({ listingType: row.listingType, listingId: row.listingId })}
            >
              {t('admin.review.action')}
            </Button>
          )}
          mobile={(row) => (
            <div className="flex min-w-0 flex-col gap-3">
              <ListingCell listing={row} sub={<span>{sellerKind(row)}</span>} />
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-semibold text-ink">{f.money(row.price)}</span>
                <span className="text-ink-3">{f.relative(row.submittedAt)}</span>
              </div>
              <p className="truncate text-sm text-ink-2">{row.seller.name}</p>
              <Flags row={row} />
              <Button
                variant="secondary"
                onClick={() => setOpen({ listingType: row.listingType, listingId: row.listingId })}
              >
                {t('admin.review.action')}
              </Button>
            </div>
          )}
        />
      </TableCard>
      <ReviewSheet listingRef={open} onClose={() => setOpen(null)} />
    </PortalPage>
  )
}
