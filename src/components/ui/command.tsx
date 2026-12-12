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
        'flex size-full flex-col overflow-hidden rounded-tile bg-surface text-ink',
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
        className="pointer-events-none absolute top-1/2 left-6 size-4.5 -translate-y-1/2 text-muted"
      />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(fieldClassName, 'h-12 pr-4 pl-11', className)}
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
      className={cn('px-4 py-8 text-center text-body text-muted', className)}
      {...props}
    />
  )
}

function CommandGroup({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        'overflow-hidden p-1 text-ink',
        '[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1.5',
        '[&_[cmdk-group-heading]]:text-badge [&_[cmdk-group-heading]]:tracking-badge [&_[cmdk-group-heading]]:text-muted [&_[cmdk-group-heading]]:uppercase',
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
        'relative flex min-h-11 cursor-pointer items-center gap-3 rounded-btn px-3 py-2.5 text-body text-ink select-none',
        'transition-colors duration-150 ease-out',
        'data-[selected=true]:bg-gold-soft active:bg-gold-press',
        'data-checked:font-bold data-checked:text-gold-ink',
        'data-[disabled=true]:pointer-events-none data-[disabled=true]:text-muted data-[disabled=true]:opacity-60',
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5 [&_svg:not([class*='text-'])]:text-muted",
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
          className="absolute right-3 text-gold-ink"
        />
      ) : null}
    </CommandPrimitive.Item>
  )
}

function CommandShortcut({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn('ml-auto text-small text-muted', className)}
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
