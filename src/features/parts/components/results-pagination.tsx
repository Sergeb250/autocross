import type * as React from 'react'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { useT } from '@/lib/i18n'

interface ResultsPaginationProps {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  className?: string
}

/** Page numbers around the current page, with ellipses: 1 … 4 5 6 … 12. */
function pageWindow(page: number, pages: number): (number | 'gap')[] {
  const out: (number | 'gap')[] = []
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 1) out.push(p)
    else if (out[out.length - 1] !== 'gap') out.push('gap')
  }
  return out
}

/** Results pagination (24 per page); hidden when everything fits on one page. */
export function ResultsPagination({
  page,
  pageSize,
  total,
  onPageChange,
  className,
}: ResultsPaginationProps) {
  const t = useT()
  const pages = Math.max(1, Math.ceil(total / pageSize))
  if (pages <= 1) return null

  const go = (target: number) => (event: React.MouseEvent) => {
    event.preventDefault()
    if (target >= 1 && target <= pages && target !== page) onPageChange(target)
  }

  return (
    <Pagination className={className}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href="#"
            aria-disabled={page <= 1}
            tabIndex={page <= 1 ? -1 : undefined}
            onClick={go(page - 1)}
          />
        </PaginationItem>
        {pageWindow(page, pages).map((p, index) =>
          p === 'gap' ? (
            <PaginationItem key={`gap-${index}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={p}>
              <PaginationLink
                href="#"
                isActive={p === page}
                aria-label={t('parts.list.pageLabel', { page: p })}
                onClick={go(p)}
              >
                {p}
              </PaginationLink>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          <PaginationNext
            href="#"
            aria-disabled={page >= pages}
            tabIndex={page >= pages ? -1 : undefined}
            onClick={go(page + 1)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
