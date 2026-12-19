import {
  ArrowLeftIcon,
  CarFrontIcon,
  CircleAlertIcon,
  CircleDotIcon,
  ExternalLinkIcon,
  EyeIcon,
  InboxIcon,
  LockIcon,
  MessageSquareIcon,
  MousePointerClickIcon,
  PencilIcon,
  WrenchIcon,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  ActivityFeed,
  DataTable,
  DescriptionList,
  FeaturedIcon,
  KpiTile,
  type DataColumn,
  type DescriptionItem,
} from '@/components/data'
import { Panel } from '@/components/data/portal'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { StatusChip } from '@/components/listing/status-chip'
import { PageHeader } from '@/components/shell/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useFormat, useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { isApiError } from '@/services/api'
import {
  useMediaSrc,
  useMyListing,
  useSellerEnquiries,
  useSellerPerformance,
} from '@/services/queries'
import type { SellerEnquiryView } from '@/services/seller-types'
import { useAppStore } from '@/store/app-store'
import type { ListingStatus, ListingType, Media, StatusChange } from '@/types'
import { ChannelLabel, EnquiryStatusSelect } from '../components/enquiry-bits'
import { ListingActionsMenu } from '../components/listing-actions'
import { ViewsTapsChart, type ChartPeriod } from '../components/views-taps-chart'
import {
  canEditListing,
  editHref,
  isCarListing,
  listingName,
  publicHref,
  type SellerListing,
} from '../listing-utils'

const MODERATION_RESULTS: readonly ListingStatus[] = ['changes_requested', 'rejected']

function CoverPhoto({ media, type }: { media?: Media; type: ListingType }) {
  const { src, srcSet } = useMediaSrc(media)
  const Icon = type === 'part' ? WrenchIcon : CarFrontIcon
  return (
    <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-line bg-surface-2">
      {src ? (
        <img
          src={src}
          srcSet={srcSet}
          sizes="(min-width: 1024px) 28rem, 100vw"
          alt={media?.alt ?? ''}
          decoding="async"
          className={type === 'part' ? 'size-full object-contain p-3' : 'size-full object-cover'}
        />
      ) : (
        <div className="flex size-full items-center justify-center">
          <Icon aria-hidden="true" strokeWidth={1.5} className="size-10 text-gray-300" />
        </div>
      )}
    </div>
  )
}

function ModerationCallout({ item }: { item: SellerListing }) {
  const t = useT()
  const format = useFormat()
  if (!item.moderation || !MODERATION_RESULTS.includes(item.status)) return null
  const changes = item.status === 'changes_requested'
  return (
    <section
      className={
        changes
          ? 'flex flex-col gap-4 rounded-card bg-warning-50 p-4 ring-1 ring-warning-200 ring-inset sm:flex-row sm:items-start md:p-5'
          : 'flex flex-col gap-4 rounded-card bg-danger-50 p-4 ring-1 ring-danger-200 ring-inset sm:flex-row sm:items-start md:p-5'
      }
    >
      <FeaturedIcon icon={CircleAlertIcon} color={changes ? 'warning' : 'error'} size="md" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 className="text-md font-semibold text-ink">
          {t(changes ? 'dashboard.detail.moderation.changes' : 'dashboard.detail.moderation.rejected')}
        </h2>
        <p className="text-sm text-ink-3">
          {t('dashboard.detail.moderation.note', { date: format.date(item.moderation.at) })}
        </p>
        <p className="text-sm text-ink-2 [overflow-wrap:anywhere]">{item.moderation.reason}</p>
      </div>
      {changes ? (
        <Button asChild>
          <Link to={editHref(isCarListing(item) ? 'car' : 'part', item.id, item.draftId)}>
            <PencilIcon aria-hidden="true" />
            {t('dashboard.overview.attention.fix')}
          </Link>
        </Button>
      ) : null}
    </section>
  )
}

