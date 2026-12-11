import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'

/** Route-level error boundary: lazy chunk failures, thrown responses and render errors. */
export function RouteErrorBoundary() {
  const error = useRouteError()
  const t = useT()
  const notFound = isRouteErrorResponse(error) && error.status === 404
  const message = notFound ? t('errors.notFound') : t('errors.generic')
  usePageTitle(message)

  return (
    <main className="container-app flex min-h-[60dvh] flex-col items-start justify-center gap-4 py-16">
      <p className="text-badge text-muted uppercase">{notFound ? '404' : t('errors.generic')}</p>
      <h1 className="text-h1 text-ink">{message}</h1>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="h-11 rounded-full border border-gold bg-surface px-5 text-body font-semibold text-gold-ink shadow-card hover:bg-gold-soft"
        >
          {t('common.retry')}
        </button>
        <Link
          to="/"
          className="inline-flex h-11 items-center rounded-full border border-line bg-surface px-5 text-body font-semibold text-ink-2 hover:border-gold"
        >
          {t('nav.home')}
        </Link>
      </div>
    </main>
  )
}
