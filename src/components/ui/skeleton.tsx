import type * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Loading placeholder: warm white block with a soft gold-soft sheen sweeping across (a blurred
 * solid band, keyframes in src/index.css). Reduced motion stops the sweep globally.
 */
function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        'relative isolate overflow-hidden rounded-tile bg-surface-2',
        'after:absolute after:-inset-y-6 after:left-0 after:w-2/3 after:bg-gold-soft after:blur-xl',
        'after:animate-[skeleton-sheen_1.6s_ease-in-out_infinite]',
        className,
      )}
      {...props}
    />
  )
}

export { Skeleton }
