import { MenuIcon, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { LanguageSwitch } from '@/components/brand/language-switch'
import { Wordmark } from '@/components/brand/wordmark'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { StableText } from '@/components/ui/stable-label'
import { useT, type TKey } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { AccountMenu, type ShellUser } from './account-menu'
import { NavigationProgress } from './navigation-progress'
import { NotificationsBell } from './notifications-bell'
import { PageContent, SkipLink } from './skip-link'

export interface PortalNavItem {
  to: string
  label: TKey
  icon: LucideIcon
  /** match the path exactly (the index page of the portal) */
  end?: boolean
  /** key into PortalShellProps.counts for a count badge ("review": 4) */
  countKey?: string
  /** heading of the group this link belongs to; consecutive links with the same section group */
  section?: TKey
}

export interface PortalShellProps {
  /** sidebar caption and sheet title: "Seller dashboard" or "Admin" */
  title: string
  nav: PortalNavItem[]
  /** count badges by countKey (pending review, open reports…). Filled by the services wiring. */
  counts?: Partial<Record<string, number>>
  /** business switcher under the wordmark (dealers and shops with several businesses) */
  switcher?: ReactNode
  /** main action in the top bar, e.g. the "New listing" menu */
  primaryAction?: ReactNode
  unreadNotifications?: number
  notificationsContent?: ReactNode
  user?: ShellUser
  accountMenuItems?: ReactNode
  children: ReactNode
}

/** Groups consecutive nav items by their `section`. */
function groupNav(nav: PortalNavItem[]) {
  const groups: { section?: TKey; items: PortalNavItem[] }[] = []
  for (const item of nav) {
    const last = groups[groups.length - 1]
    if (last && last.section === item.section) last.items.push(item)
    else groups.push({ section: item.section, items: [item] })
  }
  return groups
}

// Original Untitled UI dashboard exports retain their intrinsic SVG dimensions.
const navAssets: Record<string, string> = {
  '/dashboard': 'BarChartSquare02',
  '/admin': 'BarChartSquare02',
  '/dashboard/inventory': 'Rows01',
  '/admin/catalogue': 'Rows01',
  '/admin/review': 'CheckDone01',
  '/dashboard/performance': 'PieChart03',
  '/admin/users': 'Users01',
  '/dashboard/team': 'Users01',
  '/admin/access': 'Users01',
  '/account/settings': 'Settings01',
  '/admin/settings': 'Settings01',
  '/help': 'LifeBuoy01',
}
function PortalNav({
  nav,
  counts,
  onNavigate,
}: {
  nav: PortalNavItem[]
  counts?: Partial<Record<string, number>>
  onNavigate?: () => void
}) {
  const t = useT()
  return (
    <div className="flex flex-col gap-5">
      {groupNav(nav).map((group, index) => (
        <div key={group.section ?? `group-${index}`} className="flex flex-col gap-1">
          {group.section ? (
            <p className="px-3 pb-1 text-xs font-semibold text-muted">{t(group.section)}</p>
          ) : null}
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const Icon = item.icon
              const asset = navAssets[item.to]
              const count = item.countKey ? counts?.[item.countKey] : undefined
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        'group/portal-link relative flex h-9 items-center gap-3 rounded-md px-2 text-sm font-semibold',
                        'transition-colors duration-100 ease-linear',
                        isActive
                          ? 'bg-surface-2 text-ink'
                          : 'text-ink-2 hover:bg-surface-2 hover:text-ink',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {asset ? (
                          <img alt="" className="shrink-0" src={`/untitled-ui/${asset}.svg`} />
                        ) : (
                          <Icon
                            aria-hidden="true"
                            strokeWidth={2}
                            className={cn(
                              'size-5 shrink-0 transition-colors',
                              isActive
                                ? 'text-gold-600'
                                : 'text-gray-400 group-hover/portal-link:text-gray-500',
                            )}
                          />
                        )}
                        <span className="min-w-0 flex-1 truncate">
                          <StableText>{t(item.label)}</StableText>
                        </span>
                        {count ? (
                          <Badge
                            variant={isActive ? 'brand' : 'gray'}
                            size="sm"
                            className="tabular-nums"
                          >
                            {count > 99 ? '99+' : count}
                          </Badge>
                        ) : null}
                      </>
                    )}
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}

function MarketplaceLink({ onNavigate }: { onNavigate?: () => void }) {
  const t = useT()
  return (
    <Link
      to="/"
      onClick={onNavigate}
      className="flex h-9 items-center gap-3 rounded-md px-2 text-sm font-semibold text-ink-2 transition-colors duration-100 ease-linear hover:bg-surface-2 hover:text-ink"
    >
      <img alt="" src="/untitled-ui/HomeLine.svg" />
      {t('shell.portal.viewSite')}
    </Link>
  )
}

function PortalBrand({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-start gap-2 px-1">
      <Wordmark size="sm" className="self-start" />
      <Badge variant="brand" size="sm" shape="badge">
        {title}
      </Badge>
    </div>
  )
}

/**
 * Seller, admin and owner portal frame (Untitled UI sidebar navigation). Desktop (≥1024): a 280px
 * white sidebar with the wordmark, portal badge, optional switcher, sectioned links with count
 * badges and a gold icon on the current page, and a link back to the marketplace; a mobile top bar
 * carries the primary action, notifications, language and the account menu. Phones and tablets: the
 * same links in a slide-out sheet.
 */
function PortalShell({
  title,
  nav,
  counts,
  switcher,
  primaryAction,
  unreadNotifications,
  notificationsContent,
  user,
  accountMenuItems,
  children,
}: PortalShellProps) {
  const t = useT()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  const { pathname } = useLocation()
  const overview = pathname === '/dashboard' || pathname === '/admin'
  const [search, setSearch] = useState('')
  const filtered = nav.filter((item) =>
    t(item.label).toLowerCase().includes(search.trim().toLowerCase()),
  )

  return (
    <div
      className={cn(
        'min-h-dvh lg:grid lg:grid-cols-[var(--portal-sidebar)_minmax(0,1fr)]',
        overview ? 'bg-surface-2' : 'bg-surface',
      )}
    >
      <SkipLink />
      <NavigationProgress />

      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface lg:flex">
        <div className="flex flex-col gap-5 px-5 pt-5">
          <PortalBrand title={title} />
          <label className="relative flex items-center">
            <img
              alt=""
              src="/untitled-ui/SearchLg.svg"
              className="pointer-events-none absolute left-3"
            />
            <Input
              type="search"
              inputSize="sm"
              aria-label={t('ui.filters.search')}
              placeholder={t('ui.filters.search')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </label>
          {primaryAction}
          {switcher ? <div>{switcher}</div> : null}
        </div>
        <nav aria-label={title} className="mt-6 min-h-0 flex-1 overflow-y-auto px-4 pb-6">
          {filtered.length ? (
            <PortalNav nav={filtered} counts={counts} onNavigate={() => setSearch('')} />
          ) : (
            <p className="text-sm text-ink-3">{t('filters.noMatches')}</p>
          )}
        </nav>
        <div className="border-t border-line px-4 py-4">
          <MarketplaceLink />
          <Link
            className="flex h-9 items-center gap-3 rounded-md px-2 text-sm font-semibold text-ink-2 hover:bg-surface-2"
            to="/help"
          >
            <img alt="" src="/untitled-ui/LifeBuoy01.svg" />
            {t('shell.accountNav.help')}
          </Link>
          <div className="mt-3 flex items-center justify-between gap-2 rounded-card border border-line p-2">
            <AccountMenu user={user} extraItems={accountMenuItems} />
            <LanguageSwitch variant="compact" />
            <NotificationsBell
              unread={unreadNotifications}
              content={notificationsContent}
              compact
            />
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-surface px-4 md:px-8 lg:hidden">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="tertiary"
                size="icon"
                aria-label={t('a11y.openMenu')}
                className="-ml-2 lg:hidden"
              >
                <MenuIcon strokeWidth={2} />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" aria-describedby={undefined} className="max-w-[18rem]">
              <SheetHeader>
                <SheetTitle className="sr-only">{title}</SheetTitle>
                <PortalBrand title={title} />
              </SheetHeader>
              {switcher ? <div className="px-4 pb-4">{switcher}</div> : null}
              <nav aria-label={title} className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
                <PortalNav nav={nav} counts={counts} onNavigate={closeMenu} />
              </nav>
              <div className="flex flex-col gap-2 border-t border-line px-4 py-3 pb-safe">
                <LanguageSwitch variant="full" className="self-start" />
                <MarketplaceLink onNavigate={closeMenu} />
              </div>
            </SheetContent>
          </Sheet>
          <div className="flex min-w-0 items-center lg:hidden">
            <Wordmark size="sm" className="self-center" />
          </div>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            {primaryAction}
            <NotificationsBell
              unread={unreadNotifications}
              content={notificationsContent}
              compact
            />
            <LanguageSwitch variant="compact" className="hidden md:inline-flex" />
            <span aria-hidden="true" className="hidden h-6 w-px bg-line md:block" />
            <AccountMenu user={user} extraItems={accountMenuItems} />
          </div>
        </header>

        <PageContent className="flex min-w-0 flex-1 flex-col">{children}</PageContent>
      </div>
    </div>
  )
}

export { PortalNav, PortalShell }
