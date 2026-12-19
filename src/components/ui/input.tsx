import type * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Field look shared by Input, Textarea, SelectTrigger and the combobox triggers, following the
 * Untitled UI input: white, 8px corners, 1px gray-300 border, xs shadow, 16px text (no zoom on
 * iOS). Focus swaps the border for a 2px gold ring; aria-invalid turns it red. Disabled fields
 * use the disabled background instead of opacity.
 */
const fieldClassName = cn(
  'w-full min-w-0 rounded-btn border border-line-strong bg-surface text-md text-ink shadow-xs',
  'transition-[border-color,box-shadow] duration-100 ease-linear',
  'placeholder:text-muted',
  'focus-visible:border-focus-ring focus-visible:ring-1 focus-visible:ring-focus-ring focus-visible:outline-none',
  'aria-invalid:border-danger-300 aria-invalid:focus-visible:border-danger-500 aria-invalid:focus-visible:ring-danger-500',
  'disabled:cursor-not-allowed disabled:border-line disabled:bg-surface-2 disabled:text-muted',
)

/** Heights for the Untitled sizes: sm 36, md 40 (default), lg 44. */
const fieldSizes = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-10 px-3',
  lg: 'h-11 px-3.5',
} as const

type FieldSize = keyof typeof fieldSizes

function Input({
  className,
  type,
  inputSize = 'md',
  ...props
}: React.ComponentProps<'input'> & {
  /** Untitled input size: sm 36, md 40 (default), lg 44 */
  inputSize?: FieldSize
}) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        fieldClassName,
        fieldSizes[inputSize],
        'file:mr-3 file:inline-flex file:h-7 file:items-center file:rounded-sm file:border-0 file:bg-surface-3 file:px-2.5 file:text-sm file:font-semibold file:text-ink-2',
        className,
      )}
      {...props}
    />
  )
}

export { Input, fieldClassName, fieldSizes, type FieldSize }
