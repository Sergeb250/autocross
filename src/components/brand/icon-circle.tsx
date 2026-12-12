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
        'relative inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-surface text-ink shadow-card',
        'transition-[color,background-color,border-color,box-shadow] duration-200 ease-out',
        'hover:text-gold-ink active:bg-gold-soft',
        'data-active:border-gold data-active:bg-gold-soft data-active:text-gold-ink data-active:active:bg-gold-press',
        'data-[state=open]:border-gold data-[state=open]:bg-gold-soft data-[state=open]:text-gold-ink',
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
          className="absolute top-2.5 right-2.5 size-2 rounded-full bg-gold ring-2 ring-surface"
        />
      ) : null}
      {showCount ? (
        <span
          aria-hidden="true"
          data-slot="icon-circle-count"
          className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full border border-gold bg-gold-soft px-1 text-badge font-bold text-gold-ink tabular-nums"
        >
          {count > 99 ? '99+' : count}
        </span>
      ) : null}
    </Comp>
  )
}

export { IconCircle, type IconCircleProps }
