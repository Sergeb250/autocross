import { CheckIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SwatchOption {
  value: string
  /** accessible name, e.g. "Red" or "Pearl White" */
  label: string
  /** fill colour */
  hex: string
  /** shown in the name: "Red, 6" */
  count?: number
  /** a light colour: adds a hairline border and a dark check */
  light?: boolean
  disabled?: boolean
}

interface ColourSwatchesProps {
  options: readonly SwatchOption[]
  value: readonly string[]
  onValueChange?: (value: string[]) => void
  /** single choice (Showroom, detail "also available in"); default multiple (filters) */
  multiple?: boolean
  /** group label */
  label: string
  size?: 'md' | 'sm'
  className?: string
}

/**
 * ColourSwatches: round colour buttons (ref 05). Selected swatches get a gold-500 ring with a 2px
 * gap and a check mark. Each swatch is a toggle with aria-pressed and a 44px target.
 */
function ColourSwatches({
  options,
  value,
  onValueChange,
  multiple = true,
  label,
  size = 'md',
  className,
}: ColourSwatchesProps) {
  const toggle = (option: string) => {
    if (!onValueChange) return
    if (!multiple) return onValueChange(value.includes(option) ? [] : [option])
    onValueChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option])
  }

  return (
    <div
      role="group"
      aria-label={label}
      data-slot="colour-swatches"
      className={cn('flex flex-wrap gap-2', className)}
    >
      {options.map((option) => {
        const selected = value.includes(option.value)
        const name = option.count !== undefined ? `${option.label}, ${option.count}` : option.label
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            aria-label={name}
            title={option.label}
            disabled={option.disabled}
            onClick={() => toggle(option.value)}
            className={cn(
              'group/swatch relative flex size-11 items-center justify-center rounded-full',
              'disabled:cursor-not-allowed disabled:opacity-40',
            )}
          >
            <span
              aria-hidden="true"
              style={{ backgroundColor: option.hex }}
              className={cn(
                'flex items-center justify-center rounded-full transition-[box-shadow,transform] duration-200 ease-out',
                size === 'md' ? 'size-8' : 'size-7',
                option.light ? 'border border-line-strong' : 'border border-black/10',
                'group-hover/swatch:ring-2 group-hover/swatch:ring-gray-200 group-hover/swatch:ring-offset-2 group-hover/swatch:ring-offset-surface',
                'group-active/swatch:scale-95',
                selected &&
                  'ring-2 ring-gold-500 ring-offset-2 ring-offset-surface group-hover/swatch:ring-gold-500',
              )}
            >
              {selected ? (
                <CheckIcon
                  strokeWidth={2.5}
                  className={cn('size-4', option.light ? 'text-gray-900' : 'text-white')}
                />
              ) : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export { ColourSwatches, type ColourSwatchesProps, type SwatchOption }
