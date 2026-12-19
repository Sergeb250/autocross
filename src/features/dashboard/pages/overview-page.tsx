import {
  ArrowRightIcon,
  CarFrontIcon,
  ChevronRightIcon,
  ClipboardClockIcon,
  EyeIcon,
  FilePenLineIcon,
  InboxIcon,
  MegaphoneIcon,
  MousePointerClickIcon,
  PackageIcon,
  ShieldCheckIcon,
  WarehouseIcon,
  WrenchIcon,
  type LucideIcon,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { FeaturedIcon, KpiTile } from '@/components/data'
import { Panel, PortalPage } from '@/components/data/portal'
import { EmptyState } from '@/components/feedback/empty-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { apiErrorKey } from '@/services/api'
import { useDrafts, useRenewListing, useSellerOverview } from '@/services/queries'
import type { NeedsAttentionItem, SellerEnquiryView } from '@/services/seller-types'
import { ChannelLabel, EnquiryStatusBadge } from '../components/enquiry-bits'
import { ListingThumb } from '../components/listing-cell'
import { ViewsTapsChart, type ChartPeriod } from '../components/views-taps-chart'
import { detailHref, editHref } from '../listing-utils'
import { useBusinessScope } from '../use-business-scope'

const ATTENTION_SHOWN = 5

function FooterLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1 rounded-xs text-sm font-semibold text-gold-ink hover:text-gold-700"
    >
      {children}
      <ArrowRightIcon aria-hidden="true" strokeWidth={2} className="size-4" />
    </Link>
  )
}

function AttentionBadge({ item }: { item: NeedsAttentionItem }) {
  const t = useT()
  const format = useFormat()
  switch (item.kind) {
    case 'changes_requested':
      return (
        <Badge variant="warning" dot>
          {t('enums.listingStatus.changes_requested')}
        </Badge>
      )
    case 'expired':
      return (
        <Badge variant="gray" dot>
          {t('enums.listingStatus.expired')}
        </Badge>
      )
    case 'expiring':
      return (
        <Badge variant="warning" dot>
          {t('time.expiresIn', { count: item.daysLeft })}
        </Badge>
      )
    case 'low_stock':
      return (
        <Badge variant="error" dot>
          {t('stock.lowStock', { count: item.quantity })}
        </Badge>
      )
    case 'stale_stock':
      return (
        <Badge variant="gray" dot>
          {t('dashboard.overview.attention.stale', { date: format.date(item.stockUpdatedAt) })}
        </Badge>
      )
  }
}

function AttentionAction({ item }: { item: NeedsAttentionItem }) {
  const t = useT()
  const renew = useRenewListing()
  if (item.kind === 'changes_requested') {
    return (
      <Button asChild variant="secondary" size="sm">
        <Link to={editHref(item.listingType, item.listingId)}>
          {t('dashboard.overview.attention.fix')}
        </Link>
      </Button>
    )
  }
  if (item.kind === 'expired' || item.kind === 'expiring') {
    return (
      <Button
        variant="secondary"
        size="sm"
        loading={renew.isPending}
        onClick={() =>
          renew.mutate(
            { listingType: item.listingType, listingId: item.listingId },
            {
              onSuccess: (result) =>
                toast.success(
                  t(
                    result.status === 'published'
                      ? 'dashboard.inventory.toast.renewed'
                      : 'dashboard.inventory.toast.resubmitted',
                    { name: item.title },
                  ),
                ),
              onError: (error) => toast.error(t(apiErrorKey(error))),
            },
          )
        }
      >
        {t('dashboard.ui.renew')}
      </Button>
    )
  }
  return (
    <Button asChild variant="secondary" size="sm">
      <Link to={`/dashboard/stock?filter=${item.kind === 'low_stock' ? 'low' : 'stale'}`}>
        {t('dashboard.stock.update')}
      </Link>
    </Button>
  )
}

