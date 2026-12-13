import * as React from 'react'
import { cn } from '@/lib/utils'

interface SparklineProps {
  values: readonly number[]
  /** accessible description; omit for a decorative line next to a labelled value */
  label?: string
  className?: string
}

/**
 * Sparkline: a tiny line chart (gold-ink line with a 10% fill, D-001 chart colours), no axes.
 * It scales to its box (default 96×32).
 */
function Sparkline({ values, label, className }: SparklineProps) {
  const id = React.useId()
  if (values.length < 2) return null
  const width = 96
  const height = 32
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * width
    const y = height - 2 - ((value - min) / span) * (height - 4)
    return [x, y] as const
  })
  const line = points
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ')
  const area = `${line} L${width},${height} L0,${height} Z`

  return (
    <svg
      data-slot="sparkline"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('h-8 w-24 overflow-visible', className)}
    >
      {label ? <title id={id}>{label}</title> : null}
      <path d={area} fill="var(--chart-views-fill)" />
      <path
        d={line}
        fill="none"
        stroke="var(--chart-views)"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export { Sparkline, type SparklineProps }
