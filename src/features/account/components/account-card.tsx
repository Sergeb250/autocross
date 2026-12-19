import type { LucideIcon } from 'lucide-react'
import type * as React from 'react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { LINK_HIT_AREA } from '../lib/styles'

/**
 * Untitled card with a header row: title, count badge and an action ("See all") on one line that
 * wraps on narrow screens, then the body. Used by the account overview and the account lists.
 */
export function AccountCard({
  title,
  count,
  description,
  action,
  children,
  className,
}: {
  title: string
  /** shown as a gray badge after the title */
  count?: number
  description?: React.ReactNode
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  const format = useFormat()
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col overflow-hidden rounded-card border border-line bg-surface shadow-xs',
        className,
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-4 py-4 md:px-6 md:py-5">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-ink">{title}</h2>
            {count !== undefined && count > 0 ? (
              <Badge variant="gray" size="sm" className="tabular-nums">
                {format.number(count)}
              </Badge>
            ) : null}
          </div>
          {description ? <div className="text-sm text-ink-3">{description}</div> : null}
        </div>
        {action}
      </header>
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </section>
  )
}

/** "See all" link for a card header. */
export function SeeAllLink({ to, label }: { to: string; label?: string }) {
  const t = useT()
  return (
    <Button asChild variant="link" className={cn('font-semibold', LINK_HIT_AREA)}>
      <Link to={to}>{label ?? t('common.seeAll')}</Link>
    </Button>
  )
}

/** Placeholder rows (thumbnail, two lines, a value) while a list loads. */
export function RowsSkeleton({ rows = 3, thumb = true }: { rows?: number; thumb?: boolean }) {
  const t = useT()
  return (
    <div role="status" aria-label={t('a11y.loadingContent')} className="divide-y divide-line">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3 md:px-6">
          {thumb ? <Skeleton className="aspect-[4/3] w-20 shrink-0 rounded-md" /> : null}
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3.5 w-1/3" />
          </div>
          <Skeleton className="h-5 w-16" />
        </div>
      ))}
    </div>
  )
}

type QueryLike = {
  isPending: boolean
  isError: boolean
  isFetching: boolean
  refetch: () => unknown
}

/**
 * Loading, error and empty states of a card body; renders the children once there is data.
 */
export function CardBody({
  query,
  isEmpty,
  empty,
  rows,
  thumb,
  children,
}: {
  query: QueryLike
  isEmpty: boolean
  empty: { icon: LucideIcon; title: string; body?: string; actions?: React.ReactNode }
  rows?: number
  thumb?: boolean
  children: React.ReactNode
}) {
  if (query.isPending) return <RowsSkeleton rows={rows} thumb={thumb} />
  if (query.isError) {
    return (
      <ErrorState
        variant="plain"
        titleAs="p"
        onRetry={() => query.refetch()}
        retrying={query.isFetching}
        className="py-8"
      />
    )
  }
  if (isEmpty) {
    return (
      <EmptyState
        variant="plain"
        titleAs="p"
        icon={empty.icon}
        title={empty.title}
        body={empty.body}
        actions={empty.actions}
        className="py-8"
      />
    )
  }
  return <>{children}</>
}
