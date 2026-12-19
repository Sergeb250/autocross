import { HeartIcon, PlusIcon, SearchIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router'
import { IconCircle } from '@/components/brand/icon-circle'
import { LanguageSwitch } from '@/components/brand/language-switch'
import { Wordmark } from '@/components/brand/wordmark'
import { useRequireAuth } from '@/components/auth/auth-gate'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { StableText } from '@/components/ui/stable-label'
import { BRAND } from '@/config/brand'
import { useFavoriteIds, useSuggestions } from '@/services/queries'
import { useT, useLocale } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { AccountMenu, type ShellUser } from './account-menu'
import { DistrictSelector } from './district-selector'
import { NavSearch, type RenderSearchSuggestions } from './nav-search'
import { NotificationsBell } from './notifications-bell'

/** Slots filled by later wiring (services, demo menu). Everything is optional. */
export interface TopNavProps {
  /** grouped search suggestions under the search pill (see NavSearch) */
  renderSearchSuggestions?: RenderSearchSuggestions
  /** number of saved favorites, shown on the heart */
  favoritesCount?: number
  /** unread notifications: the bell shows a gold dot when above 0 */
  unreadNotifications?: number
  /** notifications popover body (list + "Mark all as read") */
  notificationsContent?: ReactNode
  /** the signed-in person for the avatar menu */
  user?: ShellUser
  /** "View as" and "Reset demo" menu items */
  accountMenuItems?: ReactNode
}

const LINKS = [
  { to: '/marketplace', key: 'market.title', className: 'hidden lg:inline-flex' },
  { to: '/cars', key: 'nav.cars', className: '' },
  { to: '/parts', key: 'nav.parts', className: '' },
  // tablet (768–1023) has no room for the third link; Showroom is also reachable from Home
  { to: '/showroom', key: 'nav.showroom', className: 'hidden 2xl:inline-flex' },
] as const

/**
 * Desktop and tablet top nav (768px and up): 72px, white, hairline bottom border.
 * ≥1280: wordmark · Cars · Spare parts · Showroom · district · search pill (520px max) · + Sell ·
 * heart · bell · avatar | EN/RW. 768–1279: the search pill becomes a search circle that opens a
 * search dialog, the district selector shrinks to its pin, Showroom and the Sell label drop
 * below 1024.
 */
function TopNav({
  renderSearchSuggestions,
  favoritesCount: given,
  unreadNotifications,
  notificationsContent,
  user,
  accountMenuItems,
}: TopNavProps) {
  const t = useT()
  const favorites = useFavoriteIds()
  const favoritesCount = given ?? favorites.data?.length
  const suggest: RenderSearchSuggestions = (ctx) => (
    <Suggestions
      {...ctx}
      close={() => {
        ctx.close()
        setSearchOpen(false)
      }}
    />
  )
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const requireAuth = useRequireAuth()
  const [searchOpen, setSearchOpen] = useState(false)
  // remount the search field when the results query changes so it shows the current q
  const searchKey = `${location.pathname}?${params.get('q') ?? ''}`

  return (
    <header
      data-slot="top-nav"
      className="sticky top-0 z-40 hidden h-18 border-b border-line bg-surface md:block"
    >
      <div className="container-app flex h-full items-center gap-3 xl:gap-4">
        <Wordmark size="sm" className="xl:hidden" />
        <Wordmark size="md" className="hidden xl:inline-flex" />

        <nav
          aria-label={t('nav.mainNavigation')}
          className="flex h-full items-stretch gap-3 xl:gap-5"
        >
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'relative inline-flex items-center rounded-xs text-md font-semibold whitespace-nowrap text-ink-3',
                  'transition-colors duration-100 ease-linear hover:text-ink',
                  'after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-gold-500 after:opacity-0 after:transition-opacity',
                  isActive && 'text-ink after:opacity-100',
                  link.className,
                )
              }
            >
              <StableText>{t(link.key)}</StableText>
            </NavLink>
          ))}
        </nav>

        <DistrictSelector compact className="hidden lg:inline-flex" />

        <div className="flex min-w-0 flex-1 justify-center">
          <NavSearch
            key={searchKey}
            renderSuggestions={renderSearchSuggestions ?? suggest}
            compact
            className="hidden max-w-[520px] xl:block"
          />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
            <DialogTrigger asChild>
              <IconCircle label={t('shell.search.open')} className="xl:hidden">
                <SearchIcon strokeWidth={2} />
              </IconCircle>
            </DialogTrigger>
            <DialogContent className="top-24 max-w-xl translate-y-0">
              <DialogHeader>
                <DialogTitle>{t('shell.search.title', { brand: BRAND.name })}</DialogTitle>
                <DialogDescription>{t('shell.search.description')}</DialogDescription>
              </DialogHeader>
              <NavSearch
                key={searchKey}
                autoFocus
                renderSuggestions={renderSearchSuggestions ?? suggest}
                onSubmitted={() => setSearchOpen(false)}
              />
            </DialogContent>
          </Dialog>

          <Button
            size="sm"
            aria-label={t('nav.sell')}
            onClick={() => requireAuth('sell', () => navigate('/sell'))}
            className="mr-1 max-lg:w-10 max-lg:px-0"
          >
            <PlusIcon strokeWidth={2} aria-hidden="true" />
            <span aria-hidden="true" className="max-lg:hidden">
              {t('nav.sell')}
            </span>
          </Button>

          <IconCircle
            asChild
            label={
              favoritesCount
                ? `${t('nav.favorites')}, ${t('shell.favorites.count', { count: favoritesCount })}`
                : t('nav.favorites')
            }
            count={favoritesCount}
          >
            <Link to="/account/favorites">
              <HeartIcon strokeWidth={2} />
            </Link>
          </IconCircle>

          <NotificationsBell unread={unreadNotifications} content={notificationsContent} />

          <AccountMenu user={user} extraItems={accountMenuItems} className="ml-1" />

          <span aria-hidden="true" className="mx-2 h-6 w-px bg-line" />

          <LanguageSwitch variant="compact" />
        </div>
      </div>
    </header>
  )
}

export { TopNav }

function Suggestions({ query, scope, close }: Parameters<RenderSearchSuggestions>[0]) {
  const t = useT(),
    results = useSuggestions(query, scope, useLocale())
  if (results.isPending) return <p className="p-3 text-sm text-ink-3">{t('common.loading')}</p>
  if (!results.data) return <p>{t('errors.loadFailed')}</p>
  const { models, parts, sellers } = results.data
  const list = [...models, ...parts, ...sellers]
  if (!list.length) return <p className="p-3 text-sm text-ink-3">{t('filters.noMatches')}</p>
  return (
    <>
      {list.map((item) => (
        <Link
          onClick={close}
          key={item.kind + item.id}
          className="flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-sm font-medium text-ink hover:bg-surface-2"
          to={item.href}
        >
          <span>
            {item.label}
            {item.sublabel && (
              <small className="block text-sm font-normal text-ink-3">{item.sublabel}</small>
            )}
          </span>
          {item.count}
        </Link>
      ))}
    </>
  )
}
