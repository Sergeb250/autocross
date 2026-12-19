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
        'peer relative grid aspect-square size-5 shrink-0 cursor-pointer place-content-center rounded-full border border-line-strong bg-surface',
        'transition-[background-color,border-color] duration-100 ease-linear',
        'after:absolute after:-inset-3',
        'hover:border-gray-400',
        'data-[state=checked]:border-solid data-[state=checked]:bg-solid',
        'aria-invalid:border-danger-300',
        'disabled:cursor-not-allowed disabled:border-line disabled:bg-surface-3',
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
