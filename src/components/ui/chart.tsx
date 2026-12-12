import * as React from 'react'
import * as RechartsPrimitive from 'recharts'
import type { TooltipValueType } from 'recharts'
import { useFormat } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/**
 * Charts (Recharts), white and gold (docs/DECISIONS.md D-001): views in solid gold-ink with a
 * 10% fill, contact taps in dashed gold, gridlines in the line colour, 13px muted axis ticks,
 * no decoration. The tooltip is a white panel (radius 16, hairline border, float shadow).
 *
 * Each series in the config gets a `--color-<key>` variable inside the container, so a series
 * is drawn with `stroke="var(--color-views)"`. `chartColors` and `CHART_DASH` hold the token
 * values for the two standard series.
 */

const INITIAL_DIMENSION = { width: 320, height: 200 } as const
type TooltipNameType = number | string

export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode
    icon?: React.ComponentType
    /** any CSS colour, normally a token: chartColors.views, chartColors.taps */
    color?: string
    /** drawn dashed (contact taps): the legend and tooltip indicators follow */
    dashed?: boolean
  }
>

/** Token colours for the standard series. */
export const chartColors = {
  views: 'var(--chart-views)',
  viewsFill: 'var(--chart-views-fill)',
  taps: 'var(--chart-taps)',
  grid: 'var(--chart-grid)',
  muted: 'var(--muted)',
} as const

/** stroke-dasharray of dashed series (contact taps) */
export const CHART_DASH = '5 4'

type ChartContextProps = {
  config: ChartConfig
}

const ChartContext = React.createContext<ChartContextProps | null>(null)

function useChart() {
  const context = React.useContext(ChartContext)

  if (!context) {
    throw new Error('useChart must be used within a <ChartContainer />')
  }

  return context
}

function ChartContainer({
  id,
  className,
  children,
  config,
  initialDimension = INITIAL_DIMENSION,
  ...props
}: React.ComponentProps<'div'> & {
  config: ChartConfig
  children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>['children']
  initialDimension?: {
    width: number
    height: number
  }
}) {
  const uniqueId = React.useId()
  const chartId = `chart-${id ?? uniqueId.replace(/:/g, '')}`

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        className={cn(
          'flex aspect-video justify-center text-small text-ink',
          '[&_.recharts-cartesian-axis-tick_text]:fill-muted [&_.recharts-cartesian-axis-tick_text]:font-medium',
          "[&_.recharts-cartesian-axis-line]:stroke-line [&_.recharts-cartesian-axis-tick-line]:stroke-line [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-line",
          '[&_.recharts-curve.recharts-tooltip-cursor]:stroke-gold [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-surface-2',
          "[&_.recharts-dot[stroke='#fff']]:stroke-surface [&_.recharts-sector[stroke='#fff']]:stroke-surface",
          "[&_.recharts-polar-grid_[stroke='#ccc']]:stroke-line [&_.recharts-reference-line_[stroke='#ccc']]:stroke-line",
          '[&_.recharts-radial-bar-background-sector]:fill-surface-2',
          '[&_.recharts-surface]:focus-ring-inset',
          className,
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        <RechartsPrimitive.ResponsiveContainer initialDimension={initialDimension}>
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  )
}

/** Writes one `--color-<key>` variable per configured series, scoped to the chart. */
const ChartStyle = ({ id, config }: { id: string; config: ChartConfig }) => {
  const colorConfig = Object.entries(config).filter(([, itemConfig]) => itemConfig.color)

  if (!colorConfig.length) {
    return null
  }

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `[data-chart="${id}"] {\n${colorConfig
          .map(([key, itemConfig]) => `  --color-${key}: ${itemConfig.color};`)
          .join('\n')}\n}`,
      }}
    />
  )
}

const ChartTooltip = RechartsPrimitive.Tooltip

type IndicatorKind = 'line' | 'dot' | 'dashed'

/** Series marker used by the tooltip and the legend: dot, short line or dashed line. */
function SeriesIndicator({
  kind,
  color,
  className,
}: {
  kind: IndicatorKind
  color: string | undefined
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      data-slot="chart-indicator"
      style={{ '--indicator': color } as React.CSSProperties}
      className={cn(
        'shrink-0',
        kind === 'dot' && 'size-2 rounded-full bg-(--indicator)',
        kind === 'line' && 'h-0.5 w-3 rounded-full bg-(--indicator)',
        kind === 'dashed' && 'h-0 w-3 border-t-2 border-dashed border-(--indicator)',
        className,
      )}
    />
  )
}

