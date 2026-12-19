import {
  BookmarkIcon,
  HeartIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  ShieldCheckIcon,
  UserRoundIcon,
  SettingsIcon,
} from 'lucide-react'
import type * as React from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useSession } from '@/services/queries'
import { ROLE_HOME } from '@/config/demo'
import { canRoleSee, SELLER_ROLES, STAFF_ROLES } from '@/app/guards'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store/app-store'

/** The signed-in person, when the services know them. Without it the menu shows the role. */
export interface ShellUser {
  name: string
  avatarUrl?: string
}

interface AccountMenuProps {
  user?: ShellUser
  /**
   * Extra menu items rendered above "Log out": the demo's "View as" sub-menu and "Reset demo"
   * (DropdownMenuSub / DropdownMenuItem elements). Added by the demo wiring.
   */
  extraItems?: React.ReactNode
  className?: string
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
}

/**
 * Avatar menu for signed-in roles (Account, Favorites, Saved searches, Dashboard for sellers,
 * Admin for staff, demo items, Log out). Visitors get a "Log in" pill instead.
 */
function AccountMenu({ user: given, extraItems, className }: AccountMenuProps) {
  const t = useT()
  const session = useSession()
  const user: ShellUser | undefined = given ?? session.data?.current?.user
  const navigate = useNavigate()
  const location = useLocation()
  const role = useAppStore((s) => s.session.role)
  const setSession = useAppStore((s) => s.setSession)

  if (role === 'visitor') {
    const next = encodeURIComponent(location.pathname + location.search)
    return (
      <Button asChild variant="secondary" size="sm" className={className}>
        <Link to={`/login?next=${next}`}>{t('nav.login')}</Link>
      </Button>
    )
  }

  const roleLabel = t(`enums.role.${role}`)
  const displayName = user?.name ?? roleLabel
  const isSeller = SELLER_ROLES.includes(role)
  const isStaff = STAFF_ROLES.includes(role)

  const logOut = () => {
    setSession({ role: 'visitor', userId: null })
    toast(t('auth.loggedOut'))
    if (!canRoleSee('visitor', location.pathname)) navigate(ROLE_HOME.visitor)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t('shell.account.menu')}
        className={cn(
          'relative shrink-0 cursor-pointer rounded-full ring-0 ring-gold-200 transition-shadow duration-100',
          'after:absolute after:-inset-0.5 hover:ring-4 hover:ring-gray-100 data-[state=open]:ring-4 data-[state=open]:ring-gold-100',
          className,
        )}
      >
        <Avatar size="md">
          {user?.avatarUrl ? <AvatarImage src={user.avatarUrl} alt="" /> : null}
          <AvatarFallback>
            {user ? initials(user.name) : <UserRoundIcon strokeWidth={1.75} className="size-5" />}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex flex-col gap-0 px-4 py-3">
          <span className="truncate text-sm font-semibold text-ink">{displayName}</span>
          {user ? <span className="text-sm font-normal text-ink-3">{roleLabel}</span> : null}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link to="/account">
              <UserRoundIcon strokeWidth={1.75} />
              {role==='buyer'?t('market.buyer'):t('nav.account')}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/account/profile">
              <SettingsIcon strokeWidth={1.75} />
              {t('market.account')}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/account/favorites">
              <HeartIcon strokeWidth={1.75} />
              {t('nav.favorites')}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/account/saved-searches">
              <BookmarkIcon strokeWidth={1.75} />
              {t('nav.savedSearches')}
            </Link>
          </DropdownMenuItem>
          {isSeller ? (
            <DropdownMenuItem asChild>
              <Link to="/dashboard">
                <LayoutDashboardIcon strokeWidth={1.75} />
                {t('nav.dashboard')}
              </Link>
            </DropdownMenuItem>
          ) : null}
          {isStaff ? (
            <DropdownMenuItem asChild>
              <Link to={ROLE_HOME[role]}>
                <ShieldCheckIcon strokeWidth={1.75} />
                {t('nav.admin')}
              </Link>
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuGroup>
        {extraItems ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>{extraItems}</DropdownMenuGroup>
          </>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={logOut}>
          <LogOutIcon strokeWidth={1.75} />
          {t('nav.logout')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { AccountMenu, type AccountMenuProps }
