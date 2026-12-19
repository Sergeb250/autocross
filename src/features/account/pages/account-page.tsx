import {
  ArrowUpRightIcon,
  BellIcon,
  BookmarkIcon,
  CarFrontIcon,
  ChevronRightIcon,
  CircleHelpIcon,
  FlaskConicalIcon,
  HeartIcon,
  HistoryIcon,
  LayoutDashboardIcon,
  LifeBuoyIcon,
  MessageSquareIcon,
  SearchIcon,
  ShieldCheckIcon,
  StoreIcon,
  UserRoundIcon,
  WrenchIcon,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { FeaturedIcon, KpiTile } from '@/components/data'
import { useSearchNames } from '@/components/filters'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useFormat, useI18n, useT } from '@/lib/i18n'
import { isSeller } from '@/lib/permissions'
import { usePageTitle } from '@/lib/use-page-title'
import { cn } from '@/lib/utils'
import { apiErrorKey } from '@/services/api'
import {
  useEnquiryHistory,
  useFavoriteIds,
  useFavorites,
  useMarkSavedSearchViewed,
  useNotifications,
  useRecentlyViewed,
  useSavedSearches,
  useSession,
  useUpdateProfile,
} from '@/services/queries'
import { useAppStore } from '@/store/app-store'
import type { Locale, Role } from '@/types'
import { AccountCard, CardBody, SeeAllLink } from '../components/account-card'
import { LanguageChoice } from '../components/language-choice'
import { ListingRow } from '../components/listing-row'
import { AccountBenefits, AccountPageShell, SignInActions } from '../components/page-shell'
import { ENQUIRY_STATUS_BADGE } from '../lib/enquiry'
import { useGreeting } from '../lib/greeting'
import { searchFilterLabels } from '../lib/search-summary'
import { useIsDesktop } from '../lib/use-media-query'

const PREVIEW = 4

/**
 * /account: the buyer dashboard (Untitled UI): greeting, four metric cards that open their pages,
 * saved listings, saved searches with new matches, recently viewed, latest enquiries and a
 * "Start selling" card. Visitors get what an account adds, the language, help and the demo tools.
 */
export default function AccountPage() {
  const t = useT()
  usePageTitle(t('shell.accountNav.title'))
  const role = useAppStore((s) => s.session.role)
  return role === 'visitor' ? <VisitorOverview /> : <SignedInOverview role={role} />
}

function SignedInOverview({ role }: { role: Role }) {
  const t = useT()
  const session = useSession()
  const greeting = useGreeting(session.data?.current?.user.name)

  return (
    <AccountPageShell
      title={greeting}
      description={t('account.overview.intro')}
      actions={
        <Button asChild variant="secondary">
          <Link to="/marketplace">
            <SearchIcon aria-hidden="true" />
            {t('account.overview.browse')}
          </Link>
        </Button>
      }
    >
      <div className="flex min-w-0 flex-col gap-6 md:gap-8">
        <OverviewMetrics />
        <div className="grid min-w-0 items-start gap-6 xl:grid-cols-2">
          <SavedListingsCard />
          <SavedSearchesCard />
          <RecentCard />
          <EnquiriesCard />
        </div>
        {role === 'buyer' ? (
          <ActionCard
            icon={StoreIcon}
            title={t('account.overview.sell.title')}
            body={t('account.overview.sell.body')}
            cta={t('account.overview.sell.cta')}
            to="/sell"
          />
        ) : isSeller(role) ? (
          <ActionCard
            icon={LayoutDashboardIcon}
            title={t('account.overview.seller.title')}
            body={t('account.overview.seller.body')}
            cta={t('account.overview.seller.cta')}
            to="/dashboard"
          />
        ) : null}
      </div>
    </AccountPageShell>
  )
}

// ---- metrics -------------------------------------------------------------------------------------

