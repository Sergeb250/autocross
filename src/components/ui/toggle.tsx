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
    'relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-btn border whitespace-nowrap select-none',
    'border-line-strong bg-surface text-sm font-semibold text-ink-2 shadow-xs',
    'transition-[color,background-color,border-color] duration-100 ease-linear',
    'hover:bg-surface-2 hover:text-ink active:bg-surface-3',
    'data-[state=on]:border-solid data-[state=on]:bg-solid data-[state=on]:text-white data-[state=on]:hover:bg-solid-hover',
    'aria-invalid:border-danger-300',
    'disabled:cursor-not-allowed disabled:border-line disabled:bg-surface-2 disabled:text-muted disabled:shadow-none',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5 data-[state=on]:[&_svg]:text-white",
  ],
  {
    variants: {
      size: {
        sm: 'h-9 px-3 after:absolute after:inset-x-0 after:-inset-y-1',
        md: 'h-10 px-3.5 after:absolute after:inset-x-0 after:-inset-y-0.5',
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
