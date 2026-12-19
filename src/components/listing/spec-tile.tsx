import type { LucideIcon } from 'lucide-react'
import type * as React from 'react'
import { cn } from '@/lib/utils'

interface SpecTileProps {
  icon?: LucideIcon
  /** the number, already formatted: "2,494" */
  value: React.ReactNode
  /** smaller gray unit after the value: "cc", "km" */
  unit?: string
  /** "Engine" */
  label: string
  /**
   * tile: bordered 12px tile with an Untitled "modern" featured icon (detail 2×2 grid, ref 03)
   * stat: no frame, bigger value (Showroom stat row)
   */
  variant?: 'tile' | 'stat'
  className?: string
}

/** SpecTile: one spec as a value with a gray unit and a label, in a tile or as a bare stat. */
function SpecTile({ icon: Icon, value, unit, label, variant = 'tile', className }: SpecTileProps) {
  const valueLine = (
    <span
      className={cn(
        'flex min-w-0 items-baseline gap-1 font-semibold text-ink tabular-nums',
        variant === 'stat' ? 'text-display-xs' : 'text-md',
      )}
    >
      <span className="truncate">{value}</span>
      {unit ? <span className="shrink-0 text-sm font-medium text-ink-3">{unit}</span> : null}
    </span>
  )

  if (variant === 'stat') {
    return (
      <div
        data-slot="spec-tile"
        data-variant="stat"
        className={cn('flex min-w-0 flex-col gap-0.5', className)}
      >
        {valueLine}
        <span className="truncate text-sm text-ink-3">{label}</span>
      </div>
    )
  }

  return (
    <div
      data-slot="spec-tile"
      data-variant="tile"
      className={cn(
        'flex min-w-0 items-center gap-3 rounded-xl border border-line bg-surface p-3.5 shadow-xs',
        className,
      )}
    >
      {Icon ? (
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface text-ink-2 shadow-xs-skeuomorphic ring-1 ring-line-strong ring-inset"
        >
          <Icon strokeWidth={1.75} className="size-5" />
        </span>
      ) : null}
      <div className="flex min-w-0 flex-col">
        {valueLine}
        <span className="truncate text-sm text-ink-3">{label}</span>
      </div>
    </div>
  )
}

export { SpecTile, type SpecTileProps }
