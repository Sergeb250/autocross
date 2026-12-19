import {
  ArrowUpRightIcon,
  BadgeCheckIcon,
  ChevronRightIcon,
  ClipboardCheckIcon,
  FlagIcon,
  MegaphoneIcon,
  MessageSquareTextIcon,
  ScanSearchIcon,
  SendIcon,
  SettingsIcon,
  StoreIcon,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router'
import { ActivityFeed, FeaturedIcon, KpiTile } from '@/components/data'
import { PortalPage } from '@/components/data/portal'
import { ErrorState } from '@/components/feedback/error-state'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useFormat, useT, type TKey } from '@/lib/i18n'
import type { AdminSection } from '@/lib/permissions'
import type { AdminDashboard } from '@/services/admin/types'
import { useAdminDashboard, useAuditLog } from '@/services/queries'
import { useAuditLabels } from '../components/labels'
import { TrendChart } from '../components/trend-chart'
import {initialsOf} from '../components/initials'
import {LockedNotice} from '../components/ui'
import { useAdminAccess } from '../components/use-admin-access'

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

export default function AdminDashboardPage() {
  const t = useT()
  const query = useAdminDashboard()
  const d = query.data
  return (
    <PortalPage
      title="admin.meta.dashboard"
      description={t('admin.dashboard.description')}
      queries={[query]}
    >
      {d ? (
        <>
          <Kpis d={d} />
          <div className="grid min-w-0 gap-6 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
              <TrendChart trend={d.trend} />
            </div>
            <Queues d={d} />
          </div>
          <RecentActivity />
        </>
      ) : null}
    </PortalPage>
  )
}

function OpenLink({ to, name }: { to: string; name: string }) {
  const t = useT()
  return (
    <Button asChild variant="tertiary" size="icon-sm">
      <Link to={to} aria-label={t('admin.dashboard.kpi.open', { name })}>
        <ArrowUpRightIcon aria-hidden="true" />
      </Link>
    </Button>
  )
}

function Kpis({ d }: { d: AdminDashboard }) {
  const t = useT()
  const published = d.trend.map((point) => point.published)
  const lastWeek = sum(published.slice(-7))
  const weekBefore = sum(published.slice(-14, -7))
  const plateChecks = d.plateChecks.awaitingSeller + d.plateChecks.resubmitted
  return (
    <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <KpiTile
        label={t('admin.dashboard.kpi.pendingReview')}
        value={d.pendingReview}
        icon={ClipboardCheckIcon}
        action={<OpenLink to="/admin/review" name={t('admin.meta.review')} />}
      />
      <KpiTile
        label={t('admin.dashboard.kpi.plateChecks')}
        value={plateChecks}
        icon={ScanSearchIcon}
        action={<OpenLink to="/admin/returns" name={t('admin.meta.returns')} />}
      />
      <KpiTile
        label={t('admin.dashboard.kpi.openReports')}
        value={d.openReports}
        icon={FlagIcon}
        action={<OpenLink to="/admin/reports" name={t('admin.meta.reports')} />}
      />
      <KpiTile
        label={t('admin.dashboard.kpi.pendingVerification')}
        value={d.pendingVerification}
        icon={BadgeCheckIcon}
        action={<OpenLink to="/admin/verification" name={t('admin.meta.verification')} />}
      />
      <KpiTile
        label={t('admin.dashboard.kpi.publishedWeek')}
        value={lastWeek}
        previous={weekBefore}
        periodLabel={t('admin.dashboard.kpi.vsPreviousWeek')}
        trend={published.slice(-14)}
        icon={SendIcon}
      />
      <KpiTile
        label={t('admin.dashboard.kpi.activeSellers')}
        value={d.activeSellers}
        icon={StoreIcon}
        action={<OpenLink to="/admin/businesses" name={t('admin.meta.businesses')} />}
      />
    </div>
  )
}

interface QueueRow {
  section: AdminSection
  to: string
  icon: LucideIcon
  title: TKey
  sub: TKey
  count: number
}

