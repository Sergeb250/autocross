import { Outlet } from 'react-router'
import { NewListingMenu } from '@/components/shell/new-listing-menu'
import { PortalShell } from '@/components/shell/portal-shell'
import { useT } from '@/lib/i18n'
import { RequireRole, SELLER_ROLES } from '../guards'
import { DASHBOARD_NAV } from './portal-nav'

/**
 * Seller dashboard (Individual seller, Dealer, Parts shop): sidebar, "New listing" menu, bell,
 * avatar menu. Slots for later wiring: `switcher` (business switcher), `counts` (inventory and
 * enquiry badges), notifications, the signed-in user and the demo menu items.
 */
export default function DashboardLayout() {
  const t = useT()
  return (
    <RequireRole allow={SELLER_ROLES}>
      <PortalShell
        title={t('nav.dashboard')}
        nav={DASHBOARD_NAV}
        primaryAction={<NewListingMenu />}
      >
        <Outlet />
      </PortalShell>
    </RequireRole>
  )
}
