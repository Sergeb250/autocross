import type * as React from 'react'
import { cn } from '@/lib/utils'

interface FilterSectionProps {
  title: string
  /** right side of the heading (a tooltip, a currency toggle) */
  action?: React.ReactNode
  /** id of the control the heading labels (renders a <label>) */
  htmlFor?: string
  children: React.ReactNode
  className?: string
}

/** One titled group in the filter panel or sheet (Untitled: semibold 14px label, 12px gap). */
function FilterSection({ title, action, htmlFor, children, className }: FilterSectionProps) {
  const Heading = htmlFor ? 'label' : 'h3'
  return (
    <section data-slot="filter-section" className={cn('flex min-w-0 flex-col gap-3', className)}>
      <div className="flex min-h-6 items-center justify-between gap-2">
        <Heading {...(htmlFor ? { htmlFor } : {})} className="text-sm font-semibold text-ink-2">
          {title}
        </Heading>
        {action}
      </div>
      {children}
    </section>
  )
}

export { FilterSection, type FilterSectionProps }
