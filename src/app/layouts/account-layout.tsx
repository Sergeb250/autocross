import { LogInIcon, UserRoundIcon } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { PortalNav } from '@/components/shell/portal-shell'
import { MobileHeader } from '@/components/shell/mobile-header'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { useFavoriteIds, useNotifications, useSavedSearches, useSession } from '@/services/queries'
import { useAppStore } from '@/store/app-store'
import { ACCOUNT_NAV } from './portal-nav'

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
}

/** Who is signed in, or a guest prompt: browsing never needs an account. */
function AccountIdentity() {
  const t = useT()
  const role = useAppStore((s) => s.session.role)
  const session = useSession()
  const location = useLocation()
  const user = session.data?.current?.user

  if (role === 'visitor') {
    const next = encodeURIComponent(location.pathname + location.search)
    return (
      <div className="flex flex-col gap-3 rounded-card border border-line bg-surface-2 p-4">
        <div className="flex items-center gap-3">
          <Avatar size="md">
            <AvatarFallback>
              <UserRoundIcon strokeWidth={2} className="size-5" />
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">{t('common.visitor')}</p>
            <p className="text-sm text-ink-3">{t('account.account.visitor.title')}</p>
          </div>
        </div>
        <Button asChild size="sm" variant="secondary">
          <Link to={`/login?next=${next}`}>
            <LogInIcon aria-hidden="true" />
            {t('nav.login')}
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 px-1">
      <Avatar size="md">
        <AvatarFallback>{user ? initials(user.name) : null}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-ink">
          {user?.name ?? t(`enums.role.${role}`)}
        </p>
        <p className="truncate text-sm text-ink-3">{t(`enums.role.${role}`)}</p>
      </div>
    </div>
  )
}

/** Horizontal section tabs for phones and tablets. */
function AccountTabs() {
  const t = useT()
  return (
    <nav
      aria-label={t('shell.accountNav.title')}
      className="-mx-4 no-scrollbar overflow-x-auto px-4 md:-mx-8 md:px-8 lg:hidden"
    >
      <ul className="flex w-max gap-1 border-b border-line pb-3">
        {ACCOUNT_NAV.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex h-9 items-center rounded-md px-3 text-sm font-semibold whitespace-nowrap transition-colors duration-100',
                  isActive
                    ? 'bg-surface-2 text-ink'
                    : 'text-ink-3 hover:bg-surface-2 hover:text-ink-2',
                )
              }
            >
              {t(item.label)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/**
 * Buyer account area (/account/*), inside the public layout: the marketplace header and footer
 * stay, and the account sections sit in an Untitled UI vertical navigation on the left (tabs on
 * smaller screens). Visitors can open every section; pages that need an identity show a sign-in
 * prompt instead of redirecting, so browsing stays open.
 */
export default function AccountLayout() {
  const t = useT()
  const role = useAppStore((s) => s.session.role)
  const signedIn = role !== 'visitor'
  const favorites = useFavoriteIds()
  const saved = useSavedSearches()
  const notifications = useNotifications()
  const counts = signedIn
    ? {
        favorites: favorites.data?.length,
        savedSearches: saved.data?.length,
        notifications: notifications.data?.unreadCount,
      }
    : undefined

  return (
    <>
      <MobileHeader titleAs="p" title={t('shell.accountNav.title')} backTo="/" />
      <div className="container-app grid min-w-0 flex-1 gap-6 pt-2 md:pt-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
        <aside className="hidden lg:block">
          <div className="sticky top-24 flex flex-col gap-6 pb-10">
            <AccountIdentity />
            <nav aria-label={t('shell.accountNav.title')}>
              <PortalNav nav={ACCOUNT_NAV} counts={counts} />
            </nav>
          </div>
        </aside>
        <div className="flex min-w-0 flex-col">
          <AccountTabs />
          <Outlet />
        </div>
      </div>
    </>
  )
}
