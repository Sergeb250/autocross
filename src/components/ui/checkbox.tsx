import { CheckIcon, MinusIcon } from 'lucide-react'
import { Checkbox as CheckboxPrimitive } from 'radix-ui'
import type * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * 20px checkbox, radius 6. Checked and indeterminate fill with gold-ink (the light gold fails
 * 3:1 on white) and show a white glyph. The invisible after: area makes the target 44px.
 */
function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'peer group/checkbox relative grid size-5 shrink-0 cursor-pointer place-content-center rounded-sm border border-line-strong bg-surface text-white',
        'transition-[background-color,border-color] duration-100 ease-linear',
        'after:absolute after:-inset-3',
        'hover:border-gray-400',
        'data-[state=checked]:border-solid data-[state=checked]:bg-solid',
        'data-[state=indeterminate]:border-solid data-[state=indeterminate]:bg-solid',
        'aria-invalid:border-danger-300',
        'data-[state=checked]:aria-invalid:border-danger-600 data-[state=checked]:aria-invalid:bg-danger-600',
        'disabled:cursor-not-allowed disabled:border-line disabled:bg-surface-3 disabled:text-gray-300',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current"
      >
        <CheckIcon
          size={14}
          strokeWidth={1.75}
          absoluteStrokeWidth
          aria-hidden="true"
          className="group-data-[state=indeterminate]/checkbox:hidden"
        />
        <MinusIcon
          size={14}
          strokeWidth={1.75}
          absoluteStrokeWidth
          aria-hidden="true"
          className="hidden group-data-[state=indeterminate]/checkbox:block"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