function AttentionCard({ items, className }: { items: NeedsAttentionItem[]; className?: string }) {
  const t = useT()
  const shown = items.slice(0, ATTENTION_SHOWN)
  return (
    <Panel
      className={cn('flex flex-col', className)}
      title={
        <span className="flex flex-wrap items-center gap-2">
          {t('dashboard.ui.attention')}
          {items.length ? (
            <Badge variant="brand" size="sm">
              {items.length}
            </Badge>
          ) : null}
        </span>
      }
      description={t('dashboard.overview.attention.description')}
    >
      {items.length === 0 ? (
        <EmptyState
          variant="plain"
          icon={ShieldCheckIcon}
          titleAs="p"
          title={t('dashboard.overview.attention.empty')}
          body={t('dashboard.overview.attention.emptyBody')}
        />
      ) : (
        <>
          <ul className="divide-y divide-line">
            {shown.map((item) => (
              <li
                key={`${item.kind}-${item.listingId}`}
                className="flex flex-wrap items-start gap-3 px-4 py-4 md:px-6"
              >
                <ListingThumb media={item.thumbnail} type={item.listingType} />
                <div className="flex min-w-0 flex-1 basis-40 flex-col gap-1.5">
                  <Link
                    to={detailHref(item.listingType, item.listingId)}
                    className="w-fit max-w-full rounded-xs text-sm font-semibold text-ink [overflow-wrap:anywhere] hover:underline hover:underline-offset-4"
                  >
                    {item.title}
                  </Link>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs tracking-wide text-ink-3 uppercase">
                      {item.ref}
                    </span>
                    <AttentionBadge item={item} />
                  </div>
                  {item.kind === 'changes_requested' && item.reason ? (
                    <p className="rounded-md bg-warning-50 px-3 py-2 text-sm text-warning-700 ring-1 ring-warning-200 ring-inset [overflow-wrap:anywhere]">
                      {item.reason}
                    </p>
                  ) : null}
                </div>
                <div className="flex w-full justify-end sm:w-auto">
                  <AttentionAction item={item} />
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 md:px-6">
            <span className="text-sm text-ink-3">
              {items.length > ATTENTION_SHOWN
                ? t('dashboard.overview.attention.more', { count: items.length - ATTENTION_SHOWN })
                : null}
            </span>
            <FooterLink to="/dashboard/inventory">{t('dashboard.overview.attention.viewAll')}</FooterLink>
          </div>
        </>
      )}
    </Panel>
  )
}

function EnquiryRow({ enquiry }: { enquiry: SellerEnquiryView }) {
  const t = useT()
  const format = useFormat()
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4 md:px-6">
      <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
        <p className="text-sm font-semibold text-ink [overflow-wrap:anywhere]">
          {enquiry.listingTitle || t('dashboard.enquiries.listingGone')}
        </p>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-3">
          <span className="font-mono text-xs tracking-wide uppercase">{enquiry.listingRef}</span>
          <span aria-hidden="true">·</span>
          <span>{enquiry.buyerName ?? t('dashboard.ui.anonymous')}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={enquiry.lastTapAt} title={format.dateTime(enquiry.lastTapAt)}>
            {format.relative(enquiry.lastTapAt)}
          </time>
        </p>
      </div>
      <ChannelLabel channel={enquiry.channel} taps={enquiry.tapCount} />
      <EnquiryStatusBadge status={enquiry.status} />
    </li>
  )
}

function LatestEnquiries({
  items,
  className,
}: {
  items: SellerEnquiryView[]
  className?: string
}) {
  const t = useT()
  return (
    <Panel
      className={cn('flex flex-col', className)}
      title={t('dashboard.ui.latest')}
      description={t('dashboard.overview.enquiries.description')}
      action={<FooterLink to="/dashboard/enquiries">{t('dashboard.overview.enquiries.viewAll')}</FooterLink>}
    >
      {items.length === 0 ? (
        <EmptyState
          variant="plain"
          icon={InboxIcon}
          titleAs="p"
          title={t('dashboard.overview.enquiries.empty')}
          body={t('dashboard.overview.enquiries.emptyBody')}
        />
      ) : (
        <ul className="divide-y divide-line">
          {items.map((enquiry) => (
            <EnquiryRow key={enquiry.id} enquiry={enquiry} />
          ))}
        </ul>
      )}
      <p className="mt-auto border-t border-line px-4 py-3 text-sm text-ink-3 md:px-6">
        {t('dashboard.enquiries.intent')}
      </p>
    </Panel>
  )
}

interface QuickAction {
  to: string
  icon: LucideIcon
  title: string
  body: string
}

function QuickActions({
  businessId,
  drafts,
  className,
}: {
  businessId?: string
  drafts: number | undefined
  className?: string
}) {
  const t = useT()
  const search = businessId ? `?business=${encodeURIComponent(businessId)}` : ''
  const actions: QuickAction[] = [
    {
      to: `/sell/car${search}`,
      icon: CarFrontIcon,
      title: t('dashboard.overview.quick.addCar'),
      body: t('dashboard.overview.quick.addCarBody'),
    },
    {
      to: `/sell/part${search}`,
      icon: WrenchIcon,
      title: t('dashboard.overview.quick.addPart'),
      body: t('dashboard.overview.quick.addPartBody'),
    },
    {
      to: '/dashboard/drafts',
      icon: FilePenLineIcon,
      title: t('dashboard.overview.quick.drafts'),
      body:
        drafts === undefined || drafts === 0
          ? t('dashboard.overview.quick.noDrafts')
          : t('dashboard.overview.quick.draftsBody', { count: drafts }),
    },
    {
      to: '/dashboard/stock',
      icon: WarehouseIcon,
      title: t('dashboard.overview.quick.stock'),
      body: t('dashboard.overview.quick.stockBody'),
    },
    {
      to: '/dashboard/promotions',
      icon: MegaphoneIcon,
      title: t('dashboard.overview.quick.promote'),
      body: t('dashboard.overview.quick.promoteBody'),
    },
  ]
  return (
    <Panel className={className} title={t('dashboard.overview.quick.title')}>
      <ul className="flex flex-col p-2">
        {actions.map((action) => (
          <li key={action.to}>
            <Link
              to={action.to}
              className="group flex items-center gap-3 rounded-lg px-2 py-3 transition-colors duration-100 hover:bg-surface-2 md:px-4"
            >
              <FeaturedIcon icon={action.icon} theme="modern" size="md" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-semibold text-ink">{action.title}</span>
                <span className="text-sm text-ink-3">{action.body}</span>
              </span>
              <ChevronRightIcon
                aria-hidden="true"
                strokeWidth={2}
                className="size-5 shrink-0 text-gray-400 transition-colors group-hover:text-ink-3"
              />
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

export default function OverviewPage() {
  const t = useT()
  const business = useBusinessScope()
  const query = useSellerOverview(business?.id)
  const drafts = useDrafts()
  const [period, setPeriod] = useState<ChartPeriod>(30)
  const data = query.data

  return (
    <PortalPage
      title="dashboard.meta.overview"
      description={
        business
          ? t('dashboard.overview.description', { name: business.name })
          : t('dashboard.overview.descriptionPersonal')
      }
      actions={
        business ? (
          <Button asChild variant="secondary">
            <Link to={`/sellers/${business.slug}`}>{t('dashboard.overview.publicProfile')}</Link>
          </Button>
        ) : null
      }
      queries={[query]}
    >
      {data ? (
        <>
          <section aria-labelledby="overview-kpis">
            <h2 id="overview-kpis" className="sr-only">
              {t('dashboard.overview.kpis')}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <KpiTile
                label={t('dashboard.ui.active')}
                icon={PackageIcon}
                value={data.kpis.activeListings.value}
                previous={data.kpis.activeListings.previous}
                footer={<FooterLink to="/dashboard/inventory">{t('dashboard.overview.kpi.inventory')}</FooterLink>}
              />
              <KpiTile
                label={t('dashboard.ui.pending')}
                icon={ClipboardClockIcon}
                value={data.kpis.pendingReview.value}
                previous={data.kpis.pendingReview.previous}
                goodWhen="neutral"
                footer={
                  <FooterLink to="/dashboard/inventory?status=submitted">
                    {t('dashboard.overview.kpi.pending')}
                  </FooterLink>
                }
              />
              <KpiTile
                label={t('dashboard.ui.views')}
                icon={EyeIcon}
                value={data.kpis.views30d.value}
                previous={data.kpis.views30d.previous}
                trend={data.series.map((point) => point.views)}
                footer={<FooterLink to="/dashboard/performance">{t('dashboard.overview.kpi.views')}</FooterLink>}
              />
              <KpiTile
                label={t('dashboard.ui.taps')}
                icon={MousePointerClickIcon}
                value={data.kpis.contactTaps30d.value}
                previous={data.kpis.contactTaps30d.previous}
                trend={data.series.map((point) => point.contactTaps)}
                footer={<FooterLink to="/dashboard/enquiries">{t('dashboard.overview.kpi.taps')}</FooterLink>}
              />
            </div>
          </section>
          <div className="grid min-w-0 gap-6 xl:grid-cols-3">
            <ViewsTapsChart
              className="xl:col-span-2"
              series={data.series}
              period={period}
              onPeriodChange={setPeriod}
              title={t('dashboard.chart.title')}
              description={t('dashboard.chart.description')}
            />
            <AttentionCard items={data.needsAttention} />
          </div>
          <div className="grid min-w-0 gap-6 xl:grid-cols-3">
            <LatestEnquiries className="xl:col-span-2" items={data.latestEnquiries} />
            <QuickActions businessId={business?.id} drafts={drafts.data?.length} />
          </div>
        </>
      ) : null}
    </PortalPage>
  )
}
