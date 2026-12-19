import { Command as CommandPrimitive } from 'cmdk'
import { CheckIcon, SearchIcon } from 'lucide-react'
import type * as React from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { fieldClassName } from '@/components/ui/input'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/**
 * Command (cmdk) for searchable comboboxes: a search field in the field look, 44px rows with a
 * gold-soft highlight, group headings in the badge style.
 */
function Command({ className, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        'flex size-full flex-col overflow-hidden rounded-card bg-surface text-ink',
        className,
      )}
      {...props}
    />
  )
}

function CommandDialog({
  title,
  description,
  children,
  className,
  showCloseButton = false,
  ...props
}: React.ComponentProps<typeof Dialog> & {
  /** Accessible title of the dialog (visually hidden). Defaults to "Search". */
  title?: string
  /** Accessible description (visually hidden). */
  description?: string
  className?: string
  showCloseButton?: boolean
}) {
  const t = useT()
  return (
    <Dialog {...props}>
      <DialogContent
        className={cn('gap-0 overflow-hidden p-0 md:max-w-xl', className)}
        showCloseButton={showCloseButton}
        {...(description ? {} : { 'aria-describedby': undefined })}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title ?? t('terms.search')}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        <Command className="rounded-sheet">{children}</Command>
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({
  className,
  wrapperClassName,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input> & { wrapperClassName?: string }) {
  return (
    <div data-slot="command-input-wrapper" className={cn('relative p-2', wrapperClassName)}>
      <SearchIcon
        strokeWidth={1.75}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-gray-400"
      />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(fieldClassName, 'h-11 pr-4 pl-10', className)}
        {...props}
      />
    </div>
  )
}

function CommandList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn('max-h-80 scroll-py-1 overflow-x-hidden overflow-y-auto p-1', className)}
      {...props}
    />
  )
}

function CommandEmpty({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn('px-4 py-8 text-center text-sm text-ink-3', className)}
      {...props}
    />
  )
}

function CommandGroup({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        'overflow-hidden px-1.5 py-1 text-ink',
        '[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1.5',
        '[&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-muted',
        className,
      )}
      {...props}
    />
  )
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn('-mx-1 my-1 h-px bg-line', className)}
      {...props}
    />
  )
}

/**
 * Rows are highlighted through aria-selected (focus stays in the search field). Pass `checked`
 * in a combobox: the chosen row gets a bold gold-ink label and a gold-ink check on the right.
 */
function CommandItem({
  className,
  checked,
  children,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item> & { checked?: boolean }) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      data-checked={checked || undefined}
      className={cn(
        'relative my-px flex min-h-10 cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-md font-medium text-ink select-none',
        'transition-colors duration-100 ease-linear',
        'data-[selected=true]:bg-surface-2 active:bg-surface-3',
        'data-checked:bg-surface-2',
        'data-[disabled=true]:pointer-events-none data-[disabled=true]:text-muted data-[disabled=true]:opacity-60',
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5 [&_svg:not([class*='text-'])]:text-gray-400",
        checked !== undefined && 'pr-10',
        className,
      )}
      {...props}
    >
      {children}
      {checked ? (
        <CheckIcon
          data-slot="command-item-check"
          strokeWidth={1.75}
          aria-hidden="true"
          className="absolute right-2.5 text-gold-600"
        />
      ) : null}
    </CommandPrimitive.Item>
  )
}

function CommandShortcut({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn('ml-auto text-sm text-muted', className)}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}
