import { useId, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useT, useFormat } from '@/lib/i18n'
import type { SeriesPoint } from '@/services/seller-types'
import { Choice, Panel } from './portal'

export function ActivityChart({ series }: { series: SeriesPoint[] }) {
  const t = useT(),
    format = useFormat(),
    id = useId()
  const [metric, setMetric] = useState<'views' | 'contactTaps'>('views')
  const [period, setPeriod] = useState(30)
  const data = series
    .slice(-period)
    .map((day) => ({ ...day, label: format.dayMonth(day.date + 'T12:00:00Z') }))
  const label = metric === 'views' ? t('dashboard.ui.views') : t('dashboard.ui.taps')
  return (
    <Panel
      title={t('dashboard.ui.traffic')}
      action={
        <div className="flex flex-wrap gap-2">
          <Choice
            label={t('dashboard.ui.traffic')}
            value={metric}
            options={[
              ['views', t('dashboard.ui.views')],
              ['contactTaps', t('dashboard.ui.taps')],
            ]}
            onChange={(e) => setMetric(e.target.value === 'views' ? 'views' : 'contactTaps')}
          />
          {series.length > 7 && (
            <Choice
              label={t('dashboard.ui.month')}
              value={period}
              onChange={(e) => setPeriod(Number(e.target.value))}
              options={[
                ['7', t('dashboard.ui.week')],
                ['30', t('dashboard.ui.month')],
              ]}
            />
          )}
        </div>
      }
    >
      <div className="px-5 pt-5">
        <span className="text-h1 tabular-nums">
          {format.number(data.reduce((sum, d) => sum + d[metric], 0))}
        </span>{' '}
        <span className="text-small text-muted">{label}</span>
      </div>
      <div className="h-60 w-full min-w-0 py-4 pr-5 text-small">
        <ResponsiveContainer width="100%" height="100%" minWidth={1}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--gold)" stopOpacity={0.5} />
                <stop offset="100%" stopColor="var(--gold)" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--muted)' }}
              minTickGap={26}
            />
            <YAxis
              tickFormatter={(v) => format.number(v)}
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--muted)' }}
              allowDecimals={false}
            />
            <Tooltip
              formatter={(v) => format.number(Number(v))}
              contentStyle={{ borderRadius: 'var(--radius-btn)', borderColor: 'var(--line)' }}
            />
            <Area
              type="monotone"
              dataKey={metric}
              name={label}
              stroke="var(--chart-views)"
              strokeWidth={2}
              fill={'url(#' + id + ')'}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  )
}
