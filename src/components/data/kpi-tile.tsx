import { ArrowDownIcon, ArrowUpIcon, MinusIcon, type LucideIcon } from 'lucide-react'
import type * as React from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { FeaturedIcon } from './featured-icon'
import { Sparkline } from './sparkline'

type Trend = 'success' | 'danger' | 'neutral'

const TREND_TEXT: Record<Trend, string> = {
  success: 'text-success-700 [&>svg]:text-success-500',
  danger: 'text-danger-700 [&>svg]:text-danger-500',
  neutral: 'text-ink-3 [&>svg]:text-gray-400',
}

interface KpiTileProps {
  label: string
  /** already formatted, or a number (formatted with grouping) */
  value: string | number
  /** value of the previous period, for the change; omit when there is none */
  previous?: number
  /** the numeric current value when `value` is a formatted string */
  current?: number
  /** which direction is good (views up = good, pending review up = bad). Default 'up' */
  goodWhen?: 'up' | 'down' | 'neutral'
  /** caption after the change, default "vs previous 30 days" */
  periodLabel?: string
  /** daily values for the sparkline */
  trend?: readonly number[]
  /** shown as an Untitled "modern" featured icon beside the label */
  icon?: LucideIcon
  /** top-right slot, e.g. a "View report" link or a menu */
  action?: React.ReactNode
  /** a footer row under a divider, e.g. "View all" */
  footer?: React.ReactNode
  loading?: boolean
  className?: string
}

/**
 * KpiTile, the Untitled UI metric card: label, a display-size tabular value, the change against
 * the previous period (arrow and percentage in success or error, neutral when flat or when the
 * direction does not matter) and an optional sparkline, icon, action and footer.
 */
function KpiTile({
  label,
  value,
  previous,
  current,
  goodWhen = 'up',
  periodLabel,
  trend,
  icon,
  action,
  footer,
  loading = false,
  className,
}: KpiTileProps) {
  const t = useT()
  const format = useFormat()
  const now = current ?? (typeof value === 'number' ? value : undefined)

  let change: { text: string; tone: Trend; Arrow: LucideIcon; sr: string } | null = null
  if (previous !== undefined && now !== undefined) {
    if (previous === 0 && now === 0) {
      change = { text: '0%', tone: 'neutral', Arrow: MinusIcon, sr: t('listing.kpi.noChange') }
    } else if (previous === 0) {
      change = {
        text: t('listing.kpi.noPrevious'),
        tone: 'neutral',
        Arrow: MinusIcon,
        sr: t('listing.kpi.noPrevious'),
      }
    } else {
      const pct = Math.round(((now - previous) / previous) * 100)
      const up = pct > 0
      const pctText = `${format.number(Math.abs(pct))}%`
      const good =
        goodWhen === 'neutral' || pct === 0 ? null : up ? goodWhen === 'up' : goodWhen === 'down'
      change = {
        text: pctText,
        tone: good === null ? 'neutral' : good ? 'success' : 'danger',
        Arrow: pct === 0 ? MinusIcon : up ? ArrowUpIcon : ArrowDownIcon,
        sr:
          pct === 0
            ? t('listing.kpi.noChange')
            : t(up ? 'listing.kpi.up' : 'listing.kpi.down', {
                value: `${format.number(Math.abs(pct))}%`,
              }),
      }
    }
  }

  return (
    <section
      data-slot="kpi-tile"
      aria-label={label}
      aria-busy={loading || undefined}
      className={cn(
        'flex min-w-0 flex-col gap-5 rounded-card border border-line bg-surface px-4 py-5 shadow-xs md:px-5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {icon ? <FeaturedIcon icon={icon} theme="modern" size="md" /> : null}
          <h3 className="min-w-0 text-md font-semibold text-ink">{label}</h3>
        </div>
        {action}
      </div>
      {loading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-5 w-40" />
        </div>
      ) : (
        <div className="flex items-end justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-2">
            <p className="text-display-sm font-semibold text-ink tabular-nums">
              {typeof value === 'number' ? format.number(value) : value}
            </p>
            {change ? (
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">
                <span
                  className={cn(
                    'inline-flex items-center gap-0.5 tabular-nums',
                    TREND_TEXT[change.tone],
                  )}
                >
                  <change.Arrow aria-hidden="true" strokeWidth={2.5} className="size-4" />
                  <span aria-hidden="true">{change.text}</span>
                  <span className="sr-only">{change.sr}</span>
                </span>
                <span className="text-ink-3">{periodLabel ?? t('listing.kpi.vsPrevious')}</span>
              </p>
            ) : null}
          </div>
          {trend && trend.length > 1 ? (
            <Sparkline values={trend} className="mb-1 shrink-0" />
          ) : null}
        </div>
      )}
      {footer ? (
        <div className="-mx-4 -mb-5 flex items-center justify-end border-t border-line px-4 py-3 md:-mx-4 md:px-4 md:py-4">
          {footer}
        </div>
      ) : null}
    </section>
  )
}

export { KpiTile, type KpiTileProps }
