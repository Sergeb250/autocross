import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Badge, following Untitled UI badges: sentence case, medium weight, a 1px inset ring.
 *
 * Colours: gray (neutral), brand (champagne gold), success, warning, error, dark (black fill).
 * `modern` is the white badge with a gray ring and the xs shadow. The old names still work:
 * neutral → gray, gold → brand, outline → modern, danger → error.
 *
 * Shapes: pill (fully rounded, default) or badge (6px corners). Sizes: sm 22px, md 24px, lg 28px.
 * `dot` puts a 6px dot in the palette's 500 shade before the label ("● Published").
 */
const badgeVariants = cva(
  [
    'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap ring-1 ring-inset',
    'font-medium transition-colors duration-100 ease-linear',
    '[&>svg]:pointer-events-none [&>svg]:size-3 [&>svg]:shrink-0 [&>svg]:stroke-[2.5]',
  ],
  {
    variants: {
      variant: {
        gray: 'bg-gray-50 text-gray-700 ring-gray-200 [--badge-dot:var(--gray-500)]',
        neutral: 'bg-gray-50 text-gray-700 ring-gray-200 [--badge-dot:var(--gray-500)]',
        brand: 'bg-gold-50 text-gold-700 ring-gold-200 [--badge-dot:var(--gold-500)]',
        gold: 'bg-gold-50 text-gold-700 ring-gold-200 [--badge-dot:var(--gold-500)]',
        success: 'bg-success-50 text-success-700 ring-success-200 [--badge-dot:var(--success-500)]',
        warning: 'bg-warning-50 text-warning-700 ring-warning-200 [--badge-dot:var(--warning-500)]',
        error: 'bg-danger-50 text-danger-700 ring-danger-200 [--badge-dot:var(--error-500)]',
        danger: 'bg-danger-50 text-danger-700 ring-danger-200 [--badge-dot:var(--error-500)]',
        dark: 'bg-gray-900 text-white ring-gray-900 [--badge-dot:var(--gold-400)]',
        modern: 'bg-surface text-ink-2 shadow-xs ring-line-strong [--badge-dot:var(--gray-500)]',
        outline: 'bg-surface text-ink-2 shadow-xs ring-line-strong [--badge-dot:var(--gray-500)]',
      },
      shape: {
        pill: 'rounded-full',
        badge: 'rounded-sm',
      },
      size: {
        sm: 'h-[22px] px-2 text-xs',
        md: 'h-6 px-2.5 text-sm',
        lg: 'h-7 px-3 text-sm',
      },
    },
    compoundVariants: [
      { variant: ['modern', 'outline'], class: 'rounded-sm' },
      { shape: 'badge', size: 'sm', class: 'px-1.5' },
      { shape: 'badge', size: 'md', class: 'px-2' },
      { shape: 'badge', size: 'lg', class: 'rounded-md px-2.5' },
    ],
    defaultVariants: {
      variant: 'gray',
      shape: 'pill',
      size: 'sm',
    },
  },
)

type BadgeProps = React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean
    /** a 6px dot in the palette's 500 shade before the label */
    dot?: boolean
  }

function Badge({
  className,
  variant = 'gray',
  shape = 'pill',
  size = 'sm',
  dot = false,
  asChild = false,
  children,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot.Root : 'span'

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant, shape, size }), dot && 'pl-1.5', className)}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          data-slot="badge-dot"
          className="size-1.5 shrink-0 rounded-full bg-(--badge-dot)"
        />
      ) : null}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Comp>
  )
}

export { Badge, badgeVariants, type BadgeProps }
