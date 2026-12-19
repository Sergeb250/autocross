import { ArrowUpRight, Bookmark, History, Heart, MessagesSquare, Search, Store } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { KpiTile } from '@/components/data'
import { Panel, Tag } from '@/components/data/portal'
import { Skeleton } from '@/components/ui/skeleton'
import { useT, useFormat } from '@/lib/i18n'
import { ROLE_HOME } from '@/config/demo'
import {
  useEnquiryHistory,
  useFavorites,
  useSavedSearches,
  useMarkSavedSearchViewed,
  useRecentlyViewed,
} from '@/services/queries'
import type { Role } from '@/types'
import { ListingRow } from './listing-row'
import { RecentSection } from './account-activity'

export function BuyerOverview({ role, name }: { role: Role; name: string }) {
  const t = useT(),
    format = useFormat()
  const favorites = useFavorites(),
    saved = useSavedSearches(),
    enquiries = useEnquiryHistory(),
    recent = useRecentlyViewed(6)
  const mark = useMarkSavedSearchViewed()
  const favLink =
    favorites.data?.[0]?.listingType === 'part' ? '/favorites?tab=parts' : '/favorites'
  const metrics = [
    [t('nav.favorites'), favorites.data?.length, Heart, favLink],
    [t('nav.savedSearches'), saved.data?.length, Bookmark, '/saved-searches'],
    [t('shell.accountNav.enquiries'), enquiries.data?.length, MessagesSquare, '/account/enquiries'],
    [t('market.recent'), recent.data?.length, History, '/account/recently-viewed'],
  ] as const
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-card bg-ink p-5 text-surface sm:px-7 sm:py-6">
        <div className="min-w-0">
          <p className="text-badge tracking-badge text-gold uppercase">{t(`enums.role.${role}`)}</p>
          <h2 className="mt-1 truncate text-h2">
            {t('market.welcome', { name: name.split(' ')[0] ?? name })}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="secondary" size="sm">
            <Link to="/marketplace">
              <Search />
              {t('market.title')}
            </Link>
          </Button>
          <Button
            asChild
            size="sm"
            className="border-gold bg-gold text-ink hover:border-gold-soft hover:bg-gold-soft"
          >
            <Link to={role === 'buyer' ? '/sell' : ROLE_HOME[role]}>
              <Store />
              {role === 'buyer' ? t('nav.sell') : t('market.workspace')}
            </Link>
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map(([label, count, Icon, to]) => (
          <Link key={to} className="group min-w-0 rounded-card" to={to}>
            <KpiTile
              label={label}
              value={count ?? '–'}
              icon={Icon}
              className="h-full p-3 transition group-hover:border-gold sm:p-5"
            />
          </Link>
        ))}
      </div>
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel
          title={t('market.shortlist')}
          action={
            <Link className="text-small font-semibold text-gold-ink hover:underline" to={favLink}>
              {t('common.seeAll')}
            </Link>
          }
        >
          <div className="flex flex-col gap-1 p-2 sm:p-3">
            {favorites.isPending ? (
              <Skeleton className="h-24" />
            ) : favorites.isError ? (
              <Button variant="text" onClick={() => favorites.refetch()}>
                {t('common.retry')}
              </Button>
            ) : !favorites.data.length ? (
              <Button variant="text" asChild>
                <Link to="/marketplace">
                  {t('market.explore')}
                  <ArrowUpRight />
                </Link>
              </Button>
            ) : (
              favorites.data
                .slice(0, 3)
                .map((x) => (
                  <ListingRow
                    key={x.listingId}
                    item={x.listing}
                    fallbackTitle=""
                    meta={x.listing.listing.location.district}
                  />
                ))
            )}
          </div>
        </Panel>
        <Panel
          title={t('nav.savedSearches')}
          action={
            <Link
              to="/saved-searches"
              className="text-small font-semibold text-gold-ink hover:underline"
            >
              {t('common.seeAll')}
            </Link>
          }
        >
          <div className="divide-y">
            {saved.isPending ? (
              <Skeleton className="m-3 h-24" />
            ) : saved.isError ? (
              <Button variant="text" onClick={() => saved.refetch()}>
                {t('common.retry')}
              </Button>
            ) : !saved.data.length ? (
              <Button asChild variant="text" className="m-3">
                <Link to="/marketplace">
                  {t('market.explore')}
                  <ArrowUpRight />
                </Link>
              </Button>
            ) : (
              saved.data.slice(0, 3).map((x) => (
                <Link
                  key={x.id}
                  to={x.href}
                  onClick={() => mark.mutate(x.id)}
                  className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-surface-2"
                >
                  <Search aria-hidden className="size-5 shrink-0 text-gold-ink" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{x.label}</span>
                    <span className="text-small text-muted">
                      {t('market.matches', { count: format.number(x.totalCount) })}
                      {x.alertEnabled ? ' · ' + t('market.notify') : ''}
                    </span>
                  </span>
                  {x.newMatchCount > 0 && (
                    <Tag tone="positive">+{format.number(x.newMatchCount)}</Tag>
                  )}
                  <ArrowUpRight aria-hidden className="size-4 shrink-0 text-muted" />
                </Link>
              ))
            )}
          </div>
        </Panel>
      </div>
      <RecentSection />
    </>
  )
}
