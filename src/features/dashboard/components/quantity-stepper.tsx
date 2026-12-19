import { MinusIcon, PlusIcon } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { MAX_QUANTITY } from '../listing-utils'

/**
 * Untitled number stepper: − [input] +. The input is a real number field (spinbutton), so the
 * keyboard arrows and typing work; the buttons step by one. `value` null means the field is empty.
 */
export function QuantityStepper({
  value,
  onChange,
  label,
  id,
  size = 'md',
  disabled = false,
  invalid = false,
  describedBy,
  className,
}: {
  value: number | null
  onChange: (value: number | null) => void
  /** accessible name of the number field */
  label: string
  id?: string
  size?: 'sm' | 'md'
  disabled?: boolean
  invalid?: boolean
  describedBy?: string
  className?: string
}) {
  const t = useT()
  const current = value ?? 0
  const button =
    'flex shrink-0 cursor-pointer items-center justify-center text-ink-3 transition-colors duration-100 hover:bg-surface-2 hover:text-ink-2 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent focus-visible:relative focus-visible:z-10'
  const height = size === 'sm' ? 'h-9' : 'h-10'
  return (
    <div
      className={cn(
        'inline-flex w-fit items-stretch overflow-hidden rounded-btn border bg-surface shadow-xs',
        invalid ? 'border-danger-300' : 'border-line-strong',
        disabled && 'bg-surface-2',
        height,
        className,
      )}
    >
      <button
        type="button"
        aria-label={t('dashboard.stockDialog.decrease')}
        disabled={disabled || current <= 0}
        onClick={() => onChange(Math.max(0, current - 1))}
        className={cn(button, size === 'sm' ? 'w-9' : 'w-10', 'border-r border-line-strong')}
      >
        <MinusIcon aria-hidden="true" strokeWidth={2} className="size-4" />
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        max={MAX_QUANTITY}
        step={1}
        aria-label={label}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        disabled={disabled}
        value={value === null ? '' : String(value)}
        onChange={(event) => {
          const raw = event.target.value
          if (raw === '') return onChange(null)
          const next = Number(raw)
          if (Number.isFinite(next)) onChange(Math.trunc(next))
        }}
        className={cn(
          'w-16 min-w-0 bg-transparent text-center text-md font-medium text-ink tabular-nums focus-visible:outline-none',
          '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
          'focus-visible:bg-gold-25 disabled:cursor-not-allowed disabled:text-muted',
          size === 'sm' && 'w-14 text-sm',
        )}
      />
      <button
        type="button"
        aria-label={t('dashboard.stockDialog.increase')}
        disabled={disabled || current >= MAX_QUANTITY}
        onClick={() => onChange(Math.min(MAX_QUANTITY, current + 1))}
        className={cn(button, size === 'sm' ? 'w-9' : 'w-10', 'border-l border-line-strong')}
      >
        <PlusIcon aria-hidden="true" strokeWidth={2} className="size-4" />
      </button>
    </div>
  )
}
