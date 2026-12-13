import { XIcon } from 'lucide-react'
import { Slot } from 'radix-ui'
import type * as React from 'react'
import { stableLabel } from '@/components/ui/stable-label'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type ChipProps = Omit<React.ComponentProps<'button'>, 'children'> & {
  children: React.ReactNode
  /** selected look (gold-soft fill, gold border, bold gold-ink label); sets aria-pressed */
  active?: boolean
  /** makes it a removable chip with an X; the click removes the filter */
  onRemove?: () => void
  /** small count after the label ("Toyota 24") */
  count?: number
  /** 40px (default) or 32px for dense rows (hit area still 44px) */
  size?: 'md' | 'sm'
  /** render a router Link with the chip look */
  asChild?: boolean
}

/**
 * Chip: a 40px pill (BRIEF §3, D-001). Inactive: white, hairline border, ink-2 label. Active:
 * gold-soft fill, gold border, bold gold-ink label. Removable chips show an X and are announced as
 * "Remove filter …". Hover gold border, pressed gold-soft, focus-visible gold ring.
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
        'relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border whitespace-nowrap select-none',
        'border-line bg-surface font-semibold text-ink-2',
        'transition-[color,background-color,border-color] duration-200 ease-out',
        'hover:border-gold hover:text-ink active:bg-gold-soft',
        'data-active:border-gold data-active:bg-gold-soft data-active:font-bold data-active:text-gold-ink data-active:active:bg-gold-press',
        'disabled:cursor-not-allowed disabled:border-line disabled:bg-surface-2 disabled:text-muted',
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        size === 'md'
          ? 'h-10 px-4 text-body after:absolute after:inset-x-0 after:-inset-y-0.5'
          : 'h-8 px-3 text-small after:absolute after:inset-x-0 after:-inset-y-1.5',
        removable && (size === 'md' ? 'pr-3' : 'pr-2'),
        className,
      )}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {stableLabel(children)}
          {count !== undefined ? (
            <span className="font-medium text-muted tabular-nums">{count}</span>
          ) : null}
          {removable ? (
            <XIcon aria-hidden="true" strokeWidth={1.75} className="text-muted" />
          ) : null}
        </>
      )}
    </Comp>
  )
}

export { Chip, type ChipProps }
