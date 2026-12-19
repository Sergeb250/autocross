import type * as React from 'react'
import { cn } from '@/lib/utils'

interface TableCardProps {
  title?: React.ReactNode
  /** count or status badge after the title */
  badge?: React.ReactNode
  description?: React.ReactNode
  /** buttons on the right of the header */
  actions?: React.ReactNode
  /** filter bar between the header and the table (search, selects, chips) */
  toolbar?: React.ReactNode
  children: React.ReactNode
  /** anything under the table that is not the pagination (which DataTable renders itself) */
  footer?: React.ReactNode
  /** heading level of the title (default h2) */
  titleAs?: 'h2' | 'h3'
  id?: string
  className?: string
}

/**
 * Untitled UI table card: a white card with a header (title, badge, supporting text, actions),
 * an optional toolbar row for filters, then the table and its pagination.
 */
function TableCard({
  title,
  badge,
  description,
  actions,
  toolbar,
  children,
  footer,
  titleAs: Title = 'h2',
  id,
  className,
}: TableCardProps) {
  return (
    <section
      id={id}
      data-slot="table-card"
      className={cn(
        'min-w-0 overflow-hidden rounded-card border border-line bg-surface shadow-xs',
        className,
      )}
    >
      {title || actions ? (
        <header className="flex flex-col gap-4 border-b border-line px-4 py-5 md:flex-row md:items-start md:justify-between md:px-6">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              {title ? <Title className="text-lg font-semibold text-ink">{title}</Title> : null}
              {badge}
            </div>
            {description ? <div className="text-sm text-ink-3">{description}</div> : null}
          </div>
          {actions ? <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div> : null}
        </header>
      ) : null}
      {toolbar ? (
        <div className="flex flex-col gap-3 border-b border-line px-4 py-3 md:flex-row md:flex-wrap md:items-center md:px-6">
          {toolbar}
        </div>
      ) : null}
      {children}
      {footer}
    </section>
  )
}

export { TableCard, type TableCardProps }