function specItems(
  item: SellerListing,
  t: ReturnType<typeof useT>,
  format: ReturnType<typeof useFormat>,
): DescriptionItem[] {
  if (isCarListing(item)) {
    return [
      { label: t('dashboard.detail.specs.year'), value: item.year },
      { label: t('dashboard.detail.specs.mileage'), value: format.km(item.mileageKm) },
      {
        label: t('dashboard.detail.specs.engine'),
        value: item.engineCc
          ? format.cc(item.engineCc)
          : item.batteryKwh
            ? format.kwh(item.batteryKwh)
            : t('common.unknown'),
      },
      { label: t('dashboard.detail.specs.fuel'), value: t(`enums.fuel.${item.fuel}`) },
      {
        label: t('dashboard.detail.specs.transmission'),
        value: t(`enums.transmission.${item.transmission}`),
      },
      { label: t('dashboard.detail.specs.drive'), value: t(`enums.drive.${item.drive}`) },
      { label: t('dashboard.detail.specs.body'), value: t(`enums.body.${item.bodyType}`) },
      { label: t('dashboard.detail.specs.condition'), value: t(`enums.condition.${item.condition}`) },
      { label: t('dashboard.detail.specs.location'), value: item.location.displayName },
      { label: t('dashboard.detail.specs.viewing'), value: item.viewingLocation, wide: true },
    ]
  }
  return [
    { label: t('dashboard.detail.specs.brand'), value: item.brand },
    {
      label: t('dashboard.detail.specs.oem'),
      value: <span className="font-mono">{item.oemNumber}</span>,
    },
    {
      label: t('dashboard.detail.specs.category'),
      value: format.locale === 'rw' ? item.category.name.rw : item.category.name.en,
    },
    {
      label: t('dashboard.detail.specs.condition'),
      value: t(`enums.partCondition.${item.condition}`),
    },
    { label: t('dashboard.detail.specs.origin'), value: t(`enums.partOrigin.${item.origin}`) },
    { label: t('dashboard.detail.specs.quantity'), value: t('stock.quantity', { count: item.quantity }) },
    {
      label: t('dashboard.detail.specs.sku'),
      value: <span className="font-mono">{item.sku}</span>,
    },
    {
      label: t('dashboard.detail.specs.fitment'),
      value: item.universalFit
        ? t('fitment.universal')
        : t('dashboard.detail.specs.vehicles', { count: item.fitments.length }),
    },
    {
      label: t('dashboard.detail.specs.warranty'),
      value: item.warrantyMonths
        ? t('units.months', { count: item.warrantyMonths })
        : t('common.none'),
    },
    {
      label: t('dashboard.detail.specs.delivery'),
      value: item.delivery.available
        ? item.delivery.fee
          ? `${t('dashboard.detail.specs.deliveryYes')} · ${format.money(item.delivery.fee)}`
          : t('dashboard.detail.specs.deliveryYes')
        : t('common.no'),
    },
    { label: t('dashboard.detail.specs.location'), value: item.location.displayName, wide: true },
  ]
}

function historyActor(
  change: StatusChange,
  userId: string | null,
  t: ReturnType<typeof useT>,
): string {
  if (change.byUserId === 'system') return t('dashboard.detail.history.system')
  if (change.byUserId === userId) return t('dashboard.detail.history.you')
  const decision =
    MODERATION_RESULTS.includes(change.to) ||
    (change.from === 'submitted' && change.to === 'published')
  return t(decision ? 'dashboard.detail.history.moderator' : 'dashboard.detail.history.team')
}

