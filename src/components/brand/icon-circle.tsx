import { Slot } from 'radix-ui'
import type * as React from 'react'
import { cn } from '@/lib/utils'

type IconCircleProps = React.ComponentProps<'button'> & {
  /** Accessible name. Icon-only control, so this is required. */
  label: string
  /** Gold unread dot in the top-right corner (bell with unread notifications). */
  dot?: boolean
  /** Small count pill in the top-right corner (favorites). Hidden when 0 or undefined. */
  count?: number
  /** Selected look: gold-soft fill, gold border, gold-ink icon (a saved heart, an open menu). */
  active?: boolean
  /** 40px instead of 44px, for dense rows; the hit area still reaches 44px. */
  compact?: boolean
  /** Render the single child (a router Link) with the circle styles. */
  asChild?: boolean
}

/**
 * IconCircle: a 44px white circle with the card shadow for back, share, heart, search and bell.
 * Icons inherit the colour (ink, gold-ink on hover and when active) and are 20px.
 */
function IconCircle({
  label,
  dot = false,
  count,
  active = false,
  compact = false,
  asChild = false,
  className,
  children,
  type,
  ...props
}: IconCircleProps) {
  const Comp = asChild ? Slot.Root : 'button'
  const showCount = typeof count === 'number' && count > 0

  return (
    <Comp
      data-slot="icon-circle"
      data-active={active || undefined}
      aria-label={label}
      type={asChild ? undefined : (type ?? 'button')}
      className={cn(
        'relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-surface text-ink-2 shadow-xs ring-1 ring-line-strong ring-inset',
        'transition-[color,background-color,box-shadow] duration-100 ease-linear',
        'hover:bg-surface-2 hover:text-ink active:bg-surface-3',
        'data-active:bg-gold-50 data-active:text-gold-700 data-active:ring-gold-300',
        'data-[state=open]:bg-surface-2 data-[state=open]:text-ink',
        'disabled:cursor-not-allowed disabled:text-muted disabled:shadow-none aria-disabled:pointer-events-none aria-disabled:text-muted',
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
        compact ? 'size-10 after:absolute after:-inset-0.5' : 'size-11',
        className,
      )}
      {...props}
    >
      <Slot.Slottable>{children}</Slot.Slottable>
      {dot && !showCount ? (
        <span
          aria-hidden="true"
          data-slot="icon-circle-dot"
          className="absolute top-2 right-2 size-2 rounded-full bg-gold-500 ring-2 ring-surface"
        />
      ) : null}
      {showCount ? (
        <span
          aria-hidden="true"
          data-slot="icon-circle-count"
          className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-solid px-1 text-xs font-semibold text-white tabular-nums ring-2 ring-surface"
        >
          {count > 99 ? '99+' : count}
        </span>
      ) : null}
    </Comp>
  )
}

export { IconCircle, type IconCircleProps }
