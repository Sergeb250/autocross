import type * as React from 'react'
import { cn } from '@/lib/utils'

export interface DescriptionItem {
  label: React.ReactNode
  value: React.ReactNode
  /** spans the full width of the grid */
  wide?: boolean
}

/** Label / value pairs in a responsive grid (record details, private fields, summaries). */
function DescriptionList({
  items,
  columns = 2,
  className,
}: {
  items: readonly DescriptionItem[]
  columns?: 1 | 2 | 3
  className?: string
}) {
  return (
    <dl
      className={cn(
        'grid min-w-0 gap-x-6 gap-y-4',
        columns >= 2 && 'sm:grid-cols-2',
        columns === 3 && 'lg:grid-cols-3',
        className,
      )}
    >
      {items.map((item, index) => (
        <div key={index} className={cn('min-w-0', item.wide && 'sm:col-span-full')}>
          <dt className="text-sm font-medium text-ink-3">{item.label}</dt>
          <dd className="mt-1 text-sm break-words text-ink">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export { DescriptionList }