function EnquiriesCard({ rows, loading }: { rows: SellerEnquiryView[]; loading: boolean }) {
  const t = useT()
  const format = useFormat()
  const columns: DataColumn<SellerEnquiryView>[] = [
    {
      id: 'channel',
      header: t('dashboard.enquiries.columns.channel'),
      cell: (row) => <ChannelLabel channel={row.channel} taps={row.tapCount} />,
    },
    {
      id: 'buyer',
      header: t('dashboard.enquiries.columns.buyer'),
      cell: (row) => <span className="text-ink-2">{row.buyerName ?? t('dashboard.ui.anonymous')}</span>,
    },
    {
      id: 'time',
      header: t('dashboard.enquiries.columns.time'),
      hideBelow: 'lg',
      cell: (row) => (
        <time dateTime={row.lastTapAt} className="whitespace-nowrap">
          {format.dateTime(row.lastTapAt)}
        </time>
      ),
    },
    {
      id: 'status',
      header: t('dashboard.common.status'),
      cell: (row) => (
        <EnquiryStatusSelect id={row.id} status={row.status} listingTitle={row.listingTitle} />
      ),
    },
  ]
  return (
    <Panel
      title={t('dashboard.detail.enquiries.title')}
      description={t('dashboard.enquiries.intent')}
      action={
        <Button asChild variant="secondary" size="sm">
          <Link to="/dashboard/enquiries">{t('dashboard.overview.enquiries.viewAll')}</Link>
        </Button>
      }
    >
      <DataTable
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.buyerName ?? t('dashboard.ui.anonymous')}
        pageSize={5}
        loading={loading}
        empty={
          <EmptyState
            variant="plain"
            icon={InboxIcon}
            titleAs="p"
            title={t('dashboard.detail.enquiries.empty')}
            body={t('dashboard.detail.enquiries.emptyBody')}
          />
        }
        mobile={(row) => (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <ChannelLabel channel={row.channel} taps={row.tapCount} />
              <time dateTime={row.lastTapAt} className="text-sm text-ink-3">
                {format.relative(row.lastTapAt)}
              </time>
            </div>
            <p className="text-sm text-ink-2">{row.buyerName ?? t('dashboard.ui.anonymous')}</p>
            <EnquiryStatusSelect id={row.id} status={row.status} listingTitle={row.listingTitle} />
          </div>
        )}
      />
    </Panel>
  )
}

function DetailSkeleton() {
  const t = useT()
  return (
    <div role="status" aria-label={t('common.loading')} className="flex flex-col gap-6 pt-8">
      <Skeleton className="h-5 w-48" />
      <Skeleton className="h-9 w-80 max-w-full" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-36 rounded-card" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-card" />
        </div>
        <Skeleton className="h-96 rounded-card" />
      </div>
    </div>
  )
}

