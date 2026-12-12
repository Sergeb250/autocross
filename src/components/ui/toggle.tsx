import { cva, type VariantProps } from 'class-variance-authority'
import { Toggle as TogglePrimitive } from 'radix-ui'
import type * as React from 'react'
import { stableLabel } from '@/components/ui/stable-label'
import { cn } from '@/lib/utils'

/**
 * Chip-like toggle (also used by ToggleGroup). Off: white with a hairline border and an ink-2
 * label. On: gold-soft fill, gold border, bold gold-ink label. sm is 40px (with a 44px hit
 * area), md is 44px, icon is a 40px circle.
 */
const toggleVariants = cva(
  [
    'relative inline-flex shrink-0 items-center justify-center gap-2 rounded-full border whitespace-nowrap select-none',
    'border-line bg-surface text-body font-semibold text-ink-2',
    'transition-[color,background-color,border-color] duration-200 ease-out',
    'hover:border-gold hover:text-ink active:bg-gold-soft',
    'data-[state=on]:border-gold data-[state=on]:bg-gold-soft data-[state=on]:font-bold data-[state=on]:text-gold-ink data-[state=on]:active:bg-gold-press',
    'aria-invalid:border-danger',
    'disabled:cursor-not-allowed disabled:border-line disabled:bg-surface-2 disabled:text-muted disabled:opacity-70',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
  ],
  {
    variants: {
      size: {
        sm: 'h-10 px-4 after:absolute after:inset-x-0 after:-inset-y-0.5',
        md: 'h-11 px-5',
        icon: 'size-10 after:absolute after:-inset-0.5',
      },
    },
    defaultVariants: {
      size: 'sm',
    },
  },
)

function Toggle({
  className,
  size,
  children,
  asChild,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      asChild={asChild}
      className={cn(toggleVariants({ size }), className)}
      {...props}
    >
      {asChild ? children : stableLabel(children)}
    </TogglePrimitive.Root>
  )
}

export { Toggle, toggleVariants }
