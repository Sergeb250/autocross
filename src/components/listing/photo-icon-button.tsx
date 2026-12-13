import { Slot } from 'radix-ui'
import type * as React from 'react'
import { cn } from '@/lib/utils'

type PhotoIconButtonProps = React.ComponentProps<'button'> & {
  /** accessible name (icon only) */
  label: string
  active?: boolean
  asChild?: boolean
}

/**
 * The white 36px square with radius 12 and the card shadow that sits on photos (heart, ⋯; ref 05).
 * Its invisible hit area reaches 44px. Active: gold-ink icon on gold-soft.
 */
function PhotoIconButton({
  label,
  active = false,
  asChild = false,
  className,
  type,
  children,
  ...props
}: PhotoIconButtonProps) {
  const Comp = asChild ? Slot.Root : 'button'
  return (
    <Comp
      data-slot="photo-icon-button"
      data-active={active || undefined}
      aria-label={label}
      type={asChild ? undefined : (type ?? 'button')}
      className={cn(
        'relative z-10 inline-flex size-9 shrink-0 items-center justify-center rounded-btn border border-transparent bg-surface text-ink shadow-card',
        'transition-[color,background-color,border-color,transform] duration-200 ease-out after:absolute after:-inset-1',
        'hover:text-gold-ink active:scale-95 active:bg-gold-soft',
        'data-active:border-gold data-active:bg-gold-soft data-active:text-gold-ink',
        'data-[state=open]:border-gold data-[state=open]:bg-gold-soft data-[state=open]:text-gold-ink',
        'disabled:cursor-not-allowed disabled:text-muted disabled:shadow-none',
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
        className,
      )}
      {...props}
    >
      {children}
    </Comp>
  )
}

export { PhotoIconButton, type PhotoIconButtonProps }