function ListingDetail({ item, type }: { item: SellerListing; type: ListingType }) {
  const t = useT()
  const format = useFormat()
  const userId = useAppStore((s) => s.session.userId)
  const performance = useSellerPerformance()
  const enquiries = useSellerEnquiries()
  const [period, setPeriod] = useState<ChartPeriod>(30)
  const name = listingName(item, format.locale)

  const row = performance.data?.rows.find((r) => r.listingType === type && r.listingId === item.id)
  const mine = useMemo(
    () =>
      (enquiries.data ?? []).filter((e) => e.listingType === type && e.listingId === item.id),
    [enquiries.data, type, item.id],
  )
  const newCount = mine.filter((e) => e.status === 'new').length
  const history = item.statusHistory.slice().reverse()

  const dates: DescriptionItem[] = [
    { label: t('dashboard.detail.dates.created'), value: format.dateLong(item.createdAt) },
    ...(item.publishedAt
      ? [{ label: t('dashboard.detail.dates.published'), value: format.dateLong(item.publishedAt) }]
      : []),
    ...(item.expiresAt
      ? [{ label: t('dashboard.detail.dates.expires'), value: format.dateLong(item.expiresAt) }]
      : []),
    ...(item.featured && item.featuredUntil
      ? [
          {
            label: t('dashboard.detail.dates.featuredUntil'),
            value: format.dateLong(item.featuredUntil),
          },
        ]
      : []),
    { label: t('dashboard.detail.dates.updated'), value: format.dateTime(item.updatedAt) },
    ...(!isCarListing(item)
      ? [{ label: t('dashboard.detail.dates.stock'), value: format.dateTime(item.stockUpdatedAt) }]
      : []),
  ]

  return (
    <>
      <PageHeader
        showOnMobile
        breadcrumb={[
          { label: t('shell.dashboardNav.inventory'), to: `/dashboard/inventory?type=${type}` },
          { label: name },
        ]}
        title={<span className="[overflow-wrap:anywhere]">{name}</span>}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
            <span className="font-mono tracking-wide text-ink-2 uppercase">{item.ref}</span>
            <StatusChip status={item.status} />
            {item.featured ? (
              <Badge variant="brand" size="sm">
                {t('common.featured')}
              </Badge>
            ) : null}
            <span className="text-ink-3">
              {t('time.updated', { when: format.relative(item.updatedAt) })}
            </span>
          </span>
        }
        actions={
          <>
            {item.status === 'published' ? (
              <Button asChild variant="secondary">
                <Link to={publicHref(type, item.slug)}>
                  <ExternalLinkIcon aria-hidden="true" />
                  {t('dashboard.common.viewPublic')}
                </Link>
              </Button>
            ) : null}
            {canEditListing(item.status) ? (
              <Button asChild>
                <Link to={editHref(type, item.id, item.draftId)}>
                  <PencilIcon aria-hidden="true" />
                  {t('common.edit')}
                </Link>
              </Button>
            ) : null}
            <ListingActionsMenu item={item} showDetail={false} trigger="button" />
          </>
        }
      />
      <div className="flex min-w-0 flex-col gap-6">
        <ModerationCallout item={item} />
        <div className="grid min-w-0 gap-6 lg:grid-cols-3">
          <aside className="flex min-w-0 flex-col gap-6 lg:col-start-3 lg:row-start-1">
            <Panel title={t('dashboard.detail.summary.title')}>
              <div className="flex flex-col gap-5 p-4 md:p-6">
                <CoverPhoto media={item.media[0]} type={type} />
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <p className="text-display-xs font-bold text-ink tabular-nums">
                    {format.money(item.price)}
                  </p>
                  <span className="text-sm text-ink-3">
                    {t('dashboard.detail.summary.photos', { count: item.media.length })}
                  </span>
                </div>
                {isCarListing(item) &&
                (item.negotiable || item.financeAvailable || item.tradeInAccepted) ? (
                  <div className="flex flex-wrap gap-2">
                    {item.negotiable ? <Badge size="md">{t('common.negotiable')}</Badge> : null}
                    {item.financeAvailable ? <Badge size="md">{t('common.finance')}</Badge> : null}
                    {item.tradeInAccepted ? <Badge size="md">{t('common.tradeIn')}</Badge> : null}
                  </div>
                ) : null}
                <DescriptionList items={specItems(item, t, format)} />
              </div>
            </Panel>
            {isCarListing(item) ? (
              <Panel
                title={
                  <span className="flex items-center gap-2">
                    <LockIcon aria-hidden="true" strokeWidth={2} className="size-4 text-gold-600" />
                    {t('dashboard.detail.private.title')}
                  </span>
                }
                description={t('dashboard.detail.private.body')}
              >
                <div className="p-4 md:p-6">
                  <DescriptionList
                    columns={1}
                    items={[
                      {
                        label: t('dashboard.detail.private.vin'),
                        value: item.vinPrivate ? (
                          <span className="font-mono [overflow-wrap:anywhere]">{item.vinPrivate}</span>
                        ) : (
                          t('common.notProvided')
                        ),
                      },
                      {
                        label: t('dashboard.detail.private.plate'),
                        value: item.plateNumberPrivate ? (
                          <span className="font-mono">{item.plateNumberPrivate}</span>
                        ) : (
                          t('common.notProvided')
                        ),
                      },
                    ]}
                  />
                </div>
              </Panel>
            ) : null}
            <Panel title={t('dashboard.detail.dates.title')}>
              <div className="p-4 md:p-6">
                <DescriptionList columns={1} items={dates} />
              </div>
            </Panel>
          </aside>
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-2 lg:col-start-1 lg:row-start-1">
            <section aria-labelledby="listing-performance" className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <h2 id="listing-performance" className="text-lg font-semibold text-ink">
                  {t('dashboard.detail.performance.title')}
                </h2>
                <p className="text-sm text-ink-3">
                  {t('dashboard.detail.performance.lifetime', {
                    views: format.number(item.views),
                    taps: format.number(item.contactTaps),
                  })}
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <KpiTile
                  label={t('dashboard.detail.performance.views')}
                  icon={EyeIcon}
                  value={row?.views30d ?? 0}
                  loading={performance.isPending}
                  trend={row?.series.map((p) => p.views)}
                />
                <KpiTile
                  label={t('dashboard.detail.performance.taps')}
                  icon={MousePointerClickIcon}
                  value={row?.contactTaps30d ?? 0}
                  loading={performance.isPending}
                  trend={row?.series.map((p) => p.contactTaps)}
                />
                <KpiTile
                  label={t('dashboard.detail.performance.enquiries')}
                  icon={MessageSquareIcon}
                  value={mine.length}
                  loading={enquiries.isPending}
                  footer={
                    newCount > 0 ? (
                      <span className="text-sm font-medium text-warning-700">
                        {t('dashboard.detail.performance.enquiriesNew', { count: newCount })}
                      </span>
                    ) : undefined
                  }
                />
              </div>
            </section>
            <ViewsTapsChart
              headingAs="h3"
              series={row?.series ?? []}
              period={period}
              onPeriodChange={setPeriod}
              loading={performance.isPending}
              title={t('dashboard.chart.title')}
              description={
                row?.tapRate !== null && row?.tapRate !== undefined
                  ? t('dashboard.detail.performance.rate', {
                      rate: `${format.number(row.tapRate * 100, 1)}%`,
                    })
                  : t('dashboard.chart.description')
              }
            />
            <EnquiriesCard rows={mine} loading={enquiries.isPending} />
            <Panel
              title={t('dashboard.detail.history.title')}
              description={t('dashboard.detail.history.description')}
            >
              <div className="p-4 md:p-6">
                {history.length === 0 ? (
                  <p className="text-sm text-ink-3">{t('dashboard.detail.history.empty')}</p>
                ) : (
                  <ActivityFeed
                    items={history.map((change, index) => ({
                      id: `${change.at}-${index}`,
                      leading: (
                        <FeaturedIcon icon={CircleDotIcon} theme="modern" size="md" />
                      ),
                      title: change.from
                        ? t('dashboard.detail.history.change', {
                            from: t(`enums.listingStatus.${change.from}`),
                            to: t(`enums.listingStatus.${change.to}`),
                          })
                        : t('dashboard.detail.history.created', {
                            to: t(`enums.listingStatus.${change.to}`),
                          }),
                      badge: (
                        <Badge size="sm" variant="gray">
                          {historyActor(change, userId, t)}
                        </Badge>
                      ),
                      time: (
                        <time dateTime={change.at} title={format.dateTime(change.at)}>
                          {format.dateTime(change.at)}
                        </time>
                      ),
                      body: change.reason,
                    }))}
                  />
                )}
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </>
  )
}

