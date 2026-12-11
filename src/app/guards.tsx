import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { ROLE_HOME } from '@/config/demo'
import { useAppStore } from '@/store/app-store'
import type { Role } from '@/types'

export const SELLER_ROLES: Role[] = ['individual_seller', 'dealer', 'parts_shop']
export const STAFF_ROLES: Role[] = ['moderator', 'admin']
export const SIGNED_IN_ROLES: Role[] = ['buyer', ...SELLER_ROLES, ...STAFF_ROLES]

/**
 * Which roles may open a path. Used by route guards and by "View as" to decide whether the
 * current page can stay open after a role switch.
 */
export function canRoleSee(role: Role, pathname: string): boolean {
  if (pathname.startsWith('/dashboard')) return SELLER_ROLES.includes(role)
  if (pathname.startsWith('/admin')) {
    if (role === 'admin') return true
    if (role !== 'moderator') return false
    return (
      pathname.startsWith('/admin/review') ||
      pathname.startsWith('/admin/reports') ||
      pathname.startsWith('/admin/verification')
    )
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
