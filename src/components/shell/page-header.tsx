import { Fragment } from 'react'
import type * as React from 'react'
import { Link } from 'react-router'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { cn } from '@/lib/utils'

export interface Crumb {
  label: string
  /** omitted on the current page (the last crumb) */
  to?: string
}

interface PageHeaderProps {
  title: React.ReactNode
  description?: React.ReactNode
  /** buttons on the right (stack under the title on narrow widths) */
  actions?: React.ReactNode
  /** trail above the title; the last crumb is the current page */
  breadcrumb?: Crumb[]
  /** short line above the title in gold, e.g. "Updated 1 Nov 2026" (Untitled "subheading") */
  eyebrow?: React.ReactNode
  /** a 1px gray-200 rule under the header (Untitled page header with divider) */
  divider?: boolean
  /** tabs or a filter bar under the title row */
  below?: React.ReactNode
  /**
   * The header is a desktop component: below 768px it is hidden and the page shows a
   * MobileHeader instead. Pass true to keep it on phones too (pages without a MobileHeader).
   */
  showOnMobile?: boolean
  titleId?: string
  className?: string
}

/**
 * Page header (Untitled UI): breadcrumb, title (display-xs on phones, display-sm from 768px),
 * supporting text in gray-600 and actions on the right, with an optional divider and a slot for
 * tabs below.
 */
function PageHeader({
  title,
  description,
  actions,
  breadcrumb,
  eyebrow,
  divider = false,
  below,
  showOnMobile = false,
  titleId,
  className,
}: PageHeaderProps) {
  return (
    <header
      data-slot="page-header"
      className={cn(
        'flex-col gap-4 pt-8 pb-8 md:gap-5 md:pb-6',
        divider && 'border-b border-line pb-5 md:pb-5',
        showOnMobile ? 'flex' : 'hidden md:flex',
        className,
      )}
    >
      {breadcrumb && breadcrumb.length > 0 ? (
        <Breadcrumb>
          <BreadcrumbList>
            {breadcrumb.map((crumb, index) => {
              const last = index === breadcrumb.length - 1
              return (
                <Fragment key={`${crumb.label}-${index}`}>
                  <BreadcrumbItem>
                    {last || !crumb.to ? (
                      <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink asChild>
                        <Link to={crumb.to}>{crumb.label}</Link>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                  {last ? null : <BreadcrumbSeparator />}
                </Fragment>
              )
            })}
          </BreadcrumbList>
        </Breadcrumb>
      ) : null}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-8">
        <div className="flex min-w-0 flex-col gap-1">
          {eyebrow ? <p className="text-sm font-semibold text-gold-ink">{eyebrow}</p> : null}
          <h1
            id={titleId}
            className="text-display-xs font-semibold text-balance text-ink md:text-display-sm"
          >
            {title}
          </h1>
          {description ? <div className="max-w-3xl text-md text-ink-3">{description}</div> : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>
        ) : null}
      </div>
      {below}
    </header>
  )
}

export { PageHeader, type PageHeaderProps }
