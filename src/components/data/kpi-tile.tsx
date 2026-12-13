import { ArrowDownRightIcon, ArrowUpRightIcon, MinusIcon, type LucideIcon } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { TONE_FILL, TONE_TEXT, type Tone } from '@/components/listing/tones'
import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { Sparkline } from './sparkline'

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
  icon?: LucideIcon
  loading?: boolean
  className?: string
}

/**
 * KpiTile (dashboard Overview): label, big tabular value, the change against the previous period
 * with a tone (success when it moves the good way, danger when the bad way, neutral otherwise)
 * and an optional sparkline.
 */
function KpiTile({
  label,
  value,
  previous,
  current,
  goodWhen = 'up',
  periodLabel,
  trend,
  icon: Icon,
  loading = false,
  className,
}: KpiTileProps) {
  const t = useT()
  const format = useFormat()
  const now = current ?? (typeof value === 'number' ? value : undefined)

  let change: { text: string; tone: Tone; Arrow: LucideIcon; sr: string } | null = null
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
      const pctText = `${up ? '+' : pct < 0 ? '−' : ''}${format.number(Math.abs(pct))}%`
      const good =
        goodWhen === 'neutral' || pct === 0 ? null : up ? goodWhen === 'up' : goodWhen === 'down'
      change = {
        text: pctText,
        tone: good === null ? 'neutral' : good ? 'success' : 'danger',
        Arrow: pct === 0 ? MinusIcon : up ? ArrowUpRightIcon : ArrowDownRightIcon,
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
        'flex min-w-0 flex-col gap-3 rounded-card border border-line bg-surface p-5 shadow-card',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-small font-semibold text-ink-2">{label}</h3>
        {Icon ? (
          <span
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-full bg-gold-soft text-gold-ink"
          >
            <Icon strokeWidth={1.75} className="size-4.5" />
          </span>
        ) : null}
      </div>
      {loading ? (
        <>
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-6 w-40" />
        </>
      ) : (
        <>
          <div className="flex items-end justify-between gap-3">
            <p className="text-h1 text-ink tabular-nums">
              {typeof value === 'number' ? format.number(value) : value}
            </p>
            {trend && trend.length > 1 ? <Sparkline values={trend} className="mb-1" /> : null}
          </div>
          {change ? (
            <p className="flex flex-wrap items-center gap-2 text-small text-muted">
              <span
                className={cn(
                  'inline-flex h-6 items-center gap-1 rounded-full border px-2 font-bold tabular-nums',
                  TONE_FILL[change.tone],
                  TONE_TEXT[change.tone],
                )}
              >
                <change.Arrow aria-hidden="true" strokeWidth={2} className="size-3.5" />
                <span aria-hidden="true">{change.text}</span>
                <span className="sr-only">{change.sr}</span>
              </span>
              {periodLabel ?? t('listing.kpi.vsPrevious')}
            </p>
          ) : null}
        </>
      )}
    </section>
  )
}

export { KpiTile, type KpiTileProps }
