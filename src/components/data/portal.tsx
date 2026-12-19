import { ChevronDownIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { ErrorState } from '@/components/feedback/error-state'
import { PageHeader, type Crumb } from '@/components/shell/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useT, type TKey } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { cn } from '@/lib/utils'
import { useMediaSrc } from '@/services/queries'
import type { Media } from '@/types'
import { SearchField } from './filter-bar'
import { TableCard } from './table-card'
import { TablePagination } from './table-pagination'

/**
 * Building blocks of the seller, admin and owner portal pages, on the Untitled UI components
 * (docs/DESIGN-SYSTEM.md). New pages should prefer TableCard + DataTable for lists and
 * FormSection + FormRow for settings; these helpers stay for the simpler screens.
 */

type Query = { isPending: boolean; isError: boolean; isFetching?: boolean; refetch: () => unknown }
type Children = { children?: ReactNode }

/** Page frame: title, description, actions, loading skeleton and a retryable error state. */
export function PortalPage({
  title,
  description,
  breadcrumb,
  queries = [],
  actions,
  below,
  children,
}: Children & {
  title: TKey
  description?: ReactNode
  breadcrumb?: Crumb[]
  queries?: Query[]
  actions?: ReactNode
  /** tabs or filters under the page header */
  below?: ReactNode
}) {
  const t = useT()
  usePageTitle(t(title))
  const error = queries.find((q) => q.isError)
  return (
    <main
      id="main"
      className="mx-auto w-full max-w-(--container-max-width-desktop) min-w-0 px-4 pb-12 md:px-8"
    >
      <PageHeader
        showOnMobile
        title={t(title)}
        description={description}
        breadcrumb={breadcrumb}
        actions={actions}
        below={below}
      />
      <div className="flex min-w-0 flex-col gap-8 md:gap-6">
        {error ? (
          <ErrorState onRetry={() => error.refetch()} retrying={Boolean(error.isFetching)} />
        ) : queries.some((q) => q.isPending) ? (
          <div role="status" aria-label={t('common.loading')} className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-32 w-full rounded-card" />
              ))}
            </div>
            <Skeleton className="h-72 w-full rounded-card" />
          </div>
        ) : (
          children
        )}
      </div>
    </main>
  )
}

/** A white card with an optional header row (title on the left, actions on the right). */
export function Panel({
  title,
  description,
  action,
  children,
  className,
}: Children & {
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'min-w-0 overflow-hidden rounded-card border border-line bg-surface shadow-xs',
        className,
      )}
    >
      {title && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-4 md:px-6 md:py-5">
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="text-lg font-semibold text-ink">{title}</h2>
            {description ? <p className="text-sm text-ink-3">{description}</p> : null}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  )
}

/** Listing thumbnail: 64×48 in rows, contained and full width when large. */
export function Thumb({ media, large = false }: { media?: Media; large?: boolean }) {
  const { src, srcSet } = useMediaSrc(media)
  return src ? (
    <img
      src={src}
      srcSet={srcSet}
      sizes={large ? '50vw' : '5rem'}
      loading="lazy"
      alt={large ? media?.alt : ''}
      className={
        large
          ? 'max-h-80 w-full rounded-lg object-contain'
          : 'h-12 w-16 shrink-0 rounded-md object-cover ring-1 ring-black/8 ring-inset'
      }
    />
  ) : null
}

/** One list row: thumbnail, title and supporting line on the left, actions on the right. */
export function Row({
  title,
  sub,
  media,
  children,
}: Children & { title: ReactNode; sub?: ReactNode; media?: Media }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 px-4 py-4 transition-colors duration-100 hover:bg-surface-2 md:flex-row md:items-center md:justify-between md:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Thumb media={media} />
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <div className="text-sm font-medium text-ink">{title}</div>
          {sub && <div className="mt-0.5 text-sm text-ink-3">{sub}</div>}
        </div>
      </div>
      {children && (
        <div className="flex flex-wrap items-center gap-2 md:max-w-1/2 md:justify-end">
          {children}
        </div>
      )}
    </div>
  )
}

/** Status pill with a dot (Untitled badge): positive, warning or neutral. */
export function Tag({
  children,
  tone = 'neutral',
}: Children & { tone?: 'positive' | 'warning' | 'neutral' | 'negative' | 'brand' }) {
  const variant =
    tone === 'positive'
      ? 'success'
      : tone === 'warning'
        ? 'warning'
        : tone === 'negative'
          ? 'error'
          : tone === 'brand'
            ? 'brand'
            : 'gray'
  return (
    <Badge variant={variant} size="md" dot>
      {children}
    </Badge>
  )
}

export function Empty() {
  const t = useT()
  return <p className="px-6 py-10 text-center text-sm text-ink-3">{t('dashboard.ui.empty')}</p>
}

