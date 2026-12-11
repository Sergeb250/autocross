import { lazy, Suspense } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { Toaster } from '@/components/ui/sonner'
import { useAppStore } from '@/store/app-store'

const FirstRunGate = lazy(() => import('@/features/account/components/first-run-gate'))

/** Root of every route: scroll restoration, toasts and the first-run gate. */
export default function RootLayout() {
  const termsAccepted = useAppStore((s) => s.termsAcceptance !== null)
  return (
    <>
      <Outlet />
      {!termsAccepted && (
        <Suspense fallback={null}>
          <FirstRunGate />
        </Suspense>
      )}
      <Toaster position="top-center" />
      <ScrollRestoration />
    </>
  )
}
