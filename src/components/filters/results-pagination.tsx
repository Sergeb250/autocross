import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'
import type * as React from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { useFormat, useT } from '@/lib/i18n'
import { pageWindow } from '@/lib/page-window'
import { cn } from '@/lib/utils'

interface ResultsPaginationProps {
  page: number
  pageSize: number
  total: number
  /** URL of a page (results that keep the page in the URL render real links) */
  hrefFor?: (page: number) => string
  /** called instead of navigating when there is no hrefFor */
  onPageChange?: (page: number) => void
  className?: string
}

const PAGE_BUTTON =
  'relative flex size-10 items-center justify-center rounded-md text-sm font-medium tabular-nums transition-colors duration-100 ease-linear'

/**
 * Untitled UI page pagination for result lists (24 per page): Previous and Next as secondary
 * buttons at the ends, page numbers with gaps between them from 768px, "Page 2 of 9" on phones.
 * Pages are links when `hrefFor` is given (shareable, back button), buttons otherwise. Renders
 * nothing when everything fits on one page.
 */
function ResultsPagination({
  page,
  pageSize,
  total,
  hrefFor,
  onPageChange,
  className,
}: ResultsPaginationProps) {
  const t = useT()
  const format = useFormat()
  const pages = Math.max(1, Math.ceil(total / Math.max(1, pageSize)))
  if (pages <= 1) return null
  const current = Math.min(Math.max(1, page), pages)

  const step = (target: number, children: React.ReactNode, label: string) => {
    const disabled = target < 1 || target > pages
    if (hrefFor && !disabled) {
      return (
        <Button asChild variant="secondary" size="sm" aria-label={label}>
          <Link to={hrefFor(target)}>{children}</Link>
        </Button>
      )
    }
    return (
      <Button
        variant="secondary"
        size="sm"
        aria-label={label}
        disabled={disabled}
        onClick={() => onPageChange?.(target)}
      >
        {children}
      </Button>
    )
  }

  return (
    <nav
      aria-label={t('ui.pagination.label')}
      data-slot="results-pagination"
      className={cn(
        'flex items-center justify-between gap-3 border-t border-line pt-5',
        className,
      )}
    >
      {step(
        current - 1,
        <>
          <ArrowLeftIcon aria-hidden="true" />
          <span className="max-sm:sr-only">{t('ui.pagination.previous')}</span>
        </>,
        t('ui.pagination.previous'),
      )}
      <ol className="hidden items-center gap-0.5 md:flex">
        {pageWindow(current, pages).map((p, index) =>
          p === 'gap' ? (
            <li
              key={`gap-${index}`}
              aria-hidden="true"
              className="flex size-10 items-center justify-center text-sm text-ink-3"
            >
              …
            </li>
          ) : (
            <li key={p}>
              {hrefFor ? (
                <Link
                  to={hrefFor(p)}
                  aria-current={p === current ? 'page' : undefined}
                  aria-label={t('ui.pagination.page', { page: p })}
                  className={cn(
                    PAGE_BUTTON,
                    p === current
                      ? 'bg-surface-3 text-ink'
                      : 'text-ink-3 hover:bg-surface-2 hover:text-ink-2',
                  )}
                >
                  {format.number(p)}
                </Link>
              ) : (
                <button
                  type="button"
                  aria-current={p === current ? 'page' : undefined}
                  aria-label={t('ui.pagination.page', { page: p })}
                  onClick={() => onPageChange?.(p)}
                  className={cn(
                    PAGE_BUTTON,
                    'cursor-pointer',
                    p === current
                      ? 'bg-surface-3 text-ink'
                      : 'text-ink-3 hover:bg-surface-2 hover:text-ink-2',
                  )}
                >
                  {format.number(p)}
                </button>
              )}
            </li>
          ),
        )}
      </ol>
      <p className="text-sm font-medium text-ink-2 md:hidden" aria-live="polite">
        {t('ui.pagination.pageOf', { page: format.number(current), pages: format.number(pages) })}
      </p>
      {step(
        current + 1,
        <>
          <span className="max-sm:sr-only">{t('ui.pagination.next')}</span>
          <ArrowRightIcon aria-hidden="true" />
        </>,
        t('ui.pagination.next'),
      )}
    </nav>
  )
}

export { ResultsPagination, type ResultsPaginationProps }
