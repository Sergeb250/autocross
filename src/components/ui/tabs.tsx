import { cva, type VariantProps } from 'class-variance-authority'
import { Tabs as TabsPrimitive } from 'radix-ui'
import * as React from 'react'
import { stableLabel } from '@/components/ui/stable-label'
import { cn } from '@/lib/utils'

/**
 * Tabs, following Untitled UI horizontal tabs:
 * - segmented (Untitled "button border"): gray-50 track with a 1px ring, the active segment is
 *   white with the sm shadow and a gray-700 label (Exterior / Interior, view switches)
 * - underline: page tabs on a gray-200 rule; the active tab has a black label and a 2px gold line
 * - pills (Untitled "button gray"): frameless, the active tab sits on a gray-50 fill
 */
function Tabs({
  className,
  orientation = 'horizontal',
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn('group/tabs flex gap-4 data-[orientation=horizontal]:flex-col', className)}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  'group/tabs-list inline-flex w-fit items-center text-ink-3 group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col group-data-[orientation=vertical]/tabs:items-stretch',
  {
    variants: {
      variant: {
        segmented:
          'gap-1 rounded-lg bg-surface-2 p-1 ring-1 ring-line ring-inset group-data-[orientation=vertical]/tabs:rounded-card',
        underline:
          'gap-4 border-b border-line group-data-[orientation=vertical]/tabs:gap-0.5 group-data-[orientation=vertical]/tabs:border-b-0 group-data-[orientation=vertical]/tabs:border-l',
        pills: 'gap-1',
      },
    },
    defaultVariants: {
      variant: 'segmented',
    },
  },
)

type TabsVariant = NonNullable<VariantProps<typeof tabsListVariants>['variant']>

const TabsVariantContext = React.createContext<TabsVariant>('segmented')

function TabsList({
  className,
  variant = 'segmented',
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & VariantProps<typeof tabsListVariants>) {
  const resolved = variant ?? 'segmented'
  return (
    <TabsVariantContext.Provider value={resolved}>
      <TabsPrimitive.List
        data-slot="tabs-list"
        data-variant={resolved}
        className={cn(tabsListVariants({ variant: resolved }), className)}
        {...props}
      />
    </TabsVariantContext.Provider>
  )
}

const tabsTriggerVariants = cva(
  [
    'relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-sm font-semibold whitespace-nowrap text-ink-3',
    'transition-[color,background-color,box-shadow] duration-100 ease-linear',
    'hover:text-ink-2 data-[state=active]:text-ink-2',
    'disabled:cursor-not-allowed disabled:opacity-50',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
  ],
  {
    variants: {
      variant: {
        segmented: [
          'h-9 flex-1 rounded-md px-3 max-sm:gap-1 max-sm:px-2',
          'after:absolute after:inset-x-0 after:-inset-y-1',
          'hover:bg-surface/70',
          'data-[state=active]:bg-surface data-[state=active]:shadow-sm',
        ],
        underline: [
          'h-11 rounded-xs px-1 pb-0.5',
          'data-[state=active]:text-ink',
          'before:absolute before:inset-x-0 before:-bottom-px before:h-0.5 before:bg-gold-500 before:opacity-0 before:transition-opacity before:duration-150',
          'data-[state=active]:before:opacity-100',
          'group-data-[orientation=vertical]/tabs:h-10 group-data-[orientation=vertical]/tabs:justify-start group-data-[orientation=vertical]/tabs:px-3',
          'group-data-[orientation=vertical]/tabs:before:inset-x-auto group-data-[orientation=vertical]/tabs:before:inset-y-0 group-data-[orientation=vertical]/tabs:before:-left-px group-data-[orientation=vertical]/tabs:before:h-auto group-data-[orientation=vertical]/tabs:before:w-0.5',
        ],
        pills: [
          'h-9 rounded-md px-3',
          'hover:bg-surface-2',
          'data-[state=active]:bg-surface-2 data-[state=active]:text-ink-2',
        ],
      },
    },
    defaultVariants: {
      variant: 'segmented',
    },
  },
)

function TabsTrigger({
  className,
  children,
  asChild,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const variant = React.useContext(TabsVariantContext)
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      asChild={asChild}
      className={cn(tabsTriggerVariants({ variant }), className)}
      {...props}
    >
      {asChild ? children : stableLabel(children)}
    </TabsPrimitive.Trigger>
  )
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn('flex-1 rounded-xs', className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
