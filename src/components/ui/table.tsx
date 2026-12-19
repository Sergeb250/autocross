import type * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Table (Untitled UI table): a white card (12px corners, gray-200 border, xs shadow) that scrolls
 * sideways on small screens, a gray-50 header with 12px semibold gray-500 labels, 14px gray-600
 * cells with 16px/24px padding, gray-200 row dividers and a gray-50 row hover.
 *
 * `bare` drops the card frame when the table sits inside a TableCard (components/data/table-card).
 * Pass `numeric` to TableHead and TableCell for right-aligned tabular figures.
 */
function Table({
  className,
  containerClassName,
  bare = false,
  ...props
}: React.ComponentProps<'table'> & { containerClassName?: string; bare?: boolean }) {
  return (
    <div
      data-slot="table-container"
      className={cn(
        'relative w-full overflow-x-auto',
        !bare && 'rounded-card border border-line bg-surface shadow-xs',
        containerClassName,
      )}
    >
      <table
        data-slot="table"
        className={cn('w-full caption-bottom border-collapse text-sm text-ink-3', className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        'bg-surface-2 [&_tr]:border-b [&_tr]:border-line [&_tr]:hover:bg-transparent',
        className,
      )}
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
        'border-t border-line bg-surface-2 font-medium text-ink-2 [&>tr]:last:border-b-0',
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
        'border-b border-line transition-colors duration-100 ease-linear hover:bg-surface-2',
        'has-aria-expanded:bg-surface-2 data-[state=selected]:bg-surface-2',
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
        'h-11 px-4 text-left align-middle text-xs font-semibold whitespace-nowrap text-muted md:px-6',
        'data-numeric:text-right [&:has([role=checkbox])]:w-12 [&:has([role=checkbox])]:pr-0',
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
        'h-16 px-4 py-3 align-middle whitespace-nowrap md:px-6 md:py-4',
        'data-numeric:text-right data-numeric:tabular-nums [&:has([role=checkbox])]:pr-0',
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
      className={cn('border-t border-line px-6 py-3 text-left text-sm text-ink-3', className)}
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
