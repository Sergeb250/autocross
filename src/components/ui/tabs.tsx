import { cva, type VariantProps } from 'class-variance-authority'
import { Tabs as TabsPrimitive } from 'radix-ui'
import * as React from 'react'
import { stableLabel } from '@/components/ui/stable-label'
import { cn } from '@/lib/utils'

/**
 * Tabs in two looks:
 * - segmented (default): warm white track, the active segment is a gold-soft pill with a gold
 *   border and a bold gold-ink label (Exterior / Interior switch, view switches; D-001)
 * - underline: page tabs, the active tab has a gold-ink label and a 2px gold underline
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
  'group/tabs-list inline-flex w-fit items-center text-ink-2 group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col group-data-[orientation=vertical]/tabs:items-stretch',
  {
    variants: {
      variant: {
        segmented:
          'h-11 gap-0.5 rounded-full bg-surface-2 p-1 group-data-[orientation=vertical]/tabs:rounded-tile',
        underline:
          'h-12 gap-6 border-b border-line group-data-[orientation=vertical]/tabs:gap-1 group-data-[orientation=vertical]/tabs:border-b-0 group-data-[orientation=vertical]/tabs:border-l',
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
    'relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap text-body font-semibold text-ink-2',
    'transition-[color,background-color,border-color,box-shadow] duration-200 ease-out',
    'hover:text-ink data-[state=active]:font-bold data-[state=active]:text-gold-ink',
    'disabled:cursor-not-allowed disabled:opacity-50',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
  ],
  {
    variants: {
      variant: {
        segmented: [
          'h-9 flex-1 rounded-full border border-transparent px-4',
          'after:absolute after:inset-x-0 after:-inset-y-1',
          'hover:bg-surface/70 active:bg-surface',
          'data-[state=active]:border-gold data-[state=active]:bg-gold-soft data-[state=active]:active:bg-gold-press',
        ],
        underline: [
          'h-12 rounded-xs px-0.5 active:text-gold-ink',
          'before:absolute before:inset-x-0 before:-bottom-px before:h-0.5 before:rounded-full before:bg-gold before:opacity-0 before:transition-opacity before:duration-200',
          'data-[state=active]:before:opacity-100',
          'group-data-[orientation=vertical]/tabs:h-11 group-data-[orientation=vertical]/tabs:justify-start group-data-[orientation=vertical]/tabs:px-4',
          'group-data-[orientation=vertical]/tabs:before:inset-x-auto group-data-[orientation=vertical]/tabs:before:inset-y-0 group-data-[orientation=vertical]/tabs:before:-left-px group-data-[orientation=vertical]/tabs:before:h-auto group-data-[orientation=vertical]/tabs:before:w-0.5',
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
