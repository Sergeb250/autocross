import { ScanSearchIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DataTable, SearchField, TableCard, type DataColumn } from '@/components/data'
import { PortalPage } from '@/components/data/portal'
import { EmptyState } from '@/components/feedback/empty-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useFormat, useT } from '@/lib/i18n'
import type { PlateCheckRow, PlateCheckStatus } from '@/services/admin/types'
import { usePlateChecks } from '@/services/queries'
import type { ListingRef } from '@/types'
import { ReviewSheet } from '../components/review-sheet'
import { CountBadge, ListingCell, StatusTabs } from '../components/ui'

type Tab = 'all' | PlateCheckStatus

function PlateStatus({ row }: { row: PlateCheckRow }) {
  const t = useT()
  const f = useFormat()
  return (
    <div className="flex flex-col items-start gap-1">
      <Badge variant={row.plateCheck === 'resubmitted' ? 'brand' : 'warning'} size="sm" dot>
        {t(`admin.returns.tabs.${row.plateCheck}`)}
      </Badge>
      {row.resubmittedAt ? (
        <span className="text-sm text-ink-3">
          {t('admin.returns.resubmittedOn', { when: f.relative(row.resubmittedAt) })}
        </span>
      ) : null}
    </div>
  )
}

export default function ReturnsPage() {
  const t = useT()
  const f = useFormat()
  const query = usePlateChecks()
  const [tab, setTab] = useState<Tab>('all')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState<ListingRef | null>(null)
  const all = query.data ?? []
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (query.data ?? []).filter(
      (row) =>
        (tab === 'all' || row.plateCheck === tab) &&
        (!q ||
          [row.ref, row.title, row.seller.name, row.returnedBy.name].some((field) =>
            field.toLowerCase().includes(q),
          )),
    )
  }, [query.data, tab, search])
  const filtered = tab !== 'all' || Boolean(search.trim())

  const openRow = (row: PlateCheckRow) =>
    setOpen({ listingType: row.listingType, listingId: row.listingId })

  const action = (row: PlateCheckRow) => (
    <Button
      variant={row.plateCheck === 'resubmitted' ? 'primary' : 'secondary'}
      size="sm"
      onClick={() => openRow(row)}
    >
      {t(row.plateCheck === 'resubmitted' ? 'admin.returns.recheck' : 'admin.returns.view')}
    </Button>
  )

  const columns: DataColumn<PlateCheckRow>[] = [
    {
      id: 'listing',
      header: t('admin.returns.columns.listing'),
      cell: (row) => <ListingCell listing={row} />,
      className: 'min-w-60',
    },
    {
      id: 'seller',
      header: t('admin.returns.columns.seller'),
      cell: (row) => <span className="text-sm text-ink-2">{row.seller.name}</span>,
      hideBelow: 'xl',
    },
    {
      id: 'status',
      header: t('admin.returns.columns.status'),
      cell: (row) => <PlateStatus row={row} />,
    },
    {
      id: 'returnedBy',
      header: t('admin.returns.columns.returnedBy'),
      cell: (row) => (
        <span className="text-sm text-ink-2">
          {row.returnedBy.name || t('admin.common.removedAccount')}
        </span>
      ),
      hideBelow: 'lg',
    },
    {
      id: 'reason',
      header: t('admin.returns.columns.reason'),
      cell: (row) => (
        <p className="line-clamp-2 max-w-72 text-sm [overflow-wrap:anywhere] text-ink-2">
          {row.reason}
        </p>
      ),
      hideBelow: 'lg',
    },
    {
      id: 'returned',
      header: t('admin.returns.columns.returned'),
      sortValue: (row) => Date.parse(row.returnedAt),
      cell: (row) => (
        <div className="whitespace-nowrap">
          <p className="text-sm text-ink-2">{f.relative(row.returnedAt)}</p>
          <p className="text-sm text-ink-3 tabular-nums">{f.date(row.returnedAt)}</p>
        </div>
      ),
    },
  ]

  return (
    <PortalPage title="admin.meta.returns" description={t('admin.returns.description')}>
      <TableCard
        title={t('admin.returns.tableTitle')}
        badge={<CountBadge count={query.data?.length} />}
        toolbar={
          <>
            <StatusTabs
              label={t('admin.returns.columns.status')}
              value={tab}
              onChange={setTab}
              options={[
                { value: 'all', label: t('admin.returns.tabs.all'), count: all.length },
                {
                  value: 'awaiting_seller',
                  label: t('admin.returns.tabs.awaiting_seller'),
                  count: all.filter((r) => r.plateCheck === 'awaiting_seller').length,
                },
                {
                  value: 'resubmitted',
                  label: t('admin.returns.tabs.resubmitted'),
                  count: all.filter((r) => r.plateCheck === 'resubmitted').length,
                },
              ]}
            />
            <SearchField
              value={search}
              onChange={setSearch}
              label={t('admin.common.searchRecords')}
              className="md:ml-auto"
            />
          </>
        }
      >
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(row) => row.listingId}
          getRowLabel={(row) => `${row.title} (${row.ref})`}
          loading={query.isPending}
          error={query.isError}
          onRetry={() => void query.refetch()}
          filtered={filtered}
          onClearFilters={() => {
            setTab('all')
            setSearch('')
          }}
          caption={t('admin.returns.tableTitle')}
          isRowActive={(row) => open?.listingId === row.listingId}
          empty={
            filtered ? undefined : (
              <EmptyState
                variant="plain"
                icon={ScanSearchIcon}
                titleAs="p"
                title={t('admin.returns.emptyTitle')}
                body={t('admin.returns.emptyBody')}
              />
            )
          }
          rowActions={action}
          mobile={(row) => (
            <div className="flex min-w-0 flex-col gap-3">
              <ListingCell listing={row} sub={<span>{row.seller.name}</span>} />
              <PlateStatus row={row} />
              <p className="text-sm [overflow-wrap:anywhere] text-ink-2">{row.reason}</p>
              <p className="text-sm text-ink-3">
                {row.returnedBy.name || t('admin.common.removedAccount')} · {f.relative(row.returnedAt)}
              </p>
              {action(row)}
            </div>
          )}
        />
      </TableCard>
      <ReviewSheet listingRef={open} onClose={() => setOpen(null)} />
    </PortalPage>
  )
}
