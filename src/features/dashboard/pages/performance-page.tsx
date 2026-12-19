import { ChartLineIcon, EyeIcon, MousePointerClickIcon, PercentIcon } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import {
  DataTable,
  FilterSelect,
  KpiTile,
  SearchField,
  Sparkline,
  TableCard,
  type DataColumn,
} from '@/components/data'
import { PortalPage } from '@/components/data/portal'
import { EmptyState } from '@/components/feedback/empty-state'
import { StatusChip } from '@/components/listing/status-chip'
import { Badge } from '@/components/ui/badge'
import { useFormat, useT } from '@/lib/i18n'
import { useSellerOverview, useSellerPerformance } from '@/services/queries'
import type { PerformanceRow, SeriesPoint } from '@/services/seller-types'
import { ListingCell } from '../components/listing-cell'
import { PeriodTabs, ViewsTapsChart, type ChartPeriod } from '../components/views-taps-chart'
import { detailHref, matchesQuery, sumLast } from '../listing-utils'
import { useBusinessScope } from '../use-business-scope'

const SORTS = ['views', 'taps', 'rate'] as const
const TYPES = ['all', 'car', 'part'] as const

interface Row extends PerformanceRow {
  periodViews: number
  periodTaps: number
  periodRate: number | null
}

const views = (p: SeriesPoint) => p.views
const taps = (p: SeriesPoint) => p.contactTaps

function rateOf(v: number, tp: number) {
  return v > 0 ? tp / v : null
}

function PromotionCell({ row }: { row: Row }) {
  const t = useT()
  if (row.featured) {
    return (
      <Badge variant="brand" size="sm" dot>
        {t('common.featured')}
      </Badge>
    )
  }
  if (row.promotion?.status === 'requested') {
    return (
      <Badge variant="warning" size="sm" dot>
        {t('enums.promotionStatus.requested')}
      </Badge>
    )
  }
  if (row.canRequestPromotion) {
    return (
      <Link
        to={`/dashboard/promotions?listing=${row.listingType}:${row.listingId}`}
        className="rounded-xs text-sm font-semibold whitespace-nowrap text-gold-ink hover:text-gold-700 hover:underline hover:underline-offset-4"
      >
        {t('dashboard.performance.promote')}
      </Link>
    )
  }
  return <span className="text-ink-3">—</span>
}