export default function ListingDetailPage() {
  const t = useT()
  const params = useParams()
  const type: ListingType | null =
    params.type === 'car' || params.type === 'part' ? params.type : null
  const format = useFormat()
  const query = useMyListing(type && params.id ? { listingType: type, listingId: params.id } : null)
  const item = query.data as SellerListing | undefined
  usePageTitle(item ? listingName(item, format.locale) : t('dashboard.meta.listing'))

  const notFound =
    !type ||
    !params.id ||
    (query.isError &&
      isApiError(query.error) &&
      (query.error.code === 'not_found' || query.error.code === 'forbidden'))

  return (
    <main id="main" className="mx-auto w-full max-w-[90rem] min-w-0 px-4 pb-12 md:px-8">
      {notFound ? (
        <div className="pt-8">
          <h1 className="sr-only">{t('dashboard.meta.listing')}</h1>
          <EmptyState
            icon={CircleAlertIcon}
            title={t('dashboard.detail.notFound')}
            body={t('dashboard.detail.notFoundBody')}
            actions={
              <Button asChild variant="secondary">
                <Link to="/dashboard/inventory">
                  <ArrowLeftIcon aria-hidden="true" />
                  {t('dashboard.detail.backToInventory')}
                </Link>
              </Button>
            }
          />
        </div>
      ) : query.isError ? (
        <div className="pt-8">
          <h1 className="sr-only">{t('dashboard.meta.listing')}</h1>
          <ErrorState onRetry={() => void query.refetch()} retrying={query.isFetching} />
        </div>
      ) : item && type ? (
        <ListingDetail item={item} type={type} />
      ) : (
        <DetailSkeleton />
      )}
    </main>
  )
}