function ChartTooltipContent({
  active,
  payload,
  className,
  indicator = 'dot',
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  labelClassName,
  formatter,
  color,
  nameKey,
  labelKey,
}: React.ComponentProps<typeof RechartsPrimitive.Tooltip> &
  React.ComponentProps<'div'> & {
    hideLabel?: boolean
    hideIndicator?: boolean
    indicator?: IndicatorKind
    nameKey?: string
    labelKey?: string
  } & Omit<
    RechartsPrimitive.DefaultTooltipContentProps<TooltipValueType, TooltipNameType>,
    'accessibilityLayer'
  >) {
  const { config } = useChart()
  const format = useFormat()

  const tooltipLabel = React.useMemo(() => {
    if (hideLabel || !payload?.length) {
      return null
    }

    const [item] = payload
    const key = `${labelKey ?? item?.dataKey ?? item?.name ?? 'value'}`
    const itemConfig = getPayloadConfigFromPayload(config, item, key)
    const value =
      !labelKey && typeof label === 'string' ? (config[label]?.label ?? label) : itemConfig?.label

    if (labelFormatter) {
      return (
        <div className={cn('font-semibold text-ink', labelClassName)}>
          {labelFormatter(value, payload)}
        </div>
      )
    }

    if (!value) {
      return null
    }

    return <div className={cn('font-semibold text-ink', labelClassName)}>{value}</div>
  }, [label, labelFormatter, payload, hideLabel, labelClassName, config, labelKey])

  if (!active || !payload?.length) {
    return null
  }

  const nestLabel = payload.length === 1 && indicator !== 'dot'

  return (
    <div
      data-slot="chart-tooltip"
      className={cn(
        'grid min-w-36 items-start gap-1.5 rounded-tile border border-line bg-surface px-3 py-2.5 text-small text-ink shadow-float',
        className,
      )}
    >
      {!nestLabel ? tooltipLabel : null}
      <div className="grid gap-1">
        {payload
          .filter((item) => item.type !== 'none')
          .map((item, index) => {
            const key = `${nameKey ?? item.name ?? item.dataKey ?? 'value'}`
            const itemConfig = getPayloadConfigFromPayload(config, item, key)
            const indicatorColor = color ?? item.payload?.fill ?? item.color
            const kind: IndicatorKind = itemConfig?.dashed ? 'dashed' : indicator

            return (
              <div
                key={index}
                className="flex w-full flex-wrap items-center gap-2 [&>svg]:size-3 [&>svg]:text-muted"
              >
                {formatter && item?.value !== undefined && item.name ? (
                  formatter(item.value, item.name, item, index, item.payload)
                ) : (
                  <>
                    {itemConfig?.icon ? (
                      <itemConfig.icon />
                    ) : (
                      !hideIndicator && <SeriesIndicator kind={kind} color={indicatorColor} />
                    )}
                    <div
                      className={cn(
                        'flex flex-1 justify-between gap-4',
                        nestLabel ? 'items-end' : 'items-center',
                      )}
                    >
                      <div className="grid gap-0.5">
                        {nestLabel ? tooltipLabel : null}
                        <span className="text-ink-2">{itemConfig?.label ?? item.name}</span>
                      </div>
                      {item.value != null && (
                        <span className="font-bold text-ink tabular-nums">
                          {typeof item.value === 'number'
                            ? format.number(item.value)
                            : String(item.value)}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            )
          })}
      </div>
    </div>
  )
}

const ChartLegend = RechartsPrimitive.Legend

function ChartLegendContent({
  className,
  hideIcon = false,
  payload,
  verticalAlign = 'bottom',
  nameKey,
}: React.ComponentProps<'div'> & {
  hideIcon?: boolean
  nameKey?: string
} & RechartsPrimitive.DefaultLegendContentProps) {
  const { config } = useChart()

  if (!payload?.length) {
    return null
  }

  return (
    <div
      data-slot="chart-legend"
      className={cn(
        'flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-small font-medium text-ink-2',
        verticalAlign === 'top' ? 'pb-4' : 'pt-4',
        className,
      )}
    >
      {payload
        .filter((item) => item.type !== 'none')
        .map((item, index) => {
          const key = `${nameKey ?? item.dataKey ?? 'value'}`
          const itemConfig = getPayloadConfigFromPayload(config, item, key)

          return (
            <div
              key={item.value ?? index}
              className="flex items-center gap-2 [&>svg]:size-3 [&>svg]:text-muted"
            >
              {itemConfig?.icon && !hideIcon ? (
                <itemConfig.icon />
              ) : (
                <SeriesIndicator kind={itemConfig?.dashed ? 'dashed' : 'line'} color={item.color} />
              )}
              {itemConfig?.label}
            </div>
          )
        })}
    </div>
  )
}

// Helper to extract item config from a payload.
function getPayloadConfigFromPayload(config: ChartConfig, payload: unknown, key: string) {
  if (typeof payload !== 'object' || payload === null) {
    return undefined
  }

  const payloadPayload =
    'payload' in payload && typeof payload.payload === 'object' && payload.payload !== null
      ? payload.payload
      : undefined

  let configLabelKey: string = key

  if (key in payload && typeof payload[key as keyof typeof payload] === 'string') {
    configLabelKey = payload[key as keyof typeof payload] as string
  } else if (
    payloadPayload &&
    key in payloadPayload &&
    typeof payloadPayload[key as keyof typeof payloadPayload] === 'string'
  ) {
    configLabelKey = payloadPayload[key as keyof typeof payloadPayload] as string
  }

  return configLabelKey in config ? config[configLabelKey] : config[key]
}

export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartStyle,
}
