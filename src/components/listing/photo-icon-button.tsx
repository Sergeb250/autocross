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
 * The 36px white square that sits on photos (heart, ⋯; ref 05), in the Untitled UI secondary
 * button look: white, 8px corners, a hairline ring and the xs shadow. Its invisible hit area
 * reaches 44px. Active (a saved heart): gold-600 icon on gold-50 with a gold ring.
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
        'relative z-10 inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md bg-surface text-ink-2 shadow-xs ring-1 ring-black/8 ring-inset',
        'transition-[color,background-color,box-shadow,transform] duration-100 ease-linear after:absolute after:-inset-1',
        'hover:bg-surface-2 hover:text-ink active:scale-95',
        'data-active:bg-gold-50 data-active:text-gold-600 data-active:ring-gold-300',
        'data-[state=open]:bg-surface-2 data-[state=open]:text-ink',
        'disabled:cursor-not-allowed disabled:text-gray-400 disabled:shadow-none',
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
