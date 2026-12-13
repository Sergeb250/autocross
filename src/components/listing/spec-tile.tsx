import type { LucideIcon } from 'lucide-react'
import type * as React from 'react'
import { cn } from '@/lib/utils'

interface SpecTileProps {
  icon?: LucideIcon
  /** the number, already formatted: "2,494" */
  value: React.ReactNode
  /** smaller muted unit after the value: "cc", "km" */
  unit?: string
  /** "Engine" */
  label: string
  /**
   * tile: bordered tile with an icon circle (detail 2×2 grid, ref 03)
   * stat: no frame, bigger value (Showroom stat row)
   */
  variant?: 'tile' | 'stat'
  className?: string
}

/** SpecTile: one spec as a value with a muted unit and a label, in a tile or as a bare stat. */
function SpecTile({ icon: Icon, value, unit, label, variant = 'tile', className }: SpecTileProps) {
  const valueLine = (
    <span
      className={cn(
        'flex items-baseline gap-1 font-bold whitespace-nowrap text-ink tabular-nums',
        variant === 'stat' ? 'text-h2' : 'text-h3',
      )}
    >
      {value}
      {unit ? <span className="text-small font-semibold text-muted">{unit}</span> : null}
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
        <span className="truncate text-small text-muted">{label}</span>
      </div>
    )
  }

  return (
    <div
      data-slot="spec-tile"
      data-variant="tile"
      className={cn(
        'flex min-w-0 items-center gap-3 rounded-tile border border-line bg-surface p-4',
        className,
      )}
    >
      {Icon ? (
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold-ink"
        >
          <Icon strokeWidth={1.75} className="size-4.5" />
        </span>
      ) : null}
      <div className="flex min-w-0 flex-col">
        {valueLine}
        <span className="truncate text-small text-muted">{label}</span>
      </div>
    </div>
  )
}

export { SpecTile, type SpecTileProps }
