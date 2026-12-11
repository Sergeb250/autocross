import { Outlet } from 'react-router'

/**
 * Public pages: TopNav (≥768px), floating BottomNav (<768px) and the footer.
 * Phase 1 shell; the shell components are added by the lead before Phase 2.
 */
export default function PublicLayout() {
  return (
    <div className="min-h-dvh bg-canvas">
      <Outlet />
    </div>
  )
}
