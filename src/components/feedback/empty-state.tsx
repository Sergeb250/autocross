import type { LucideIcon } from 'lucide-react'
import { FeaturedIcon } from '@/components/data/featured-icon'
import type * as React from 'react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  /** lucide icon shown as an Untitled "modern" featured icon */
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
 * Empty results, an empty list, a quiet notifications panel (Untitled UI empty state). The copy says which filter to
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
        variant === 'card' && 'rounded-card border border-line bg-surface shadow-xs md:py-14',
        className,
      )}
    >
      <FeaturedIcon icon={Icon} theme="modern" size="lg" />
      <Title className="mt-4 text-md font-semibold text-ink">{title}</Title>
      {body ? <div className="mt-1 max-w-sm text-sm text-ink-3">{body}</div> : null}
      {actions ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{actions}</div>
      ) : null}
    </div>
  )
}

export { EmptyState, type EmptyStateProps }
