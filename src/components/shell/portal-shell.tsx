import { ArrowUpRightIcon, MenuIcon, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router'
import { IconCircle } from '@/components/brand/icon-circle'
import { LanguageSwitch } from '@/components/brand/language-switch'
import { Wordmark } from '@/components/brand/wordmark'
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
    <ul className="flex flex-col gap-1">
      {nav.map((item) => {
        const Icon = item.icon
        const count = item.countKey ? counts?.[item.countKey] : undefined
        return (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'group/portal-link flex h-11 items-center gap-3 rounded-btn border px-3 text-body font-semibold',
                  'transition-colors duration-150 ease-out',
                  isActive
                    ? 'border-gold bg-gold-soft font-bold text-gold-ink'
                    : 'border-transparent text-ink-2 hover:bg-surface-2 hover:text-ink active:bg-gold-soft',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className={cn('size-5 shrink-0', isActive ? 'text-gold-ink' : 'text-muted')}
                  />
                  <span className="min-w-0 flex-1 truncate">
                    <StableText>{t(item.label)}</StableText>
                  </span>
                  {count ? (
                    <span
                      className={cn(
                        'flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-badge font-bold tabular-nums',
                        isActive ? 'bg-surface text-gold-ink' : 'bg-surface-2 text-ink-2',
                      )}
                    >
                      {count > 99 ? '99+' : count}
                    </span>
                  ) : null}
                </>
              )}
            </NavLink>
          </li>
        )
      })}
    </ul>
  )
}

function MarketplaceLink({ onNavigate }: { onNavigate?: () => void }) {
  const t = useT()
  return (
    <Link
      to="/"
      onClick={onNavigate}
      className="flex h-11 items-center gap-3 rounded-btn px-3 text-body font-semibold text-ink-2 transition-colors duration-150 ease-out hover:bg-surface-2 hover:text-gold-ink"
    >
      <ArrowUpRightIcon aria-hidden="true" strokeWidth={1.75} className="size-5 text-muted" />
      {t('shell.portal.viewSite')}
    </Link>
  )
}

/**
 * Seller dashboard and admin portal frame. Desktop (≥1024): a 264px white sidebar (wordmark,
 * portal name, switcher slot, links with optional count badges, link back to the marketplace)
 * next to a top bar with the primary action, bell, avatar menu and language. Phones and tablets:
 * a top bar with a menu circle that opens the same links in a sheet.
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

  return (
    <div className="min-h-dvh bg-canvas lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <SkipLink />
      <NavigationProgress />

      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r border-line bg-surface lg:flex">
        <div className="flex h-18 shrink-0 flex-col justify-center px-6">
          <Wordmark size="sm" className="self-start" />
          <p className="text-badge tracking-badge text-muted uppercase">{title}</p>
        </div>
        {switcher ? <div className="px-4 pb-4">{switcher}</div> : null}
        <nav aria-label={title} className="flex-1 px-3 pt-2 pb-6">
          <PortalNav nav={nav} counts={counts} />
        </nav>
        <div className="border-t border-line px-3 py-3">
          <MarketplaceLink />
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface px-5 md:px-6 lg:h-18 lg:px-8">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <IconCircle label={t('a11y.openMenu')} compact className="lg:hidden">
                <MenuIcon strokeWidth={1.75} />
              </IconCircle>
            </SheetTrigger>
            <SheetContent side="left" aria-describedby={undefined} className="max-w-xs">
              <SheetHeader>
                <Wordmark size="sm" className="self-start" />
                <SheetTitle className="text-badge tracking-badge text-muted uppercase">
                  {title}
                </SheetTitle>
              </SheetHeader>
              {switcher ? <div className="px-4 pb-4">{switcher}</div> : null}
              <nav aria-label={title} className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
                <PortalNav nav={nav} counts={counts} onNavigate={closeMenu} />
              </nav>
              <div className="border-t border-line px-3 py-3 pb-safe">
                <MarketplaceLink onNavigate={closeMenu} />
              </div>
            </SheetContent>
          </Sheet>
          <div className="flex min-w-0 flex-col lg:hidden">
            <Wordmark size="sm" className="self-start" />
            <span className="truncate text-badge tracking-badge text-muted uppercase">{title}</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {primaryAction}
            <NotificationsBell
              unread={unreadNotifications}
              content={notificationsContent}
              compact
            />
            <AccountMenu user={user} extraItems={accountMenuItems} />
            <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-line md:block" />
            <LanguageSwitch variant="compact" className="hidden md:inline-flex" />
          </div>
        </header>

        <PageContent className="flex min-w-0 flex-1 flex-col">{children}</PageContent>
      </div>
    </div>
  )
}

export { PortalShell }