export default function PerformancePage() {
  const t = useT()
  const format = useFormat()
  const business = useBusinessScope()
  const query = useSellerPerformance(business?.id)
  const overview = useSellerOverview(business?.id)
  const [params, setParams] = useSearchParams()
  const period: ChartPeriod = params.get('period') === '7' ? 7 : 30
  const sort = SORTS.find((s) => s === params.get('sort')) ?? 'views'
  const type = TYPES.find((s) => s === params.get('type')) ?? 'all'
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

  const data = query.data
  const rows = useMemo<Row[]>(() => {
    const list = (data?.rows ?? []).map((row) => {
      const periodViews = sumLast(row.series, period, views)
      const periodTaps = sumLast(row.series, period, taps)
      return { ...row, periodViews, periodTaps, periodRate: rateOf(periodViews, periodTaps) }
    })
    const filteredList = list.filter(
      (row) =>
        (type === 'all' || row.listingType === type) &&
        (!search.trim() || matchesQuery(`${row.title} ${row.ref}`.toLowerCase(), search)),
    )
    return filteredList.sort((a, b) =>
      sort === 'taps'
        ? b.periodTaps - a.periodTaps
        : sort === 'rate'
          ? (b.periodRate ?? -1) - (a.periodRate ?? -1)
          : b.periodViews - a.periodViews,
    )
  }, [data, period, type, search, sort])

  const series = data?.series ?? []
  const totalViews = sumLast(series, period, views)
  const totalTaps = sumLast(series, period, taps)
  // previous period: the 7 days before for 7, the overview's previous 30 days for 30
  const previousViews =
    period === 7
      ? sumLast(series.slice(0, -7), 7, views)
      : overview.data?.kpis.views30d.previous
  const previousTaps =
    period === 7
      ? sumLast(series.slice(0, -7), 7, taps)
      : overview.data?.kpis.contactTaps30d.previous
  const rate = rateOf(totalViews, totalTaps)
  const previousRate =
    previousViews !== undefined && previousTaps !== undefined
      ? rateOf(previousViews, previousTaps)
      : null
  const percent = (value: number | null) =>
    value === null ? '—' : `${format.number(value * 100, 1)}%`
  const periodLabel = t('dashboard.performance.vsPrevious', { days: period })

  const columns: DataColumn<Row>[] = [
    {
      id: 'listing',
      header: t('dashboard.common.listing'),
      className: 'min-w-60',
      cell: (row) => (
        <ListingCell
          type={row.listingType}
          media={row.thumbnail}
          title={row.title}
          reference={row.ref}
          href={detailHref(row.listingType, row.listingId)}
        />
      ),
    },
    {
      id: 'status',
      header: t('dashboard.common.status'),
      hideBelow: 'lg',
      cell: (row) => <StatusChip status={row.status} />,
    },
    {
      id: 'views',
      header: t('dashboard.performance.columns.views'),
      numeric: true,
      cell: (row) => format.number(row.periodViews),
    },
    {
      id: 'taps',
      header: t('dashboard.performance.columns.taps'),
      numeric: true,
      cell: (row) => format.number(row.periodTaps),
    },
    {
      id: 'rate',
      header: t('dashboard.performance.columns.rate'),
      numeric: true,
      hideBelow: 'md',
      cell: (row) => percent(row.periodRate),
    },
    {
      id: 'trend',
      header: t('dashboard.performance.columns.trend'),
      hideBelow: 'xl',
      cell: (row) => (
        <Sparkline
          values={row.series.slice(-period).map(views)}
          label={t('dashboard.performance.trendAria', { name: row.title })}
        />
      ),
    },
    {
      id: 'promotion',
      header: t('dashboard.performance.columns.promotion'),
      hideBelow: 'lg',
      cell: (row) => <PromotionCell row={row} />,
    },
  ]

  return (
    <PortalPage
      title="dashboard.meta.performance"
      description={t('dashboard.performance.description')}
      actions={
        <PeriodTabs value={period} onChange={(next) => setParam('period', next === 7 ? '7' : null)} />
      }
      queries={[query]}
    >
      {data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <KpiTile
              label={t('dashboard.ui.views')}
              icon={EyeIcon}
              value={totalViews}
              {...(previousViews !== undefined ? { previous: previousViews } : {})}
              periodLabel={periodLabel}
              trend={series.slice(-period).map(views)}
            />
            <KpiTile
              label={t('dashboard.ui.taps')}
              icon={MousePointerClickIcon}
              value={totalTaps}
              {...(previousTaps !== undefined ? { previous: previousTaps } : {})}
              periodLabel={periodLabel}
              trend={series.slice(-period).map(taps)}
            />
            <KpiTile
              label={t('dashboard.ui.rate')}
              icon={PercentIcon}
              value={percent(rate)}
              {...(rate !== null && previousRate !== null
                ? { current: rate * 1000, previous: previousRate * 1000 }
                : {})}
              periodLabel={periodLabel}
              footer={<span className="text-sm text-ink-3">{t('dashboard.performance.rateHint')}</span>}
            />
          </div>
          <ViewsTapsChart
            series={series}
            period={period}
            title={t('dashboard.chart.title')}
            description={t('dashboard.chart.description')}
          />
          <TableCard
            title={t('dashboard.ui.performance')}
            description={t('dashboard.performance.tableDescription')}
            badge={
              <Badge variant="brand" size="sm" className="tabular-nums">
                {format.number(rows.length)}
              </Badge>
            }
            toolbar={
              <>
                <SearchField
                  label={t('dashboard.ui.search')}
                  value={search}
                  onChange={(value) => setParam('q', value || null)}
                  className="md:max-w-sm"
                />
                <FilterSelect
                  label={t('dashboard.enquiries.type')}
                  value={type}
                  onChange={(value) => setParam('type', value === 'all' ? null : value)}
                  options={TYPES.map((value) => ({
                    value,
                    label:
                      value === 'all'
                        ? t('dashboard.enquiries.allTypes')
                        : t(value === 'car' ? 'nav.cars' : 'nav.parts'),
                  }))}
                />
                <FilterSelect
                  label={t('common.sortBy')}
                  value={sort}
                  onChange={(value) => setParam('sort', value === 'views' ? null : value)}
                  options={SORTS.map((value) => ({
                    value,
                    label: t(`dashboard.performance.sort.${value}`),
                  }))}
                />
              </>
            }
          >
            <DataTable
              key={`${type}-${sort}-${search}-${period}`}
              rows={rows}
              columns={columns}
              getRowId={(row) => `${row.listingType}-${row.listingId}`}
              getRowLabel={(row) => row.title}
              pageSize={20}
              filtered={type !== 'all' || search.trim() !== ''}
              onClearFilters={() =>
                setParams(
                  (prev) => {
                    const next = new URLSearchParams(prev)
                    next.delete('type')
                    next.delete('q')
                    return next
                  },
                  { replace: true },
                )
              }
              empty={
                <EmptyState
                  variant="plain"
                  icon={ChartLineIcon}
                  titleAs="p"
                  title={t('dashboard.performance.empty')}
                  body={t('dashboard.performance.emptyBody')}
                />
              }
              mobile={(row) => (
                <div className="flex flex-col gap-3">
                  <ListingCell
                    size="lg"
                    type={row.listingType}
                    media={row.thumbnail}
                    title={row.title}
                    reference={row.ref}
                    href={detailHref(row.listingType, row.listingId)}
                  />
                  <dl className="grid grid-cols-3 gap-2 rounded-lg bg-surface-2 px-3 py-2.5 text-sm">
                    <div className="flex min-w-0 flex-col">
                      <dt className="truncate text-ink-3">{t('dashboard.performance.columns.views')}</dt>
                      <dd className="font-semibold text-ink tabular-nums">{format.number(row.periodViews)}</dd>
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <dt className="truncate text-ink-3">{t('dashboard.performance.columns.taps')}</dt>
                      <dd className="font-semibold text-ink tabular-nums">{format.number(row.periodTaps)}</dd>
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <dt className="truncate text-ink-3">{t('dashboard.performance.columns.rate')}</dt>
                      <dd className="font-semibold text-ink tabular-nums">{percent(row.periodRate)}</dd>
                    </div>
                  </dl>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusChip status={row.status} />
                    <PromotionCell row={row} />
                  </div>
                </div>
              )}
            />
          </TableCard>
        </>
      ) : null}
    </PortalPage>
  )
}
