import { XIcon } from 'lucide-react'
import { Slot } from 'radix-ui'
import type * as React from 'react'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type ChipProps = Omit<React.ComponentProps<'button'>, 'children'> & {
  children: React.ReactNode
  /** selected look (black fill, white label, like the toggles); sets aria-pressed */
  active?: boolean
  /** makes it a removable tag with an X; the click removes the filter */
  onRemove?: () => void
  /** small count after the label ("Toyota 24") */
  count?: number
  /** 40px (default) or 32px for dense rows (hit area still 44px) */
  size?: 'md' | 'sm'
  /** render a router Link with the chip look */
  asChild?: boolean
}

/**
 * Chip: an Untitled UI tag button with 8px corners. Inactive: white, gray-300 ring, xs shadow,
 * gray-700 label. Active: black fill and a white label (the same selected state as the toggles).
 * Removable chips are white tags with an X and are announced as "Remove filter …".
 */
function Chip({
  children,
  active,
  onRemove,
  count,
  size = 'md',
  asChild = false,
  className,
  onClick,
  type,
  ...props
}: ChipProps) {
  const t = useT()
  const Comp = asChild ? Slot.Root : 'button'
  const removable = Boolean(onRemove)
  const label = typeof children === 'string' ? children : undefined

  return (
    <Comp
      data-slot="chip"
      data-active={active || undefined}
      aria-pressed={!removable && !asChild && active !== undefined ? active : undefined}
      aria-label={removable && label ? t('a11y.removeFilter', { label }) : undefined}
      type={asChild ? undefined : (type ?? 'button')}
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)
        if (!event.defaultPrevented) onRemove?.()
      }}
      className={cn(
        'group/chip relative inline-flex max-w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md whitespace-nowrap select-none',
        'bg-surface font-semibold text-ink-2 shadow-xs ring-1 ring-line-strong ring-inset',
        'transition-[color,background-color,box-shadow] duration-100 ease-linear',
        'hover:bg-surface-2 hover:text-ink active:bg-surface-3',
        'data-active:bg-solid data-active:text-white data-active:shadow-xs-skeuomorphic data-active:ring-solid data-active:hover:bg-solid-hover',
        'disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted disabled:shadow-none disabled:ring-line',
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        size === 'md'
          ? 'h-10 px-3.5 text-sm after:absolute after:inset-x-0 after:-inset-y-0.5'
          : 'h-8 px-2.5 text-sm after:absolute after:inset-x-0 after:-inset-y-1.5',
        removable && (size === 'md' ? 'pr-2.5' : 'pr-1.5'),
        className,
      )}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          <span className="min-w-0 truncate">{children}</span>
          {count !== undefined ? (
            <span className="font-medium text-ink-3 tabular-nums group-data-active/chip:text-white/70">
              {count}
            </span>
          ) : null}
          {removable ? (
            <XIcon
              aria-hidden="true"
              strokeWidth={2}
              className="size-3.5! text-gray-400 group-hover/chip:text-gray-500"
            />
          ) : null}
        </>
      )}
    </Comp>
  )
}

export { Chip, type ChipProps }
