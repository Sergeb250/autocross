import type { LucideIcon } from 'lucide-react'
import type * as React from 'react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  /** lucide icon shown in a 56px gold-soft circle */
  icon: LucideIcon
  title: string
  /** one or two short sentences: what is empty and what to do about it */
  body?: React.ReactNode
  /** buttons or links, e.g. "Reset filters" and "Browse cars" */
  actions?: React.ReactNode
  /** card: white card with a hairline border (default); plain: no frame, inside another card */
  variant?: 'card' | 'plain'
  /** heading level of the title (default h2) */
  titleAs?: 'h2' | 'h3' | 'p'
  className?: string
}

/**
 * Empty results, an empty list, a quiet notifications panel. The copy says which filter to
 * relax or what to do next; it never apologises and never shows an illustration.
 */
function EmptyState({
  icon: Icon,
  title,
  body,
  actions,
  variant = 'card',
  titleAs: Title = 'h2',
  className,
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        'flex flex-col items-center px-6 py-10 text-center',
        variant === 'card' && 'rounded-card border border-line bg-surface md:py-14',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-full bg-gold-soft text-gold-ink"
      >
        <Icon strokeWidth={1.75} className="size-6" />
      </span>
      <Title className="mt-4 text-h3 text-ink">{title}</Title>
      {body ? <div className="mt-1.5 max-w-sm text-body text-ink-2">{body}</div> : null}
      {actions ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{actions}</div>
      ) : null}
    </div>
  )
}

export { EmptyState, type EmptyStateProps }
