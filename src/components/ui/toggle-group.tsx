import type { VariantProps } from 'class-variance-authority'
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui'
import * as React from 'react'
import { stableLabel } from '@/components/ui/stable-label'
import { toggleVariants } from '@/components/ui/toggle'
import { cn } from '@/lib/utils'

type ToggleGroupContextValue = VariantProps<typeof toggleVariants> & {
  /** gap between items in 4px steps; 0 joins the items into one segmented pill */
  spacing: number
}

const ToggleGroupContext = React.createContext<ToggleGroupContextValue>({
  size: 'sm',
  spacing: 2,
})

/**
 * Group of chip toggles. Default: separate chips 8px apart (spacing 2). spacing={0} joins them
 * into one segmented pill (Manual | Automatic); the selected segment sits above its neighbours
 * so its gold border is drawn whole.
 */
function ToggleGroup({
  className,
  size,
  spacing = 2,
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> &
  VariantProps<typeof toggleVariants> & {
    spacing?: number
  }) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-size={size}
      data-spacing={spacing}
      style={{ '--gap': spacing } as React.CSSProperties}
      className={cn(
        'group/toggle-group flex w-fit flex-wrap items-center gap-[--spacing(var(--gap))]',
        'data-[spacing=0]:flex-nowrap',
        className,
      )}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ size, spacing }}>{children}</ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  )
}

function ToggleGroupItem({
  className,
  children,
  size,
  asChild,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item> & VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext)
  const resolvedSize = context.size ?? size

  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      data-size={resolvedSize}
      data-spacing={context.spacing}
      asChild={asChild}
      className={cn(
        toggleVariants({ size: resolvedSize }),
        'focus-visible:z-20 data-[state=on]:z-10 data-[spacing=0]:hover:z-10',
        'data-[spacing=0]:rounded-none data-[spacing=0]:shadow-none data-[spacing=0]:not-first:-ml-px data-[spacing=0]:first:rounded-l-btn data-[spacing=0]:last:rounded-r-btn',
        className,
      )}
      {...props}
    >
      {asChild ? children : stableLabel(children)}
    </ToggleGroupPrimitive.Item>
  )
}

export { ToggleGroup, ToggleGroupItem }
