import { ChartLineIcon } from 'lucide-react'
import type * as React from 'react'
import { Area, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from 'recharts'
import { EmptyState } from '@/components/feedback/empty-state'
import {
  CHART_DASH,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  chartColors,
  type ChartConfig,
} from '@/components/ui/chart'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { SeriesPoint } from '@/services/seller-types'

export type ChartPeriod = 7 | 30

/** Period switch (7 or 30 days) in the Untitled segmented style. */
export function PeriodTabs({
  value,
  onChange,
  className,
}: {
  value: ChartPeriod
  onChange: (period: ChartPeriod) => void
  className?: string
}) {
  const t = useT()
  return (
    <Tabs
      value={String(value)}
      onValueChange={(next) => onChange(next === '7' ? 7 : 30)}
      className={className}
    >
      <TabsList aria-label={t('dashboard.chart.period')}>
        <TabsTrigger value="7">{t('ui.filters.last7')}</TabsTrigger>
        <TabsTrigger value="30">{t('ui.filters.last30')}</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}

function LegendItem({ dashed, label, value }: { dashed?: boolean; label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="flex items-center gap-2 text-sm font-medium text-ink-3">
        <span
          aria-hidden="true"
          className={cn(
            'w-3 shrink-0',
            dashed
              ? 'h-0 border-t-2 border-dashed border-chart-taps'
              : 'h-0.5 rounded-full bg-chart-views',
          )}
        />
        {label}
      </span>
      <span className="text-display-xs font-semibold text-ink tabular-nums">{value}</span>
    </div>
  )
}

/**
 * Untitled chart card: daily listing views (gold area, left axis) against contact taps (dashed
 * black line, right axis), with the totals of the period as the legend. The two series have very
 * different sizes, so each has its own axis.
 */
export function ViewsTapsChart({
  series,
  period,
  onPeriodChange,
  title,
  description,
  loading = false,
  className,
  headingAs: Heading = 'h2',
}: {
  series: readonly SeriesPoint[]
  period: ChartPeriod
  /** shows the 7/30 day switch in the header */
  onPeriodChange?: (period: ChartPeriod) => void
  title: string
  description?: React.ReactNode
  loading?: boolean
  className?: string
  headingAs?: 'h2' | 'h3'
}) {
  const t = useT()
  const format = useFormat()
  const points = series.slice(-period).map((point) => ({
    ...point,
    label: format.dayMonth(`${point.date}T12:00:00Z`),
  }))
  const views = points.reduce((sum, p) => sum + p.views, 0)
  const taps = points.reduce((sum, p) => sum + p.contactTaps, 0)
  const config = {
    views: { label: t('dashboard.ui.views'), color: chartColors.views },
    contactTaps: { label: t('dashboard.ui.taps'), color: chartColors.taps, dashed: true },
  } satisfies ChartConfig

  return (
    <section
      className={cn(
        'flex min-w-0 flex-col rounded-card border border-line bg-surface shadow-xs',
        className,
      )}
    >
      <header className="flex flex-col gap-4 border-b border-line px-4 py-5 sm:flex-row sm:items-start sm:justify-between md:px-6">
        <div className="flex min-w-0 flex-col gap-1">
          <Heading className="text-lg font-semibold text-ink">{title}</Heading>
          {description ? <div className="text-sm text-ink-3">{description}</div> : null}
        </div>
        {onPeriodChange ? (
          <PeriodTabs value={period} onChange={onPeriodChange} className="shrink-0" />
        ) : null}
      </header>
      <div className="flex flex-col gap-4 px-4 pt-5 pb-4 md:px-6">
        {loading ? (
          <>
            <div className="flex gap-8">
              <Skeleton className="h-14 w-32" />
              <Skeleton className="h-14 w-32" />
            </div>
            <Skeleton className="h-60 w-full rounded-lg" />
          </>
        ) : views === 0 && taps === 0 ? (
          <EmptyState
            variant="plain"
            icon={ChartLineIcon}
            titleAs="p"
            title={t('dashboard.chart.empty')}
            body={t('dashboard.chart.emptyBody')}
          />
        ) : (
          <>
            <div className="flex flex-wrap gap-x-10 gap-y-3">
              <LegendItem label={t('dashboard.ui.views')} value={format.number(views)} />
              <LegendItem dashed label={t('dashboard.ui.taps')} value={format.number(taps)} />
            </div>
            <ChartContainer
              config={config}
              role="img"
              aria-label={t('dashboard.chart.summary', {
                days: period,
                views: format.number(views),
                taps: format.number(taps),
              })}
              className="aspect-auto h-60 w-full md:h-64"
            >
              <ComposedChart data={points} margin={{ top: 8, right: 0, bottom: 0, left: -8 }}>
                <CartesianGrid vertical={false} stroke={chartColors.grid} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  minTickGap={28}
                />
                <YAxis
                  yAxisId="views"
                  tickLine={false}
                  axisLine={false}
                  width={48}
                  allowDecimals={false}
                  tickFormatter={(value: number) => format.number(value)}
                />
                <YAxis
                  yAxisId="taps"
                  orientation="right"
                  tickLine={false}
                  axisLine={false}
                  width={36}
                  allowDecimals={false}
                  tickFormatter={(value: number) => format.number(value)}
                />
                <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                <Area
                  yAxisId="views"
                  dataKey="views"
                  type="monotone"
                  stroke="var(--color-views)"
                  strokeWidth={2}
                  fill={chartColors.viewsFill}
                  fillOpacity={1}
                  isAnimationActive={false}
                />
                <Line
                  yAxisId="taps"
                  dataKey="contactTaps"
                  type="monotone"
                  stroke="var(--color-contactTaps)"
                  strokeWidth={2}
                  strokeDasharray={CHART_DASH}
                  dot={false}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ChartContainer>
          </>
        )}
      </div>
    </section>
  )
}
