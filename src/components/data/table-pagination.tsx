import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useFormat, useT } from '@/lib/i18n'
import { pageWindow } from '@/lib/page-window'
import { cn } from '@/lib/utils'

interface TablePaginationProps {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  className?: string
}

/**
 * Untitled UI "card" pagination: Previous and Next as secondary buttons, page numbers between
 * them from 768px and "Page 2 of 9" on phones. Renders nothing for a single page.
 */
function TablePagination({ page, pageCount, onPageChange, className }: TablePaginationProps) {
  const t = useT()
  const format = useFormat()
  if (pageCount <= 1) return null
  return (
    <nav
      aria-label={t('ui.pagination.label')}
      data-slot="table-pagination"
      className={cn(
        'flex items-center justify-between gap-3 border-t border-line px-4 py-3 md:px-6 md:pt-3 md:pb-4',
        className,
      )}
    >
      <Button
        variant="secondary"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ArrowLeftIcon aria-hidden="true" />
        <span className="max-sm:sr-only">{t('ui.pagination.previous')}</span>
      </Button>
      <ol className="hidden items-center gap-0.5 md:flex">
        {pageWindow(page, pageCount).map((p, index) =>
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
              <button
                type="button"
                aria-current={p === page ? 'page' : undefined}
                aria-label={t('ui.pagination.page', { page: p })}
                onClick={() => onPageChange(p)}
                className={cn(
                  'flex size-10 cursor-pointer items-center justify-center rounded-btn text-sm font-medium tabular-nums transition-colors duration-100',
                  p === page
                    ? 'bg-surface-3 text-ink'
                    : 'text-ink-3 hover:bg-surface-2 hover:text-ink-2',
                )}
              >
                {format.number(p)}
              </button>
            </li>
          ),
        )}
      </ol>
      <p className="text-sm font-medium text-ink-2 md:hidden" aria-live="polite">
        {t('ui.pagination.pageOf', { page: format.number(page), pages: format.number(pageCount) })}
      </p>
      <Button
        variant="secondary"
        size="sm"
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
      >
        <span className="max-sm:sr-only">{t('ui.pagination.next')}</span>
        <ArrowRightIcon aria-hidden="true" />
      </Button>
    </nav>
  )
}

export { TablePagination, type TablePaginationProps }
