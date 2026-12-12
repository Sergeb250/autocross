import type * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Table: white card (radius 22, hairline border) that scrolls sideways on small screens,
 * warm white header in the badge style, 56px rows split by hairlines with a warm hover.
 * Pass `numeric` to TableHead and TableCell for right-aligned tabular figures.
 */
function Table({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<'table'> & { containerClassName?: string }) {
  return (
    <div
      data-slot="table-container"
      className={cn(
        'relative w-full overflow-x-auto rounded-card border border-line bg-surface',
        containerClassName,
      )}
    >
      <table
        data-slot="table"
        className={cn('w-full caption-bottom border-collapse text-body text-ink', className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
  return (
    <thead
      data-slot="table-header"
      className={cn('bg-surface-2 [&_tr]:border-b [&_tr]:border-line [&_tr]:hover:bg-transparent', className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
  return (
    <tbody
      data-slot="table-body"
      className={cn('[&_tr:last-child]:border-0', className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        'border-t border-line bg-surface-2 font-semibold [&>tr]:last:border-b-0',
        className,
      )}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<'tr'>) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        'border-b border-line transition-colors duration-150 ease-out hover:bg-surface-2',
        'has-aria-expanded:bg-surface-2 data-[state=selected]:bg-gold-soft',
        className,
      )}
      {...props}
    />
  )
}

function TableHead({
  className,
  numeric = false,
  ...props
}: React.ComponentProps<'th'> & { numeric?: boolean }) {
  return (
    <th
      data-slot="table-head"
      data-numeric={numeric || undefined}
      className={cn(
        'h-11 px-4 text-left align-middle text-badge tracking-badge whitespace-nowrap text-muted uppercase first:pl-5 last:pr-5',
        'data-numeric:text-right [&:has([role=checkbox])]:w-12',
        className,
      )}
      {...props}
    />
  )
}

function TableCell({
  className,
  numeric = false,
  ...props
}: React.ComponentProps<'td'> & { numeric?: boolean }) {
  return (
    <td
      data-slot="table-cell"
      data-numeric={numeric || undefined}
      className={cn(
        'h-14 px-4 align-middle whitespace-nowrap first:pl-5 last:pr-5',
        'data-numeric:text-right data-numeric:font-semibold data-numeric:tabular-nums',
        className,
      )}
      {...props}
    />
  )
}

/** Shorthand for a right-aligned numeric cell (prices, counts, mileage). */
function TableNumericCell(props: React.ComponentProps<'td'>) {
  return <TableCell numeric {...props} />
}

function TableCaption({ className, ...props }: React.ComponentProps<'caption'>) {
  return (
    <caption
      data-slot="table-caption"
      className={cn('border-t border-line px-5 py-3 text-left text-small text-muted', className)}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableNumericCell,
  TableCaption,
}
