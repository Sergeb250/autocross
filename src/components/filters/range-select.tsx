import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface RangeSelectProps {
  /** the values offered in both selects, ascending */
  options: readonly number[]
  format: (value: number) => string
  min?: number
  max?: number
  onChange: (next: { min?: number; max?: number }) => void
  /** accessible names of the two selects ("Year from", "Year to") */
  fromLabel: string
  toLabel: string
  /** list the options newest first (years) */
  descending?: boolean
  disabled?: boolean
  className?: string
}

const ANY = '__any'

/**
 * RangeSelect: "From ▾ To ▾" (ref 05 registration and mileage rows). Options outside the other
 * bound are disabled so the range can never be inverted.
 */
function RangeSelect({
  options,
  format,
  min,
  max,
  onChange,
  fromLabel,
  toLabel,
  descending = false,
  disabled,
  className,
}: RangeSelectProps) {
  const t = useT()
  const list = descending ? [...options].reverse() : options
  // keep the current values selectable even if the facet range moved
  const withCurrent = (value?: number) =>
    value !== undefined && !list.includes(value)
      ? [...list, value].sort((a, b) => (descending ? b - a : a - b))
      : list

  const field = (
    side: 'min' | 'max',
    value: number | undefined,
    label: string,
    placeholder: string,
  ) => (
    <Select
      value={value !== undefined ? String(value) : ANY}
      disabled={disabled}
      onValueChange={(next) => {
        const number = next === ANY ? undefined : Number(next)
        onChange(side === 'min' ? { min: number, max } : { min, max: number })
      }}
    >
      <SelectTrigger aria-label={label} className="h-11 min-w-0 flex-1">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ANY}>{placeholder}</SelectItem>
        {withCurrent(value).map((option) => (
          <SelectItem
            key={option}
            value={String(option)}
            disabled={
              side === 'min' ? max !== undefined && option > max : min !== undefined && option < min
            }
          >
            {format(option)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )

  return (
    <div data-slot="range-select" className={cn('flex gap-2', className)}>
      {field('min', min, fromLabel, t('common.from'))}
      {field('max', max, toLabel, t('common.to'))}
    </div>
  )
}

export { RangeSelect, type RangeSelectProps }
