import type * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Field look shared by Input, Textarea, SelectTrigger and CommandInput: warm white fill,
 * transparent 1px border (hairline on hover), radius 16, gold focus outline (global rule),
 * danger border and tint when aria-invalid.
 */
const fieldClassName = cn(
  'w-full min-w-0 rounded-tile border border-transparent bg-surface-2 text-body text-ink',
  'transition-[color,background-color,border-color] duration-200 ease-out',
  'placeholder:text-muted hover:border-line',
  'aria-invalid:border-danger aria-invalid:bg-danger-soft',
  'disabled:cursor-not-allowed disabled:border-transparent disabled:text-muted disabled:opacity-60',
)

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        fieldClassName,
        'h-12 px-4',
        'file:mr-3 file:inline-flex file:h-8 file:items-center file:rounded-full file:border file:border-gold file:bg-surface file:px-3 file:text-small file:font-semibold file:text-gold-ink',
        className,
      )}
      {...props}
    />
  )
}

export { Input, fieldClassName }
