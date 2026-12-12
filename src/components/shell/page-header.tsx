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
  /** small uppercase line above the title, e.g. "Updated 1 Nov 2026" */
  eyebrow?: React.ReactNode
  /**
   * The header is a desktop component: below 768px it is hidden and the page shows a
   * MobileHeader instead. Pass true to keep it on phones too (pages without a MobileHeader).
   */
  showOnMobile?: boolean
  titleId?: string
  className?: string
}

/** Desktop page header: breadcrumb, H1 title, description and actions on one baseline. */
function PageHeader({
  title,
  description,
  actions,
  breadcrumb,
  eyebrow,
  showOnMobile = false,
  titleId,
  className,
}: PageHeaderProps) {
  return (
    <header
      data-slot="page-header"
      className={cn(
        'flex-col gap-4 pt-8 pb-6 md:pt-10 md:pb-8',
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
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
        <div className="flex min-w-0 flex-col gap-2">
          {eyebrow ? (
            <p className="text-badge tracking-badge text-muted uppercase">{eyebrow}</p>
          ) : null}
          <h1 id={titleId} className="text-h1 text-balance text-ink">
            {title}
          </h1>
          {description ? (
            <div className="max-w-2xl text-body text-ink-2 md:text-h3 md:font-medium">
              {description}
            </div>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div> : null}
      </div>
    </header>
  )
}

export { PageHeader, type PageHeaderProps }
