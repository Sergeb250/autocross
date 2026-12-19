import { cva, type VariantProps } from 'class-variance-authority'
import { ChevronRightIcon, LoaderCircleIcon } from 'lucide-react'
import { Slot } from 'radix-ui'
import type * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Button, following the Untitled UI button hierarchy (docs/DESIGN-SYSTEM.md):
 *
 * - primary: black fill, white label, skeuomorphic inner shadow (Untitled "primary", AUTOCROSS black)
 * - secondary: white, 1px gray-300 ring, gray-700 label (Untitled "secondary")
 * - tertiary / ghost: no frame, gray-600 label, gray-50 hover (Untitled "tertiary")
 * - link / link-gray: text only, underline on hover (Untitled "link color" / "link gray")
 * - text: gold-600 label with a gold-50 hover, for inline "See all" style actions
 * - gold: champagne fill with a black label, for the rare promoted action
 * - destructive (white, red ring) / destructive-solid (red fill)
 *
 * Sizes follow Untitled UI: xs 32, sm 36, md 40, lg 44, xl 48. Buttons under 44px get an
 * invisible hit area so touch targets stay at least 44px tall. Disabled variants retain their fill at half opacity.
 */
const buttonVariants = cva(
  [
    'group/button relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-btn whitespace-nowrap select-none',
    'font-semibold',
    'transition-[color,background-color,box-shadow] duration-100 ease-linear',
    'disabled:cursor-not-allowed disabled:not-data-loading:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-loading:pointer-events-none',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  ],
  {
    variants: {
      variant: {
        primary: [
          'bg-solid text-white shadow-xs-skeuomorphic hover:bg-solid-hover data-loading:bg-solid-hover',
          '[&_svg]:text-white/70',
        ],
        secondary: [
          'bg-surface text-ink-2 shadow-xs ring-1 ring-line-strong ring-inset',
          'hover:bg-surface-2 hover:text-gray-800 data-loading:bg-surface-2',
          '[&_svg]:text-gray-400 hover:[&_svg]:text-gray-500',
        ],
        tertiary: [
          'bg-transparent text-ink-3 hover:bg-surface-2 hover:text-ink-2 data-loading:bg-surface-2',
          '[&_svg]:text-gray-400 hover:[&_svg]:text-gray-500',
        ],
        ghost: [
          'bg-transparent text-ink-3 hover:bg-surface-2 hover:text-ink-2 data-loading:bg-surface-2',
          '[&_svg]:text-gray-400 hover:[&_svg]:text-gray-500',
        ],
        text: [
          'bg-transparent text-gold-ink hover:bg-gold-50 hover:text-gold-700 active:bg-gold-100',
        ],
        link: [
          'h-auto! rounded-xs bg-transparent p-0! text-gold-ink underline decoration-transparent underline-offset-4 hover:text-gold-700 hover:decoration-current',
        ],
        'link-gray': [
          'h-auto! rounded-xs bg-transparent p-0! text-ink-3 underline decoration-transparent underline-offset-4 hover:text-ink-2 hover:decoration-current',
        ],
        gold: [
          'bg-gold text-gray-950 shadow-xs-skeuomorphic hover:bg-gold-300 data-loading:bg-gold-300',
        ],
        destructive: [
          'bg-surface text-danger-700 shadow-xs ring-1 ring-danger-300 ring-inset',
          'hover:bg-danger-50 hover:text-danger-800 data-loading:bg-danger-50',
        ],
        'destructive-solid': [
          'bg-danger-600 text-white shadow-xs-skeuomorphic hover:bg-danger-700 data-loading:bg-danger-700',
        ],
      },
      size: {
        xs: 'h-8 gap-1 px-2.5 text-sm [&_svg:not([class*=size-])]:size-4',
        sm: 'h-9 gap-1 px-3 text-sm after:absolute after:inset-x-0 after:-inset-y-1',
        md: 'h-10 gap-1 px-3.5 text-sm after:absolute after:inset-x-0 after:-inset-y-0.5',
        lg: 'h-11 gap-1.5 px-4 text-md',
        xl: 'h-12 gap-1.5 px-4.5 text-md',
        icon: 'size-10 after:absolute after:-inset-0.5',
        'icon-sm': 'size-9 after:absolute after:-inset-1',
        'icon-lg': 'size-11',
      },
    },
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
  const iconOnly = size === 'icon' || size === 'icon-sm' || size === 'icon-lg'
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
          strokeWidth={2}
          className="animate-spin"
        />
      ) : null}
      <Slot.Slottable>{children}</Slot.Slottable>
      {trailingChevron ? (
        <ChevronRightIcon
          data-slot="button-chevron"
          aria-hidden="true"
          strokeWidth={2}
          className="-mr-1 size-4.5! transition-transform duration-150 ease-out group-hover/button:translate-x-0.5"
        />
      ) : null}
    </Comp>
  )
}

export { Button, buttonVariants, type ButtonProps }