function Queues({ d }: { d: AdminDashboard }) {
  const t = useT()
  const access = useAdminAccess()
  const rows: QueueRow[] = [
    {
      section: 'review',
      to: '/admin/review',
      icon: ClipboardCheckIcon,
      title: 'admin.meta.review',
      sub: 'admin.dashboard.queues.review',
      count: d.pendingReview,
    },
    {
      section: 'returns',
      to: '/admin/returns',
      icon: ScanSearchIcon,
      title: 'admin.meta.returns',
      sub: 'admin.dashboard.queues.returns',
      count: d.plateChecks.awaitingSeller + d.plateChecks.resubmitted,
    },
    {
      section: 'reports',
      to: '/admin/reports',
      icon: FlagIcon,
      title: 'admin.meta.reports',
      sub: 'admin.dashboard.queues.reports',
      count: d.openReports,
    },
    {
      section: 'verification',
      to: '/admin/verification',
      icon: BadgeCheckIcon,
      title: 'admin.meta.verification',
      sub: 'admin.dashboard.queues.verification',
      count: d.pendingVerification,
    },
    {
      section: 'promotions',
      to: '/admin/promotions',
      icon: MegaphoneIcon,
      title: 'admin.meta.promotions',
      sub: 'admin.dashboard.queues.promotions',
      count: d.pendingPromotions,
    },
    {
      section: 'reports',
      to: '/admin/reports?tab=reviews',
      icon: MessageSquareTextIcon,
      title: 'admin.dashboard.queues.sellerReviewsTitle',
      sub: 'admin.dashboard.queues.sellerReviews',
      count: d.pendingReviews,
    },
  ]
  return (
    <section
      aria-labelledby="admin-queues-title"
      className="flex min-w-0 flex-col overflow-hidden rounded-card border border-line bg-surface shadow-xs"
    >
      <header className="border-b border-line px-5 py-5 md:px-6">
        <h2 id="admin-queues-title" className="text-lg font-semibold text-ink">
          {t('admin.dashboard.queues.title')}
        </h2>
        <p className="text-sm text-ink-3">{t('admin.dashboard.queues.description')}</p>
      </header>
      <ul className="divide-y divide-line">
        {rows
          .filter((row) => access.canOpen(row.section))
          .map((row) => (
            <li key={row.to}>
              <Link
                to={row.to}
                className="flex min-h-11 items-center gap-3 px-5 py-3.5 transition-colors duration-100 hover:bg-surface-2 md:px-6"
              >
                <FeaturedIcon icon={row.icon} theme="modern" size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink">{t(row.title)}</span>
                  <span className="block text-sm text-ink-3">
                    {row.count > 0 ? t(row.sub) : t('admin.dashboard.queues.clear')}
                  </span>
                </span>
                <Badge variant={row.count > 0 ? 'warning' : 'gray'} size="sm" className="tabular-nums">
                  {row.count}
                </Badge>
                <ChevronRightIcon aria-hidden="true" className="size-4 shrink-0 text-gray-400" />
              </Link>
            </li>
          ))}
      </ul>
    </section>
  )
}

function RecentActivity() {
  const t = useT()
  const f = useFormat()
  const labels = useAuditLabels()
  const access = useAdminAccess()
  const allowed = access.can('audit.view')
  const query = useAuditLog({ page: 1 }, access.ready && allowed)
  const rows = (query.data?.data ?? []).slice(0, 8)

  return (
    <section
      aria-labelledby="admin-activity-title"
      className="flex min-w-0 flex-col gap-5 rounded-card border border-line bg-surface p-5 shadow-xs md:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="admin-activity-title" className="text-lg font-semibold text-ink">
            {t('admin.dashboard.activity.title')}
          </h2>
          <p className="text-sm text-ink-3">{t('admin.dashboard.activity.description')}</p>
        </div>
        {allowed ? (
          <Button asChild variant="secondary" size="sm">
            <Link to="/admin/audit">{t('admin.dashboard.activity.viewAll')}</Link>
          </Button>
        ) : null}
      </div>
      {!allowed ? (
        <LockedNotice>{t('admin.dashboard.activity.locked')}</LockedNotice>
      ) : query.isError ? (
        <ErrorState variant="plain" titleAs="p" onRetry={() => void query.refetch()} />
      ) : !query.data ? (
        <div role="status" aria-label={t('common.loading')} className="flex flex-col gap-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : rows.length === 0 ? (
        <p className="text-sm text-ink-3">{t('admin.dashboard.activity.empty')}</p>
      ) : (
        <ActivityFeed
          items={rows.map((row) => ({
            id: row.id,
            leading:
              row.actor.kind === 'system' ? (
                <FeaturedIcon icon={SettingsIcon} theme="modern" size="md" />
              ) : (
                <Avatar size="md">
                  <AvatarFallback>{initialsOf(labels.actorName(row.actor))}</AvatarFallback>
                </Avatar>
              ),
            title: labels.actorName(row.actor),
            time: f.relative(row.createdAt),
            body: (
              <>
                <span className="block">
                  <span className="font-medium text-ink-2">{labels.action(row.action)}</span>
                  {' · '}
                  {row.targetType === 'translation' ? row.targetId : labels.target(row)}
                </span>
                {row.reason ? (
                  <span className="mt-0.5 block line-clamp-2 [overflow-wrap:anywhere]">
                    “{row.reason}”
                  </span>
                ) : null}
              </>
            ),
          }))}
        />
      )}
    </section>
  )
}
