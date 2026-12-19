import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  chartColors,
  type ChartConfig,
} from '@/components/ui/chart'
import { useFormat, useT } from '@/lib/i18n'
import type { AdminTrendPoint } from '@/services/admin/types'
import { StatusTabs } from './ui'

type Metric = 'published' | 'views' | 'contactTaps'

const LABEL_KEY = {
  published: 'admin.dashboard.trend.published',
  views: 'admin.dashboard.trend.views',
  contactTaps: 'admin.dashboard.trend.taps',
} as const

/** 30-day bar chart of listings published, views or contact taps per Kigali day. */
export function TrendChart({ trend }: { trend: AdminTrendPoint[] }) {
  const t = useT()
  const f = useFormat()
  const [metric, setMetric] = useState<Metric>('published')
  const label = t(LABEL_KEY[metric])
  const config = { value: { label, color: chartColors.views } } satisfies ChartConfig
  const data = trend.map((point) => ({
    label: f.dayMonth(`${point.date}T12:00:00+02:00`),
    value: point[metric],
  }))
  const total = data.reduce((sum, point) => sum + point.value, 0)

  return (
    <section
      aria-labelledby="admin-trend-title"
      className="flex min-w-0 flex-col gap-5 rounded-card border border-line bg-surface p-5 shadow-xs md:p-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h2 id="admin-trend-title" className="text-lg font-semibold text-ink">
            {t('admin.dashboard.trend.title')}
          </h2>
          <p className="text-sm text-ink-3">{t('admin.dashboard.trend.description')}</p>
        </div>
        <StatusTabs
          label={t('admin.dashboard.trend.metric')}
          value={metric}
          onChange={setMetric}
          options={[
            { value: 'published', label: t('admin.dashboard.trend.published') },
            { value: 'views', label: t('admin.dashboard.trend.views') },
            { value: 'contactTaps', label: t('admin.dashboard.trend.taps') },
          ]}
        />
      </div>
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-display-sm font-semibold text-ink tabular-nums">{f.number(total)}</span>
        <span className="text-sm text-ink-3">
          {label} · {t('admin.dashboard.trend.total', { value: f.number(total) })}
        </span>
      </p>
      <ChartContainer config={config} className="aspect-auto h-64 w-full min-w-0">
        <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -16 }}>
          <CartesianGrid vertical={false} stroke={chartColors.grid} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} minTickGap={28} />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={48}
            allowDecimals={false}
            tickFormatter={(value: number) => f.number(value)}
          />
          <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
          <Bar dataKey="value" name={label} fill="var(--color-value)" radius={[4, 4, 0, 0]} maxBarSize={18} />
        </BarChart>
      </ChartContainer>
    </section>
  )
}
