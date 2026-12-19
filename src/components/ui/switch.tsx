import { Switch as SwitchPrimitive } from 'radix-ui'
import type * as React from 'react'
import { cn } from '@/lib/utils'

/** Untitled UI switch with an extended touch target and a 100ms state transition. */
function Switch({
  className,
  slim = false,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & { slim?: boolean }) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'peer group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-full',
        'transition-[background-color] duration-100 ease-linear',
        'after:absolute',
        slim
          ? 'h-4 w-8 after:-inset-x-1.5 after:-inset-y-3.5 data-[state=unchecked]:bg-surface-3 data-[state=unchecked]:ring-1 data-[state=unchecked]:ring-line data-[state=unchecked]:ring-inset'
          : 'h-6 w-11 p-0.5 after:inset-x-0 after:-inset-y-2.5 data-[state=unchecked]:bg-gray-200',
        'data-[state=checked]:bg-solid',
        'enabled:hover:data-[state=checked]:bg-solid-hover enabled:hover:data-[state=unchecked]:bg-gray-300',
        'aria-invalid:data-[state=unchecked]:bg-danger-100',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          'pointer-events-none block rounded-full bg-white',
          'transition-transform duration-100 ease-out',
          'data-[state=unchecked]:translate-x-0',
          slim
            ? 'size-4 border border-line-strong shadow-xs data-[state=checked]:translate-x-4 data-[state=checked]:border-ink'
            : 'size-5 shadow-sm data-[state=checked]:translate-x-5',
          'group-active/switch:scale-95',
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