function OverviewMetrics() {
  const t = useT()
  const format = useFormat()
  const isDesktop = useIsDesktop()
  const ids = useFavoriteIds()
  const searches = useSavedSearches()
  const enquiries = useEnquiryHistory()
  const notifications = useNotifications()
  const newMatches = searches.data?.reduce((sum, s) => sum + s.newMatchCount, 0) ?? 0

  const tiles: {
    key: 'favorites' | 'savedSearches' | 'enquiries' | 'unread'
    to: string
    icon: LucideIcon
    value: number | undefined
    loading: boolean
    badge?: ReactNode
  }[] = [
    {
      key: 'favorites',
      to: '/account/favorites',
      icon: HeartIcon,
      value: ids.data?.length,
      loading: ids.isPending,
    },
    {
      key: 'savedSearches',
      to: '/account/saved-searches',
      icon: BookmarkIcon,
      value: searches.data?.length,
      loading: searches.isPending,
      badge:
        newMatches > 0 ? (
          <Badge variant="brand" size="sm" dot className="tabular-nums">
            {t('account.overview.newShort', { count: newMatches })}
          </Badge>
        ) : undefined,
    },
    {
      key: 'enquiries',
      to: '/account/enquiries',
      icon: MessageSquareIcon,
      value: enquiries.data?.length,
      loading: enquiries.isPending,
    },
    {
      key: 'unread',
      to: '/account/notifications',
      icon: BellIcon,
      value: notifications.data?.unreadCount,
      loading: notifications.isPending,
    },
  ]

  return (
    <section aria-labelledby="overview-summary">
      <h2 id="overview-summary" className="sr-only">
        {t('account.overview.kpiLabel')}
      </h2>
      <ul className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {tiles.map((tile) => (
          <li key={tile.key} className="flex min-w-0">
            <Link
              to={tile.to}
              className="group flex w-full min-w-0 rounded-card focus-visible:outline-offset-2"
            >
              <KpiTile
                label={t(`account.overview.kpi.${tile.key}`)}
                value={tile.value === undefined ? '–' : format.number(tile.value)}
                loading={tile.loading}
                icon={isDesktop ? tile.icon : undefined}
                action={
                  tile.badge ?? (
                    <ArrowUpRightIcon
                      aria-hidden="true"
                      className="size-5 shrink-0 text-gray-400 transition-colors duration-100 group-hover:text-ink-3"
                    />
                  )
                }
                className="w-full gap-3 p-4 transition-[border-color,box-shadow] duration-100 group-hover:border-line-strong group-hover:shadow-sm md:gap-5 md:p-6 [&_h3]:[overflow-wrap:anywhere]"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

// ---- cards ---------------------------------------------------------------------------------------

function SavedListingsCard() {
  const t = useT()
  const format = useFormat()
  const favorites = useFavorites()
  const items = favorites.data ?? []

  return (
    <AccountCard
      title={t('account.overview.savedListings.title')}
      count={favorites.data?.length}
      action={<SeeAllLink to="/account/favorites" />}
    >
      <CardBody
        query={favorites}
        isEmpty={items.length === 0}
        empty={{
          icon: HeartIcon,
          title: t('account.favorites.emptyCarsTitle'),
          body: t('account.overview.savedListings.empty'),
          actions: (
            <Button asChild variant="secondary" size="sm">
              <Link to="/cars">{t('account.favorites.browseCars')}</Link>
            </Button>
          ),
        }}
      >
        <ul className="divide-y divide-line">
          {items.slice(0, PREVIEW).map((favorite) => (
            <li key={`${favorite.listingType}:${favorite.listingId}`}>
              <ListingRow
                item={favorite.listing}
                fallbackTitle=""
                meta={[
                  favorite.listing.listing.location.district,
                  t('account.overview.savedListings.added', {
                    when: format.relative(favorite.createdAt),
                  }),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              />
            </li>
          ))}
        </ul>
      </CardBody>
    </AccountCard>
  )
}

function SavedSearchesCard() {
  const t = useT()
  const format = useFormat()
  const names = useSearchNames()
  const searches = useSavedSearches()
  const markViewed = useMarkSavedSearchViewed()
  const items = searches.data ?? []

  return (
    <AccountCard
      title={t('account.overview.savedSearches.title')}
      count={searches.data?.length}
      action={<SeeAllLink to="/account/saved-searches" />}
    >
      <CardBody
        query={searches}
        thumb={false}
        isEmpty={items.length === 0}
        empty={{
          icon: BookmarkIcon,
          title: t('account.savedSearches.emptyTitle'),
          body: t('account.overview.savedSearches.empty'),
          actions: (
            <Button asChild variant="secondary" size="sm">
              <Link to="/cars">{t('account.favorites.browseCars')}</Link>
            </Button>
          ),
        }}
      >
        <ul className="divide-y divide-line">
          {items.slice(0, PREVIEW).map((search) => {
            const filters = searchFilterLabels(search.category, search.query, names, t, format)
            return (
              <li key={search.id} className="flex min-w-0 items-center gap-3 px-4 py-3 md:px-6">
                <FeaturedIcon
                  icon={search.category === 'car' ? CarFrontIcon : WrenchIcon}
                  size="sm"
                  className="max-sm:hidden"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                    <p className="min-w-0 truncate text-sm font-semibold text-ink">
                      {search.label}
                    </p>
                    {search.newMatchCount > 0 ? (
                      <Badge variant="brand" size="sm" dot className="tabular-nums">
                        {t('account.savedSearches.newMatches', { count: search.newMatchCount })}
                      </Badge>
                    ) : null}
                  </div>
                  <p className="truncate text-sm text-ink-3">
                    {filters.length > 0 ? filters.join(' · ') : t('account.savedSearches.noFilters')}
                  </p>
                </div>
                <Button asChild variant="secondary" size="sm" className="shrink-0">
                  <Link
                    to={search.href}
                    aria-label={t('account.savedSearches.runLabel', { label: search.label })}
                    onClick={() => markViewed.mutate(search.id)}
                  >
                    {t('account.savedSearches.run')}
                  </Link>
                </Button>
              </li>
            )
          })}
        </ul>
      </CardBody>
    </AccountCard>
  )
}

function RecentCard() {
  const t = useT()
  const format = useFormat()
  const recent = useRecentlyViewed(PREVIEW)
  const items = recent.data ?? []

  return (
    <AccountCard
      title={t('account.overview.recent.title')}
      action={<SeeAllLink to="/account/recently-viewed" />}
    >
      <CardBody
        query={recent}
        isEmpty={items.length === 0}
        empty={{
          icon: HistoryIcon,
          title: t('account.recent.emptyTitle'),
          body: t('account.overview.recent.empty'),
        }}
      >
        <ul className="divide-y divide-line">
          {items.map((row) => (
            <li key={`${row.listingType}:${row.listingId}`}>
              <ListingRow
                item={row.listing}
                fallbackTitle=""
                meta={t('account.recent.viewed', { when: format.relative(row.viewedAt) })}
              />
            </li>
          ))}
        </ul>
      </CardBody>
    </AccountCard>
  )
}

function EnquiriesCard() {
  const t = useT()
  const format = useFormat()
  const history = useEnquiryHistory()
  const items = history.data ?? []

  return (
    <AccountCard
      title={t('account.overview.enquiries.title')}
      count={history.data?.length}
      action={<SeeAllLink to="/account/enquiries" />}
    >
      <CardBody
        query={history}
        isEmpty={items.length === 0}
        empty={{
          icon: MessageSquareIcon,
          title: t('account.enquiries.emptyTitle'),
          body: t('account.overview.enquiries.empty'),
        }}
      >
        <ul className="divide-y divide-line">
          {items.slice(0, PREVIEW).map((row) => (
            <li key={row.id}>
              <ListingRow
                item={row.listing}
                fallbackTitle={row.listingTitle || t('account.enquiries.unavailable')}
                meta={[
                  row.sellerName,
                  t(`enums.enquiryChannel.${row.channel}`),
                  format.relative(row.lastTapAt),
                ].join(' · ')}
                trailing={
                  <Badge variant={ENQUIRY_STATUS_BADGE[row.status]} size="sm" className="shrink-0">
                    {t(`enums.enquiryStatus.${row.status}`)}
                  </Badge>
                }
              />
            </li>
          ))}
        </ul>
      </CardBody>
    </AccountCard>
  )
}

function ActionCard({
  icon,
  title,
  body,
  cta,
  to,
}: {
  icon: LucideIcon
  title: string
  body: string
  cta: string
  to: string
}) {
  return (
    <section className="flex min-w-0 flex-col gap-5 rounded-card border border-line bg-surface p-5 shadow-xs md:flex-row md:items-center md:gap-6 md:p-6">
      <FeaturedIcon icon={icon} theme="modern" size="lg" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
        <p className="text-sm text-ink-3">{body}</p>
      </div>
      <Button asChild className="shrink-0 max-md:w-full">
        <Link to={to}>{cta}</Link>
      </Button>
    </section>
  )
}

// ---- visitors ------------------------------------------------------------------------------------

function VisitorOverview() {
  const t = useT()
  return (
    <AccountPageShell title={t('shell.accountNav.title')}>
      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,22.5rem)]">
        <section
          aria-labelledby="visitor-title"
          className="flex min-w-0 flex-col gap-6 rounded-card border border-line bg-surface p-5 shadow-xs md:p-8"
        >
          <FeaturedIcon icon={UserRoundIcon} theme="modern" size="lg" />
          <div className="flex flex-col gap-2">
            <h2 id="visitor-title" className="text-xl font-semibold text-ink">
              {t('account.overview.visitor.title')}
            </h2>
            <p className="max-w-xl text-md text-ink-3">{t('account.overview.visitor.body')}</p>
          </div>
          <AccountBenefits />
          <SignInActions className="border-t border-line pt-6" />
        </section>
        <div className="flex min-w-0 flex-col gap-6">
          <VisitorLanguageCard />
          <AccountCard title={t('account.overview.visitor.helpTitle')}>
            <ul className="divide-y divide-line">
              <LinkRow to="/help" icon={CircleHelpIcon} label={t('account.overview.visitor.help')} />
              <LinkRow
                to="/contact"
                icon={LifeBuoyIcon}
                label={t('account.overview.visitor.contact')}
              />
              <LinkRow
                to="/safety"
                icon={ShieldCheckIcon}
                label={t('account.overview.visitor.safety')}
              />
            </ul>
          </AccountCard>
          <AccountCard
            title={t('account.overview.visitor.demoTitle')}
            description={t('account.overview.visitor.demoBody')}
          >
            <ul>
              <LinkRow
                to="/account/demo"
                icon={FlaskConicalIcon}
                label={t('account.overview.visitor.demoLink')}
              />
            </ul>
          </AccountCard>
        </div>
      </div>
    </AccountPageShell>
  )
}

function VisitorLanguageCard() {
  const { t, locale, setLocale } = useI18n()
  const role = useAppStore((s) => s.session.role)
  const update = useUpdateProfile()

  const change = (next: Locale) => {
    setLocale(next)
    if (role === 'visitor') return
    update.mutate(
      { preferredLanguage: next },
      { onError: (error) => toast.error(t(apiErrorKey(error))) },
    )
  }

  return (
    <AccountCard
      title={t('account.overview.visitor.languageTitle')}
      description={t('account.overview.visitor.languageBody')}
    >
      <div className="p-4 md:p-6">
        <LanguageChoice
          value={locale}
          onValueChange={change}
          label={t('account.overview.visitor.languageTitle')}
        />
      </div>
    </AccountCard>
  )
}

function LinkRow({ to, icon, label }: { to: string; icon: LucideIcon; label: string }) {
  return (
    <li>
      <Link
        to={to}
        className={cn(
          'group flex min-h-14 items-center gap-3 px-4 py-3 text-sm font-semibold text-ink-2 transition-colors duration-100 md:px-6',
          'hover:bg-surface-2 hover:text-ink focus-visible:-outline-offset-2',
        )}
      >
        <FeaturedIcon icon={icon} size="sm" />
        <span className="min-w-0 flex-1">{label}</span>
        <ChevronRightIcon
          aria-hidden="true"
          className="size-5 shrink-0 text-gray-400 transition-transform duration-150 group-hover:translate-x-0.5"
        />
      </Link>
    </li>
  )
}
