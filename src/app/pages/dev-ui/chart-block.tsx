import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, XAxis, YAxis } from 'recharts'
import {
  CHART_DASH,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  chartColors,
  type ChartConfig,
} from '@/components/ui/chart'
import { DevBlock, DevGroup } from './dev-ui-kit'

/**
 * A fixed sample series (styling only, not data): 30 days of views and contact taps with a weekly
 * rhythm, computed from a formula so it is identical on every load.
 */
const SAMPLE_SERIES = Array.from({ length: 30 }, (_, index) => {
  const day = index + 12
  const weekly = [0.82, 0.9, 0.95, 1, 1.08, 1.32, 1.18][index % 7]
  const trend = 1 + index / 45
  const views = Math.round(64 * weekly * trend + ((index * 37) % 11))
  const taps = Math.round(views * (0.07 + ((index * 13) % 5) / 100))
  return { label: day <= 30 ? `${day} Nov` : `${day - 30} Dec`, views, taps }
})

const SAMPLE_CHANNELS = [
  { channel: 'Call', taps: 46 },
  { channel: 'WhatsApp', taps: 112 },
  { channel: 'Show contacts', taps: 74 },
]

const trendConfig = {
  views: { label: 'Views', color: chartColors.views },
  taps: { label: 'Contact taps', color: chartColors.taps, dashed: true },
} satisfies ChartConfig

const channelConfig = {
  taps: { label: 'Contact taps', color: chartColors.views },
} satisfies ChartConfig

/** Chart: views vs contact taps (area + dashed line) and a bar chart. */
function ChartBlock() {
  return (
    <DevBlock
      id="chart"
      title="Chart"
      description="Views in solid gold-ink with a 10% fill, contact taps in dashed gold, gridlines in the line colour, muted 13px ticks. Sample series for styling only."
    >
      <DevGroup title="Views vs contact taps, 30 days">
        <ChartContainer config={trendConfig} className="aspect-auto h-72 w-full">
          <AreaChart data={SAMPLE_SERIES} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
            <CartesianGrid vertical={false} stroke={chartColors.grid} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              minTickGap={24}
            />
            <YAxis tickLine={false} axisLine={false} width={44} />
            <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
            <Area
              dataKey="views"
              type="monotone"
              stroke="var(--color-views)"
              strokeWidth={2}
              fill={chartColors.viewsFill}
              fillOpacity={1}
            />
            <Line
              dataKey="taps"
              type="monotone"
              stroke="var(--color-taps)"
              strokeWidth={2}
              strokeDasharray={CHART_DASH}
              dot={false}
            />
            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
      </DevGroup>

      <DevGroup title="Contact taps by channel">
        <ChartContainer config={channelConfig} className="aspect-auto h-56 w-full max-w-xl">
          <BarChart data={SAMPLE_CHANNELS} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
            <CartesianGrid vertical={false} stroke={chartColors.grid} />
            <XAxis dataKey="channel" tickLine={false} axisLine={false} tickMargin={10} />
            <YAxis tickLine={false} axisLine={false} width={44} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
            <Bar dataKey="taps" fill="var(--color-taps)" radius={[8, 8, 0, 0]} maxBarSize={56} />
          </BarChart>
        </ChartContainer>
      </DevGroup>
    </DevBlock>
  )
}

export { ChartBlock }
