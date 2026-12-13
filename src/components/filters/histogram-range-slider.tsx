import * as React from 'react'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Slider } from '@/components/ui/slider'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { Currency, PriceHistogram } from '@/types'

interface HistogramRangeSliderProps {
  /** bins from useCarPriceHistogram / usePartPriceHistogram (current filters, price excluded) */
  histogram?: PriceHistogram | null
  /** selected bounds in MAJOR units; undefined = open end */
  min?: number
  max?: number
  /** called when a drag ends or a typed amount is confirmed; undefined clears that bound */
  onValueCommit: (next: { min?: number; max?: number }) => void
  currency: Currency
  /** shows the RWF | USD toggle when given */
  onCurrencyChange?: (currency: Currency) => void
  loading?: boolean
  /** group label (default "Price") */
  label?: string
  /** hide the visible heading (when the surrounding section already has one) */
  hideLabel?: boolean
  className?: string
}

/** A round step: about 1/100 of the range, snapped to 1, 2 or 5 × a power of ten. */
function niceStep(span: number): number {
  if (span <= 0) return 1
  const raw = span / 100
  const power = 10 ** Math.floor(Math.log10(raw))
  const unit = raw / power
  return (unit < 1.5 ? 1 : unit < 3.5 ? 2 : unit < 7.5 ? 5 : 10) * power
}

const digitsOnly = (text: string) => {
  const cleaned = text.replace(/[^\d]/g, '')
  return cleaned ? Number(cleaned) : undefined
}

/**
 * HistogramRangeSlider (ref 02, ref 04): the price histogram drawn behind a dual-thumb Slider.
 * Bars inside the selected range are gold-ink, bars outside are the line colour. Min and max
 * fields below accept typed amounts (committed on blur or Enter). Optional RWF | USD toggle.
 */
function HistogramRangeSlider({
  histogram,
  min,
  max,
  onValueCommit,
  currency,
  onCurrencyChange,
  loading = false,
  label,
  hideLabel = false,
  className,
}: HistogramRangeSliderProps) {
  const t = useT()
  const format = useFormat()
  const id = React.useId()
  const domainMin = histogram?.min ?? 0
  const domainMax = Math.max(histogram?.max ?? 0, domainMin + 1)
  const step = niceStep(domainMax - domainMin)
  const lo = Math.max(domainMin, Math.min(min ?? domainMin, domainMax))
  const hi = Math.min(domainMax, Math.max(max ?? domainMax, lo))

  // the drag position, reset whenever the committed value or the domain changes
  const source = `${lo}|${hi}|${domainMin}|${domainMax}`
  const [draft, setDraft] = React.useState({ source, value: [lo, hi] as [number, number] })
  if (draft.source !== source) setDraft({ source, value: [lo, hi] })
  const [dLo, dHi] = draft.value

  const commit = ([nextLo, nextHi]: number[]) => {
    const a = nextLo ?? domainMin
    const b = nextHi ?? domainMax
    onValueCommit({
      min: a <= domainMin ? undefined : a,
      max: b >= domainMax ? undefined : b,
    })
  }

  const bins = histogram?.bins ?? []
  const peak = Math.max(1, ...bins.map((bin) => bin.count))
  const hasData = bins.length > 0 && bins.some((bin) => bin.count > 0)
  const unit = currency === 'RWF' ? 'RWF' : '$'
  const money = (value: number) => format.number(value)

  return (
    <div
      role="group"
      aria-labelledby={hideLabel ? undefined : `${id}-label`}
      aria-label={hideLabel ? (label ?? t('filters.price.label')) : undefined}
      data-slot="histogram-range-slider"
      className={cn('flex flex-col gap-3', className)}
    >
      {!hideLabel || onCurrencyChange ? (
        <div className="flex items-center justify-between gap-3">
          {hideLabel ? (
            <span />
          ) : (
            <span id={`${id}-label`} className="text-small font-bold text-ink">
              {label ?? t('filters.price.label')}
            </span>
          )}
          {onCurrencyChange ? (
            <ToggleGroup
              type="single"
              spacing={0}
              size="sm"
              value={currency}
              aria-label={t('filters.price.currency')}
              onValueChange={(next) => {
                if (next === 'RWF' || next === 'USD') onCurrencyChange(next)
              }}
            >
              <ToggleGroupItem value="RWF" className="h-8 px-3 text-small">
                RWF
              </ToggleGroupItem>
              <ToggleGroupItem value="USD" className="h-8 px-3 text-small">
                USD
              </ToggleGroupItem>
            </ToggleGroup>
          ) : null}
        </div>
      ) : null}

      {loading && !histogram ? (
        <Skeleton className="h-24" />
      ) : hasData ? (
        <div className="relative px-3">
          <div
            role="img"
            aria-label={t('filters.price.histogram')}
            className="flex h-16 items-end gap-0.5"
          >
            {bins.map((bin, index) => {
              const inRange = bin.to > dLo && bin.from < dHi
              return (
                <span
                  key={index}
                  className={cn(
                    'min-h-0.5 flex-1 rounded-t-xs transition-colors duration-150 ease-out',
                    inRange ? 'bg-gold-ink' : 'bg-line',
                  )}
                  style={{
                    height: `${bin.count === 0 ? 3 : Math.max(8, (bin.count / peak) * 100)}%`,
                  }}
                />
              )
            })}
          </div>
          <Slider
            className="-mt-5.5"
            min={domainMin}
            max={domainMax}
            step={step}
            minStepsBetweenThumbs={1}
            value={[dLo, dHi]}
            thumbLabels={[t('filters.price.min'), t('filters.price.max')]}
            onValueChange={(value) =>
              setDraft({ source, value: [value[0] ?? dLo, value[1] ?? dHi] })
            }
            onValueCommit={commit}
            disabled={loading}
          />
        </div>
      ) : (
        <p className="rounded-tile bg-surface-2 px-4 py-6 text-center text-small text-muted">
          {t('filters.price.noData')}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <AmountField
          label={t('filters.price.min')}
          unit={unit}
          value={min}
          placeholder={hasData ? money(domainMin) : ''}
          format={money}
          onCommit={(value) => onValueCommit({ min: value, max })}
        />
        <AmountField
          label={t('filters.price.max')}
          unit={unit}
          value={max}
          placeholder={hasData ? money(domainMax) : ''}
          format={money}
          onCommit={(value) => onValueCommit({ min, max: value })}
        />
      </div>
    </div>
  )
}

function AmountField({
  label,
  unit,
  value,
  placeholder,
  format,
  onCommit,
}: {
  label: string
  unit: string
  value?: number
  placeholder: string
  format: (value: number) => string
  onCommit: (value: number | undefined) => void
}) {
  const shown = value !== undefined ? format(value) : ''
  const [text, setText] = React.useState({ source: shown, value: shown })
  if (text.source !== shown) setText({ source: shown, value: shown })

  const commit = () => {
    const next = digitsOnly(text.value)
    if (next !== value) onCommit(next)
  }

  return (
    <label className="relative flex flex-col">
      <span className="sr-only">{label}</span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-badge font-semibold text-muted"
      >
        {unit}
      </span>
      <Input
        inputMode="numeric"
        autoComplete="off"
        value={text.value}
        placeholder={placeholder}
        onChange={(event) => setText({ source: shown, value: event.target.value })}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            commit()
          }
        }}
        className={cn(
          'h-11 pr-2 text-small font-semibold tabular-nums',
          unit === '$' ? 'pl-7' : 'pl-11',
        )}
      />
    </label>
  )
}

export { HistogramRangeSlider, type HistogramRangeSliderProps }
