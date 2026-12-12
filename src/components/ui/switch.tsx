import { Switch as SwitchPrimitive } from 'radix-ui'
import type * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Switch: 44×26 track. On is gold-ink; off is podium with a hairline border. White thumb with
 * the card shadow. The invisible after: area makes the target 44px tall.
 */
function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'peer group/switch relative inline-flex h-6.5 w-11 shrink-0 items-center rounded-full border',
        'transition-[background-color,border-color] duration-200 ease-out',
        'after:absolute after:inset-x-0 after:-inset-y-2.25',
        'data-[state=unchecked]:border-line data-[state=unchecked]:bg-podium',
        'data-[state=checked]:border-gold-ink data-[state=checked]:bg-gold-ink',
        'hover:data-[state=unchecked]:border-gold',
        'aria-invalid:data-[state=unchecked]:border-danger',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          'pointer-events-none block size-5 rounded-full bg-surface shadow-card',
          'transition-transform duration-200 ease-out',
          'data-[state=unchecked]:translate-x-0.5 data-[state=checked]:translate-x-5',
          'group-active/switch:scale-95',
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
