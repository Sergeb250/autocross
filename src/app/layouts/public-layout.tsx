import { lazy, Suspense, useState } from 'react'
import { Outlet } from 'react-router'
import { useAuthGate } from '@/components/auth/auth-gate'
import { BottomNav } from '@/components/shell/bottom-nav'
import { DemoBanner } from '@/components/shell/demo-banner'
import { Footer } from '@/components/shell/footer'
import { NavigationProgress } from '@/components/shell/navigation-progress'
import { PageContent, SkipLink } from '@/components/shell/skip-link'
import { TopNav } from '@/components/shell/top-nav'
import { useRouteHandle } from '../route-handle'

/**
 * Public pages: skip link, TopNav (≥768px), floating BottomNav (<768px) unless the route handle
 * says hideBottomNav, footer unless hideFooter, and the route-loading bar.
 * Pages own their <main id="main"> and their phone header: Home renders its own (wordmark,
 * EN/RW, Log in), other pages use MobileHeader, so the layout adds no header on phones.
 * TopNav slots (search suggestions, favorites count, notifications, user, demo menu items) are
 * filled here by the services wiring.
 */
export default function PublicLayout() {
  const { hideBottomNav, hideFooter } = useRouteHandle()

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <SkipLink />
      <NavigationProgress />
      <DemoBanner />
      <TopNav />
      <PageContent className="flex min-w-0 flex-1 flex-col">
        <Outlet />
      </PageContent>
      {hideFooter ? null : <Footer />}
      {hideBottomNav ? null : (
        <>
          {/* keeps the end of the page clear of the floating bar (68px + 12px offset + gap) */}
          <div
            aria-hidden="true"
            className="h-[calc(96px+env(safe-area-inset-bottom))] md:hidden"
          />
          <BottomNav />
        </>
      )}
      <AuthSheet />
    </div>
  )
}

const LoginSheet = lazy(() => import('@/features/account/components/login-sheet'))

/** The login sheet for actions that need an identity; loaded the first time it opens. */
function AuthSheet() {
  const open = useAuthGate((s) => s.open)
  const [requested, setRequested] = useState(false)
  if (open && !requested) setRequested(true)
  if (!requested) return null
  return (
    <Suspense fallback={null}>
      <LoginSheet />
    </Suspense>
  )
}
