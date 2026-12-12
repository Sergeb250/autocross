import { ChevronRightIcon, MoreHorizontalIcon } from 'lucide-react'
import { Slot } from 'radix-ui'
import type * as React from 'react'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/**
 * Breadcrumb: 13/18 links in muted (gold-ink on hover), the current page in ink, 16px chevron
 * separators. Labels come from the dictionaries or from props. BreadcrumbLink takes `asChild`
 * for router links.
 */
function Breadcrumb({ 'aria-label': ariaLabel, ...props }: React.ComponentProps<'nav'>) {
  const t = useT()
  return <nav aria-label={ariaLabel ?? t('a11y.breadcrumb')} data-slot="breadcrumb" {...props} />
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<'ol'>) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        'flex flex-wrap items-center gap-1 text-small font-medium break-words text-muted',
        className,
      )}
      {...props}
    />
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<'li'>) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn('inline-flex min-w-0 items-center gap-1', className)}
      {...props}
    />
  )
}

function BreadcrumbLink({
  asChild,
  className,
  ...props
}: React.ComponentProps<'a'> & {
  asChild?: boolean
}) {
  const Comp = asChild ? Slot.Root : 'a'

  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(
        'relative rounded-xs text-muted underline-offset-4 transition-colors duration-150 ease-out',
        'after:absolute after:-inset-x-1 after:-inset-y-3.25',
        'hover:text-gold-ink hover:underline active:text-gold-ink',
        className,
      )}
      {...props}
    />
  )
}

function BreadcrumbPage({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn('truncate font-semibold text-ink', className)}
      {...props}
    />
  )
}

function BreadcrumbSeparator({ children, className, ...props }: React.ComponentProps<'li'>) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn('flex text-muted [&>svg]:size-4', className)}
      {...props}
    >
      {children ?? <ChevronRightIcon strokeWidth={1.75} />}
    </li>
  )
}

/** Collapsed middle crumbs. Pass `label` to override the dictionary word ("More"). */
function BreadcrumbEllipsis({
  className,
  label,
  ...props
}: React.ComponentProps<'span'> & { label?: string }) {
  const t = useT()
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      className={cn('flex size-6 items-center justify-center text-muted', className)}
      {...props}
    >
      <MoreHorizontalIcon strokeWidth={1.75} aria-hidden="true" className="size-4" />
      <span className="sr-only">{label ?? t('common.more')}</span>
    </span>
  )
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
}
