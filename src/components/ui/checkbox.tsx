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
        'peer group/checkbox relative grid size-5 shrink-0 place-content-center rounded-xs border border-muted bg-surface text-surface',
        'transition-[background-color,border-color] duration-150 ease-out',
        'after:absolute after:-inset-3',
        'hover:border-gold-ink active:bg-gold-soft',
        'data-[state=checked]:border-gold-ink data-[state=checked]:bg-gold-ink',
        'data-[state=indeterminate]:border-gold-ink data-[state=indeterminate]:bg-gold-ink',
        'aria-invalid:border-danger aria-invalid:bg-danger-soft',
        'data-[state=checked]:aria-invalid:border-danger data-[state=checked]:aria-invalid:bg-danger',
        'disabled:cursor-not-allowed disabled:opacity-50',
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
