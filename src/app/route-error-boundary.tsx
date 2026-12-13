import { HouseIcon } from 'lucide-react'
import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { ErrorState } from '@/components/feedback/error-state'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'

/**
 * Route-level error boundary: lazy chunk failures (offline, a new deploy), thrown responses and
 * render errors. Inside the public layout the top nav, footer and bottom nav stay in place.
 */
export function RouteErrorBoundary() {
  const error = useRouteError()
  const t = useT()
  const status = isRouteErrorResponse(error) ? error.status : null
  const notFound = status === 404
  const title = notFound ? t('errors.notFound') : t('errors.generic')
  usePageTitle(title)

  return (
    <main id="main" className="container-app flex min-h-[60dvh] items-center justify-center py-12">
      <ErrorState
        titleAs="h1"
        title={title}
        body={
          <>
            {notFound ? t('shell.routeError.notFoundBody') : t('shell.routeError.body')}
            {status ? (
              <span className="mt-2 block text-small text-muted">
                {t('shell.routeError.code', { code: status })}
              </span>
            ) : null}
          </>
        }
        onRetry={notFound ? undefined : () => window.location.reload()}
        actions={
          <Button asChild variant={notFound ? 'primary' : 'text'}>
            <Link to="/">
              <HouseIcon strokeWidth={1.75} aria-hidden="true" />
              {t('nav.home')}
            </Link>
          </Button>
        }
        className="w-full max-w-lg"
      />
    </main>
  )
}
