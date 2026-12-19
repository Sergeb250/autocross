import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import {
  MODERATOR_SECTIONS,
  OWNER_SECTIONS,
  SELLER_ROLE_LIST,
  STAFF_ROLE_LIST,
} from '@/lib/permissions'
import { ROLE_HOME } from '@/config/demo'
import { useAppStore } from '@/store/app-store'
import type { Role } from '@/types'

export const SELLER_ROLES: Role[] = [...SELLER_ROLE_LIST]
export const STAFF_ROLES: Role[] = [...STAFF_ROLE_LIST]
export const SIGNED_IN_ROLES: Role[] = ['buyer', ...SELLER_ROLES, ...STAFF_ROLES]

/** Owner-only admin pages: staff access, permissions, sensitive settings, security log. */
export const OWNER_ONLY_PATHS = OWNER_SECTIONS.map((section) => '/admin/' + section)

/** What a moderator may open in the admin portal. */
export const MODERATOR_PATHS = MODERATOR_SECTIONS.map((section) => '/admin/' + section)

const startsWithAny = (pathname: string, prefixes: readonly string[]) =>
  prefixes.some((prefix) => pathname === prefix || pathname.startsWith(prefix + '/'))

/**
 * Which roles may open a path. Used by route guards and by "View as" to decide whether the
 * current page can stay open after a role switch.
 */
export function canRoleSee(role: Role, pathname: string): boolean {
  pathname = pathname.toLowerCase()
  if (startsWithAny(pathname, ['/dashboard'])) return SELLER_ROLES.includes(role)
  if (startsWithAny(pathname, ['/admin'])) {
    if (role === 'owner') return true
    if (role === 'admin') return !startsWithAny(pathname, OWNER_ONLY_PATHS)
    if (role !== 'moderator') return false
    return startsWithAny(pathname, MODERATOR_PATHS)
  }
  return true
}

/** Redirects a role that may not see the route to its home (visitors go to /login). */
export function RequireRole({ allow, children }: { allow: Role[]; children: ReactNode }) {
  const role = useAppStore((s) => s.session.role)
  const location = useLocation()
  if (allow.includes(role) && canRoleSee(role, location.pathname)) return <>{children}</>
  if (role === 'visitor') {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?next=${next}`} replace />
  }
  return <Navigate to={ROLE_HOME[role]} replace />
}
