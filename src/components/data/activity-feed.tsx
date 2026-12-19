import type * as React from 'react'
import { cn } from '@/lib/utils'

export interface ActivityItem {
  id: string
  /** avatar or featured icon */
  leading?: React.ReactNode
  /** "Diane Mukamana approved AX-1042" */
  title: React.ReactNode
  /** formatted time */
  time?: React.ReactNode
  /** reason, comment or details */
  body?: React.ReactNode
  /** badge after the title */
  badge?: React.ReactNode
}

/** Untitled UI activity feed: a vertical timeline with a connector between entries. */
function ActivityFeed({ items, className }: { items: readonly ActivityItem[]; className?: string }) {
  return (
    <ol className={cn('flex min-w-0 flex-col', className)}>
      {items.map((item, index) => (
        <li key={item.id} className="relative flex gap-3 pb-6 last:pb-0">
          {index < items.length - 1 ? (
            <span
              aria-hidden="true"
              className="absolute top-12 bottom-1 left-5 w-0.5 -translate-x-1/2 rounded-full bg-line"
            />
          ) : null}
          <div className="relative flex size-10 shrink-0 items-center justify-center">
            {item.leading}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="min-w-0 text-sm font-semibold break-words text-ink-2">{item.title}</p>
              {item.badge}
              {item.time ? <span className="text-xs text-ink-3">{item.time}</span> : null}
            </div>
            {item.body ? <div className="text-sm break-words text-ink-3">{item.body}</div> : null}
          </div>
        </li>
      ))}
    </ol>
  )
}

export { ActivityFeed }
