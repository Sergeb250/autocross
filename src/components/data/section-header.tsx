import type * as React from 'react'
import { cn } from '@/lib/utils'

interface SectionHeaderProps {
  title: React.ReactNode
  /** supporting text under the title */
  description?: React.ReactNode
  /** buttons or links on the right */
  actions?: React.ReactNode
  /** a badge after the title, e.g. a count */
  badge?: React.ReactNode
  /** 1px rule under the header (Untitled "section header" with divider) */
  divider?: boolean
  /** heading level (default h2) */
  as?: 'h2' | 'h3'
  id?: string
  className?: string
}

/** Section header (Untitled UI): text-lg semibold title, gray-600 supporting text, actions. */
function SectionHeader({
  title,
  description,
  actions,
  badge,
  divider = false,
  as: Heading = 'h2',
  id,
  className,
}: SectionHeaderProps) {
  return (
    <div
      data-slot="section-header"
      className={cn(
        'flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between',
        divider && 'border-b border-line pb-5',
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <Heading id={id} className="text-lg font-semibold text-ink">
            {title}
          </Heading>
          {badge}
        </div>
        {description ? <div className="text-sm text-ink-3">{description}</div> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  )
}

export { SectionHeader, type SectionHeaderProps }
