import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import type * as React from 'react'
import { cn } from '@/lib/utils'

function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn('grid gap-3', className)}
      {...props}
    />
  )
}

/** 20px radio. Checked fills with gold-ink and shows a white centre dot; 44px invisible target. */
function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        'peer relative grid aspect-square size-5 shrink-0 place-content-center rounded-full border border-muted bg-surface',
        'transition-[background-color,border-color] duration-150 ease-out',
        'after:absolute after:-inset-3',
        'hover:border-gold-ink active:bg-gold-soft',
        'data-[state=checked]:border-gold-ink data-[state=checked]:bg-gold-ink',
        'aria-invalid:border-danger aria-invalid:bg-danger-soft',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="size-2 rounded-full bg-surface"
      />
    </RadioGroupPrimitive.Item>
  )
}

export { RadioGroup, RadioGroupItem }
