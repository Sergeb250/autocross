import { Outlet } from 'react-router'
import { RequireRole, STAFF_ROLES } from '../guards'

/** Admin portal for moderators and admins. Phase 1 shell. */
export default function AdminLayout() {
  return (
    <RequireRole allow={STAFF_ROLES}>
      <div className="min-h-dvh bg-canvas">
        <Outlet />
      </div>
    </RequireRole>
  )
}
