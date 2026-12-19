import type * as React from 'react'
import { fieldClassName } from '@/components/ui/input'
import { cn } from '@/lib/utils'

/** Multi-line field (Untitled textarea): same look as Input, grows with its content from 112px. */
function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(fieldClassName, 'field-sizing-content min-h-28 resize-none px-3.5 py-3', className)}
      {...props}
    />
  )
}

export { Textarea }
