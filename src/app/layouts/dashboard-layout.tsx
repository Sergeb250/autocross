import { Outlet } from 'react-router'
import { RequireRole, SELLER_ROLES } from '../guards'

/** Seller dashboard: sidebar, business switcher and "New listing". Phase 1 shell. */
export default function DashboardLayout() {
  return (
    <RequireRole allow={SELLER_ROLES}>
      <div className="min-h-dvh bg-canvas">
        <Outlet />
      </div>
    </RequireRole>
  )
}
