import { Outlet } from 'react-router'
import { PortalShell } from '@/components/shell/portal-shell'
import { useT } from '@/lib/i18n'
import { useAppStore } from '@/store/app-store'
import { canRoleSee, RequireRole, STAFF_ROLES } from '../guards'
import { ADMIN_NAV } from './portal-nav'

/**
 * Admin portal. Admins see every section; moderators see Review queue, Reports and Verification
 * (the same rule as the route guard). Slots for later wiring: `counts` (review, reports,
 * verification, promotions badges), notifications, the signed-in user and the demo menu items.
 */
export default function AdminLayout() {
  const t = useT()
  const role = useAppStore((s) => s.session.role)
  const nav = ADMIN_NAV.filter((item) => canRoleSee(role, item.to))
  return (
    <RequireRole allow={STAFF_ROLES}>
      <PortalShell title={t(`enums.role.${role === 'moderator' ? 'moderator' : 'admin'}`)} nav={nav}>
        <Outlet />
      </PortalShell>
    </RequireRole>
  )
}
