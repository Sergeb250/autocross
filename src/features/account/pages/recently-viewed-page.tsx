import { HistoryIcon, InfoIcon } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { FavoriteButton, PriceTag } from '@/components/listing'
import { Button } from '@/components/ui/button'
import { nowMs } from '@/lib/clock'
import { kigaliDateKey } from '@/lib/dates'
import { useFormat, useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { useRecentlyViewed } from '@/services/queries'
import type { RecentlyViewedView } from '@/services/types'
import { useAppStore } from '@/store/app-store'
import { AccountCard, RowsSkeleton } from '../components/account-card'
import { effectivePrice } from '../lib/listing-label'
import { ListingRow } from '../components/listing-row'
import { AccountPageShell, InfoNote } from '../components/page-shell'

/** The service keeps the last 20 listings per account (or per device for visitors). */
const LIMIT = 20
const DAY_MS = 24 * 60 * 60 * 1000

type Group = 'today' | 'yesterday' | 'earlier'

function groupOf(viewedAt: string, today: string, yesterday: string): Group {
  const day = kigaliDateKey(viewedAt)
  if (day === today) return 'today'
  if (day === yesterday) return 'yesterday'
  return 'earlier'
}

/** /account/recently-viewed: listings opened on this account or device, grouped by Kigali day. */
export default function RecentlyViewedPage() {
  const t = useT()
  usePageTitle(t('shell.accountNav.recentlyViewed'))
  const role = useAppStore((s) => s.session.role)
  const recent = useRecentlyViewed(LIMIT)
  const items = recent.data ?? []

  const now = nowMs()
  const today = kigaliDateKey(now)
  const yesterday = kigaliDateKey(now - DAY_MS)
  const groups: { key: Group; rows: RecentlyViewedView[] }[] = (
    ['today', 'yesterday', 'earlier'] as const
  )
    .map((key) => ({
      key,
      rows: items.filter((row) => groupOf(row.viewedAt, today, yesterday) === key),
    }))
    .filter((group) => group.rows.length > 0)

  return (
    <AccountPageShell
      title={t('shell.accountNav.recentlyViewed')}
      description={t('account.recent.intro')}
    >
      <div className="flex min-w-0 flex-col gap-6">
        {role === 'visitor' ? (
          <InfoNote icon={InfoIcon}>
            <p>{t('account.recent.deviceNote')}</p>
          </InfoNote>
        ) : null}
        {recent.isPending ? (
          <AccountCard title={t('account.recent.groups.today')}>
            <RowsSkeleton rows={4} />
          </AccountCard>
        ) : recent.isError ? (
          <ErrorState onRetry={() => recent.refetch()} retrying={recent.isFetching} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={HistoryIcon}
            title={t('account.recent.emptyTitle')}
            body={t('account.recent.emptyBody')}
            actions={
              <>
                <Button asChild>
                  <Link to="/cars">{t('account.favorites.browseCars')}</Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link to="/parts">{t('account.favorites.browseParts')}</Link>
                </Button>
              </>
            }
          />
        ) : (
          groups.map((group) => (
            <AccountCard
              key={group.key}
              title={t(`account.recent.groups.${group.key}`)}
              count={group.rows.length}
            >
              <ul className="divide-y divide-line">
                {group.rows.map((row) => (
                  <li key={`${row.listingType}:${row.listingId}`}>
                    <RecentRow row={row} />
                  </li>
                ))}
              </ul>
            </AccountCard>
          ))
        )}
      </div>
    </AccountPageShell>
  )
}

function RecentRow({ row }: { row: RecentlyViewedView }) {
  const t = useT()
  const format = useFormat()
  const district = row.listing.listing.location.district
  const price = effectivePrice(row.listing)
  return (
    <ListingRow
      item={row.listing}
      fallbackTitle=""
      meta={
        <>
          <span className="font-semibold text-ink-2 tabular-nums sm:hidden">
            {format.money(price, { compact: true })}
            {' · '}
          </span>
          {[district, t('account.recent.viewed', { when: format.relative(row.viewedAt) })]
            .filter(Boolean)
            .join(' · ')}
        </>
      }
      trailing={
        <div className="flex shrink-0 items-center gap-3">
          <PriceTag price={price} compact size="sm" align="end" className="max-sm:hidden" />
          <FavoriteButton
            listingType={row.listingType}
            listingId={row.listingId}
            className="relative z-10"
          />
        </div>
      }
    />
  )
}
