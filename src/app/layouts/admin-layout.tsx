import { Navigate, Outlet, useLocation } from 'react-router'
import { PortalShell } from '@/components/shell/portal-shell'
import { ErrorState } from '@/components/feedback/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { ROLE_HOME } from '@/config/demo'
import { useT } from '@/lib/i18n'
import { ADMIN_SECTIONS, type AdminSection } from '@/lib/permissions'
import { useAdminCounts, useMyAdminAccess } from '@/services/queries'
import { useAppStore } from '@/store/app-store'
import { STAFF_ROLES } from '../guards'
import { ADMIN_NAV } from './portal-nav'

/** "/admin/catalogue" → "catalogue"; "/admin" → "dashboard"; unknown paths → null. */
function sectionOf(pathname: string): AdminSection | null {
  const segment =
    pathname
      .toLowerCase()
      .replace(/^\/admin\/?/, '')
      .split('/')[0] ?? ''
  if (!segment) return 'dashboard'
  return (ADMIN_SECTIONS as readonly string[]).includes(segment) ? (segment as AdminSection) : null
}

/**
 * Admin and owner portal. Roles open their default pages (guards: moderators get review, plate
 * checks, reports and verification; admins everything but the owner pages). A page beyond the
 * role opens when the owner granted the matching capability (the access service lists the
 * sections); owner pages and the dashboard never open through a grant. The services check the same
 * rules on every call.
 */
export default function AdminLayout() {
  const role = useAppStore((s) => s.session.role)
  const location = useLocation()
  if (role === 'visitor')
    return (
      <Navigate
        replace
        to={'/login?next=' + encodeURIComponent(location.pathname + location.search)}
      />
    )
  if (!STAFF_ROLES.includes(role)) return <Navigate replace to={ROLE_HOME[role]} />
  return <StaffPortal />
}

function StaffPortal() {
  const t = useT()
  const location = useLocation()
  const access = useMyAdminAccess()
  const counts = useAdminCounts(access.isSuccess)
  if (access.isError)
    return (
      <main id="main" className="container-app py-8">
        <ErrorState onRetry={() => access.refetch()} retrying={access.isFetching} />
      </main>
    )
  if (access.isPending)
    return (
      <main id="main" className="container-app py-8" aria-busy="true">
        <Skeleton className="h-72 w-full rounded-card" />
      </main>
    )
  const { role, sections } = access.data
  const permitted = (path: string) => {
    const section = sectionOf(path)
    return section !== null && sections.includes(section)
  }
  if (!permitted(location.pathname)) return <Navigate replace to={ROLE_HOME[role]} />
  const nav = ADMIN_NAV.filter((item) => permitted(item.to))
  return (
    <PortalShell
      title={t(
        role === 'owner'
          ? 'enums.role.owner'
          : role === 'moderator'
            ? 'enums.role.moderator'
            : 'enums.role.admin',
      )}
      nav={nav}
      counts={{
        review: counts.data?.review,
        returns: counts.data?.returns,
        reports: counts.data?.reports,
        verification: counts.data?.verification,
        promotions: counts.data?.promotions,
      }}
    >
      <Outlet />
    </PortalShell>
  )
}
