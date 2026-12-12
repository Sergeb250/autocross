import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Badge: 24px pill, 11/14 bold uppercase with +0.08em tracking.
 * neutral (warm white + ink-2), gold (gold-soft + gold-ink), outline (white + hairline + ink-2),
 * success / warning / danger (soft fill + strong text, for status meaning only).
 */
const badgeVariants = cva(
  [
    'inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border px-2.5 whitespace-nowrap',
    'text-badge tracking-badge uppercase',
    'transition-[color,background-color,border-color] duration-200 ease-out',
    '[&>svg]:pointer-events-none [&>svg]:size-3',
  ],
  {
    variants: {
      variant: {
        neutral: 'border-transparent bg-surface-2 text-ink-2 [a&]:hover:bg-gold-soft',
        gold: 'border-transparent bg-gold-soft text-gold-ink [a&]:hover:bg-gold-press',
        outline: 'border-line bg-surface text-ink-2 [a&]:hover:border-gold',
        success: 'border-transparent bg-success-soft text-success',
        warning: 'border-transparent bg-warning-soft text-warning',
        danger: 'border-transparent bg-danger-soft text-danger',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
)

function Badge({
  className,
  variant = 'neutral',
  dot = false,
  asChild = false,
  children,
  ...props
}: React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean
    /** a 6px dot in the badge colour before the label ("● In stock") */
    dot?: boolean
  }) {
  const Comp = asChild ? Slot.Root : 'span'

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    >
      {dot ? (
        <span aria-hidden="true" data-slot="badge-dot" className="size-1.5 rounded-full bg-current" />
      ) : null}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Comp>
  )
}

export { Badge, badgeVariants }
