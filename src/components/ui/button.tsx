import { cva, type VariantProps } from 'class-variance-authority'
import { ChevronRightIcon, LoaderCircleIcon } from 'lucide-react'
import { Slot } from 'radix-ui'
import type * as React from 'react'
import { cn } from '@/lib/utils'

/** Disabled look shared by the filled variants; a loading button keeps its colours. */
const FILLED_DISABLED = [
  'disabled:not-data-loading:border-line disabled:not-data-loading:bg-surface-2 disabled:not-data-loading:text-muted disabled:not-data-loading:shadow-none',
  'aria-disabled:border-line aria-disabled:bg-surface-2 aria-disabled:text-muted aria-disabled:shadow-none',
]

/** Disabled look for the unfilled variants (ghost, text). */
const BARE_DISABLED = [
  'disabled:not-data-loading:bg-transparent disabled:not-data-loading:text-muted',
  'aria-disabled:bg-transparent aria-disabled:text-muted',
]

/**
 * AUTOCROSS buttons, white and gold only (docs/DECISIONS.md D-001).
 *
 * Variants: primary (white pill, gold-ink label, gold border, card shadow; the default),
 * secondary (white pill, hairline border, ink label), ghost and text (gold-ink label, gold-soft
 * pill on hover; text is the compact one), destructive (white pill, danger label).
 * Sizes: lg 52px (mobile primary CTA), md 44px (desktop default), sm 40px, icon 44px circle,
 * icon-sm 40px circle. Sizes under 44px get an invisible hit area that reaches 44px.
 */
const buttonVariants = cva(
  [
    'group/button relative inline-flex shrink-0 items-center justify-center gap-2 rounded-full border whitespace-nowrap select-none',
    'text-body font-semibold',
    'transition-[color,background-color,border-color,box-shadow] duration-200 ease-out',
    'disabled:cursor-not-allowed aria-disabled:pointer-events-none data-loading:pointer-events-none',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
  ],
  {
    variants: {
      variant: {
        primary: [
          'border-gold bg-surface text-gold-ink shadow-card',
          'hover:bg-gold-soft active:bg-gold-press',
          ...FILLED_DISABLED,
        ],
        secondary: [
          'border-line bg-surface text-ink',
          'hover:border-gold active:border-gold active:bg-gold-soft',
          ...FILLED_DISABLED,
        ],
        ghost: [
          'border-transparent bg-transparent text-gold-ink',
          'hover:bg-gold-soft active:bg-gold-press',
          ...BARE_DISABLED,
        ],
        text: [
          'border-transparent bg-transparent text-gold-ink',
          'hover:bg-gold-soft active:bg-gold-press',
          ...BARE_DISABLED,
        ],
        destructive: [
          'border-line bg-surface text-danger',
          'hover:border-danger active:border-danger active:bg-danger-soft',
          ...FILLED_DISABLED,
        ],
      },
      size: {
        lg: 'h-13 px-6',
        md: 'h-11 px-5',
        sm: 'h-10 px-4 after:absolute after:inset-x-0 after:-inset-y-0.5',
        icon: 'size-11',
        'icon-sm': 'size-10 after:absolute after:-inset-0.5',
      },
    },
    compoundVariants: [{ variant: 'text', size: ['lg', 'md', 'sm'], class: 'px-3' }],
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

type ButtonProps = React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    /** Render the single child element (a link, a router Link) with the button styles. */
    asChild?: boolean
    /** Shows a spinner, sets aria-busy and blocks clicks while keeping the variant colours. */
    loading?: boolean
    /** Adds a chevron after the label, for "go on" actions ("Show contacts ›"). */
    trailingChevron?: boolean
  }

function Button({
  className,
  variant = 'primary',
  size = 'md',
  asChild = false,
  loading = false,
  trailingChevron = false,
  disabled,
  tabIndex,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button'
  const iconOnly = size === 'icon' || size === 'icon-sm'
  const inactive = Boolean(disabled) || loading

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-loading={loading ? '' : undefined}
      aria-busy={loading || undefined}
      // a slotted link cannot be disabled natively: mark it, drop it from the tab order and
      // block pointer events instead
      disabled={asChild ? undefined : inactive}
      aria-disabled={asChild && inactive ? true : undefined}
      tabIndex={asChild && inactive ? -1 : tabIndex}
      className={cn(
        buttonVariants({ variant, size }),
        loading && iconOnly && '[&>svg:not([data-slot=button-spinner])]:hidden',
        className,
      )}
      {...props}
    >
      {loading ? (
        <LoaderCircleIcon
          data-slot="button-spinner"
          aria-hidden="true"
          strokeWidth={1.75}
          className="animate-spin"
        />
      ) : null}
      <Slot.Slottable>{children}</Slot.Slottable>
      {trailingChevron ? (
        <ChevronRightIcon
          data-slot="button-chevron"
          aria-hidden="true"
          strokeWidth={1.75}
          className="-mr-1 transition-transform duration-200 ease-out group-hover/button:translate-x-0.5"
        />
      ) : null}
    </Comp>
  )
}

export { Button, buttonVariants, type ButtonProps }