/** Untitled pagination footer (kept for the older pages; DataTable paginates by itself). */
export function Pager({
  page,
  total,
  onChange,
}: {
  page: number
  total: number
  onChange: (n: number) => void
}) {
  return <TablePagination page={page} pageCount={total} onPageChange={onChange} />
}

/** A searchable, paginated list inside a table card. */
export function Records<T>({
  items,
  search,
  render,
  tools,
  title,
  description,
  actions,
}: {
  items: readonly T[]
  search?: (v: T) => string
  render: (v: T) => ReactNode
  tools?: ReactNode
  title?: string
  description?: ReactNode
  actions?: ReactNode
}) {
  const t = useT()
  const [q, setQ] = useState('')
  const [index, setIndex] = useState(1)
  const rows =
    search && q.trim()
      ? items.filter((x) => search(x).toLowerCase().includes(q.trim().toLowerCase()))
      : items
  const total = Math.max(1, Math.ceil(rows.length / 10)),
    page = Math.min(total, index)
  return (
    <TableCard
      title={title}
      description={description}
      actions={actions}
      badge={
        title ? (
          <Badge variant="brand" size="sm">
            {rows.length}
          </Badge>
        ) : null
      }
      toolbar={
        search || tools ? (
          <>
            {search && (
              <SearchField
                label={t('dashboard.ui.search')}
                value={q}
                onChange={(v) => {
                  setQ(v)
                  setIndex(1)
                }}
              />
            )}
            {tools}
            {!title ? (
              <span
                className="text-sm font-medium text-ink-3 tabular-nums md:ml-auto"
                aria-live="polite"
              >
                {rows.length}
              </span>
            ) : null}
          </>
        ) : null
      }
    >
      <div className="divide-y divide-line">
        {rows.length ? rows.slice((page - 1) * 10, page * 10).map(render) : <Empty />}
      </div>
      <Pager page={page} total={total} onChange={setIndex} />
    </TableCard>
  )
}

/** Label above a control. */
export function Field({ label, children }: Children & { label: string }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium text-ink-2">
      {label}
      {children}
    </label>
  )
}

/** Native select styled as an Untitled input (40px, chevron). Used for compact toolbars. */
export function Choice({
  label,
  options,
  className,
  ...props
}: React.ComponentProps<'select'> & {
  label: string
  options: readonly (readonly [string, string])[]
}) {
  return (
    <span className={cn('relative inline-flex max-w-full min-w-0', className)}>
      <select
        aria-label={label}
        {...props}
        className="h-10 w-full max-w-full min-w-0 cursor-pointer appearance-none rounded-btn border border-line-strong bg-surface py-0 pr-9 pl-3 text-sm font-medium text-ink shadow-xs transition-[border-color,box-shadow] duration-100 hover:border-gray-400 focus-visible:border-focus-ring focus-visible:ring-1 focus-visible:ring-focus-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted"
      >
        {options.map(([value, name]) => (
          <option key={value} value={value}>
            {name}
          </option>
        ))}
      </select>
      <ChevronDownIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-gray-400"
      />
    </span>
  )
}

/** Button that opens a dialog; the content gets a `close` callback. */
export function Modal({
  label,
  title,
  children,
  primary = false,
}: {
  label: string
  title?: string
  children: (close: () => void) => ReactNode
  primary?: boolean
}) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant={primary ? 'primary' : 'secondary'}>
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="pr-8">{title ?? label}</DialogTitle>
        </DialogHeader>
        {open && children(() => setOpen(false))}
      </DialogContent>
    </Dialog>
  )
}

/** Form that submits FormData, shows a toast on success and the error inline on failure. */
export function SaveForm({
  submit,
  label,
  children,
  close,
  disabled = false,
}: Children & {
  submit: (data: FormData) => Promise<unknown>
  label?: string
  close?: () => void
  disabled?: boolean
}) {
  const t = useT()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  return (
    <form
      className="flex min-w-0 flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault()
        if (saving || disabled) return
        const form = e.currentTarget
        setSaving(true)
        setError('')
        try {
          await submit(new FormData(form))
          toast.success(t('common.saved'))
          close?.()
        } catch (err) {
          setError(err instanceof Error ? err.message : t('dashboard.ui.failed'))
        } finally {
          setSaving(false)
        }
      }}
    >
      {children}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        {close && (
          <Button type="button" variant="secondary" disabled={saving} onClick={close}>
            {t('common.cancel')}
          </Button>
        )}
        <Button type="submit" loading={saving} disabled={disabled}>
          {label ?? t('common.saveChanges')}
        </Button>
      </div>
    </form>
  )
}

/** A dialog with a form for one decision (approve, return, suspend…). */
export function Decision({
  label,
  title,
  submit,
  children,
}: Children & { label: string; title: string; submit: (data: FormData) => Promise<unknown> }) {
  return (
    <Modal label={label} title={label + ' · ' + title}>
      {(close) => (
        <SaveForm close={close} submit={submit} label={label}>
          {children}
        </SaveForm>
      )}
    </Modal>
  )
}
