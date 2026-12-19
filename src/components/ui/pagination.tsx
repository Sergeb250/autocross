import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from 'lucide-react'
import { Slot } from 'radix-ui'
import type * as React from 'react'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/**
 * Pagination: 40px round page buttons (the current page uses the selected style: gold-soft,
 * gold border, bold gold-ink), previous / next pills with chevrons (labels hidden under 768px).
 * Labels come from the dictionaries or from props. PaginationLink takes `asChild` for router links;
 * set aria-disabled on Previous / Next at the first and last page.
 */
function Pagination({ className, ...props }: React.ComponentProps<'nav'>) {
  const t = useT()
  return (
    <nav
      aria-label={t('a11y.pagination')}
      data-slot="pagination"
      className={cn('mx-auto flex w-full justify-center', className)}
      {...props}
    />
  )
}

function PaginationContent({ className, ...props }: React.ComponentProps<'ul'>) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn('flex flex-row items-center gap-1', className)}
      {...props}
    />
  )
}

function PaginationItem({ ...props }: React.ComponentProps<'li'>) {
  return <li data-slot="pagination-item" {...props} />
}

const pageButtonClassName = cn(
  'relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-btn border text-sm font-medium whitespace-nowrap select-none',
  'transition-[color,background-color,border-color] duration-100 ease-linear',
  'after:absolute after:-inset-0.5',
  'aria-disabled:pointer-events-none aria-disabled:opacity-40',
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
)

type PaginationLinkProps = React.ComponentProps<'a'> & {
  isActive?: boolean
  /** render the child element (a router Link) instead of an anchor */
  asChild?: boolean
}

function PaginationLink({ className, isActive, asChild = false, ...props }: PaginationLinkProps) {
  const Comp = asChild ? Slot.Root : 'a'
  return (
    <Comp
      aria-current={isActive ? 'page' : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      className={cn(
        pageButtonClassName,
        'size-10 border-transparent tabular-nums text-ink-3 hover:bg-surface-2 hover:text-ink-2 active:bg-surface-3',
        'aria-[current=page]:bg-surface-3 aria-[current=page]:text-ink',
        className,
      )}
      {...props}
    />
  )
}

type PaginationStepProps = React.ComponentProps<'a'> & {
  asChild?: boolean
  /** visible label and accessible name; defaults to the dictionary word */
  label?: string
}

function PaginationStep({
  className,
  asChild = false,
  direction,
  label,
  children,
  ...props
}: PaginationStepProps & { direction: 'previous' | 'next' }) {
  const Comp = asChild ? Slot.Root : 'a'
  const Icon = direction === 'previous' ? ChevronLeftIcon : ChevronRightIcon
  const icon = <Icon strokeWidth={1.75} aria-hidden="true" />
  const text = <span className="hidden md:inline">{label}</span>
  return (
    <Comp
      aria-label={label}
      data-slot={`pagination-${direction}`}
      className={cn(
        pageButtonClassName,
        'h-9 min-w-9 gap-1.5 border-line-strong bg-surface font-semibold text-ink-2 shadow-xs-skeuomorphic hover:bg-surface-2 hover:text-ink [&_svg]:text-gray-400',
        direction === 'previous' ? 'md:pr-3.5 md:pl-3' : 'md:pr-3 md:pl-3.5',
        className,
      )}
      {...props}
    >
      {direction === 'previous' ? icon : null}
      <Slot.Slottable>{children ?? text}</Slot.Slottable>
      {direction === 'next' ? icon : null}
    </Comp>
  )
}

function PaginationPrevious({ label, ...props }: PaginationStepProps) {
  const t = useT()
  return <PaginationStep direction="previous" label={label ?? t('common.previous')} {...props} />
}

function PaginationNext({ label, ...props }: PaginationStepProps) {
  const t = useT()
  return <PaginationStep direction="next" label={label ?? t('common.next')} {...props} />
}

function PaginationEllipsis({
  className,
  label,
  ...props
}: React.ComponentProps<'span'> & { label?: string }) {
  const t = useT()
  return (
    <span
      data-slot="pagination-ellipsis"
      className={cn('flex size-10 items-center justify-center text-muted', className)}
      {...props}
    >
      <MoreHorizontalIcon strokeWidth={1.75} aria-hidden="true" className="size-4.5" />
      <span className="sr-only">{label ?? t('common.more')}</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
}
