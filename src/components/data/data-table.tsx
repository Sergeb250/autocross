import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon, InboxIcon, XIcon } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { TablePagination } from './table-pagination'

export interface DataColumn<T> {
  id: string
  header: ReactNode
  cell: (row: T) => ReactNode
  /** makes the column sortable; return the value to compare */
  sortValue?: (row: T) => string | number | null | undefined
  /** right-aligned tabular figures */
  numeric?: boolean
  className?: string
  headerClassName?: string
  /** hide the column below a breakpoint (the table still scrolls sideways when needed) */
  hideBelow?: 'sm' | 'md' | 'lg' | 'xl'
}

export interface DataTableProps<T> {
  rows: readonly T[]
  columns: readonly DataColumn<T>[]
  getRowId: (row: T) => string
  /** readable name of a row, for "Select Toyota RAV4" and "Actions for …" labels */
  getRowLabel?: (row: T) => string
  /** rows per page (default 10); pass 0 to show every row */
  pageSize?: number
  /** controlled page (1-based); omit to let the table keep its own */
  page?: number
  onPageChange?: (page: number) => void
  initialSort?: { id: string; desc?: boolean }
  /** checkbox column with select-all on the page */
  selectable?: boolean
  selectedIds?: ReadonlySet<string>
  onSelectedIdsChange?: (ids: Set<string>) => void
  /** buttons shown in the selection bar; `clear` empties the selection */
  bulkActions?: (ids: string[], clear: () => void) => ReactNode
  /** trailing cell with row actions (buttons or a dropdown) */
  rowActions?: (row: T) => ReactNode
  /** marks a row as highlighted (e.g. the record open in a side panel) */
  isRowActive?: (row: T) => boolean
  loading?: boolean
  error?: boolean
  onRetry?: () => void
  /** custom empty state; the default says the list is empty */
  empty?: ReactNode
  /** true when filters are applied, so the empty state offers to clear them */
  filtered?: boolean
  onClearFilters?: () => void
  /** screen-reader caption for the table */
  caption?: string
  /** below 768px, render each row as a card instead of the table */
  mobile?: (row: T) => ReactNode
  className?: string
}

const HIDE: Record<NonNullable<DataColumn<unknown>['hideBelow']>, string> = {
  sm: 'max-sm:hidden',
  md: 'max-md:hidden',
  lg: 'max-lg:hidden',
  xl: 'max-xl:hidden',
}

function compare(a: string | number | null | undefined, b: string | number | null | undefined) {
  if (a === b) return 0
  if (a === null || a === undefined) return 1
  if (b === null || b === undefined) return -1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
}

/**
 * DataTable (Untitled UI table): sortable columns, optional row selection with a bulk-action bar,
 * row actions, loading skeletons, empty and error states, pagination, and an optional card layout
 * on phones. Put it inside a TableCard for the title and filters.
 */
function DataTable<T>({
  rows,
  columns,
  getRowId,
  getRowLabel,
  pageSize = 10,
  page: controlledPage,
  onPageChange,
  initialSort,
  selectable = false,
  selectedIds,
  onSelectedIdsChange,
  bulkActions,
  rowActions,
  isRowActive,
  loading = false,
  error = false,
  onRetry,
  empty,
  filtered = false,
  onClearFilters,
  caption,
  mobile,
  className,
}: DataTableProps<T>) {
  const t = useT()
  const [sort, setSort] = useState(initialSort ?? null)
  const [ownPage, setOwnPage] = useState(1)
  const [ownSelection, setOwnSelection] = useState<Set<string>>(new Set())
  const selection = selectedIds ?? ownSelection
  const setSelection = (next: Set<string>) =>
    onSelectedIdsChange ? onSelectedIdsChange(next) : setOwnSelection(next)

  const sorted = useMemo(() => {
    if (!sort) return rows
    const column = columns.find((c) => c.id === sort.id)
    if (!column?.sortValue) return rows
    const value = column.sortValue
    const out = [...rows].sort((a, b) => compare(value(a), value(b)))
    return sort.desc ? out.reverse() : out
  }, [rows, columns, sort])

  const pageCount = pageSize > 0 ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1
  const page = Math.min(controlledPage ?? ownPage, pageCount)
  const setPage = (next: number) => (onPageChange ? onPageChange(next) : setOwnPage(next))
  const visible = pageSize > 0 ? sorted.slice((page - 1) * pageSize, page * pageSize) : sorted
  const visibleIds = visible.map(getRowId)
  const allOnPage = visibleIds.length > 0 && visibleIds.every((id) => selection.has(id))
  const someOnPage = visibleIds.some((id) => selection.has(id))

  const toggleSort = (id: string) =>
    setSort((current) =>
      current?.id === id ? (current.desc ? null : { id, desc: true }) : { id, desc: false },
    )

  if (error) {
    return (
      <ErrorState variant="plain" onRetry={onRetry} className={cn('py-12', className)} titleAs="p" />
    )
  }

  const emptyState =
    empty ??
    (filtered ? (
      <EmptyState
        variant="plain"
        icon={InboxIcon}
        title={t('ui.table.emptyFiltered')}
        titleAs="p"
        actions={
          onClearFilters ? (
            <Button variant="secondary" onClick={onClearFilters}>
              {t('ui.table.clearFilters')}
            </Button>
          ) : null
        }
      />
    ) : (
      <EmptyState variant="plain" icon={InboxIcon} title={t('ui.table.empty')} titleAs="p" />
    ))

  return (
    <div data-slot="data-table" className={cn('min-w-0', className)}>
      {selectable && selection.size > 0 ? (
        <div
          role="region"
          aria-label={t('ui.table.selected', { count: selection.size })}
          className="flex flex-wrap items-center gap-3 border-b border-line bg-surface-2 px-4 py-2.5 md:px-6"
        >
          <span className="text-sm font-semibold text-ink-2 tabular-nums">
            {t('ui.table.selected', { count: selection.size })}
          </span>
          <Button variant="link-gray" size="sm" onClick={() => setSelection(new Set())}>
            <XIcon aria-hidden="true" className="size-4" />
            {t('ui.table.clearSelection')}
          </Button>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {bulkActions?.([...selection], () => setSelection(new Set()))}
          </div>
        </div>
      ) : null}

      {loading ? (
        <div role="status" aria-label={t('ui.table.loading')} className="flex flex-col">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="flex items-center gap-4 border-b border-line px-4 py-4 md:px-6">
              <Skeleton className="size-10 shrink-0 rounded-md" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3.5 w-1/4" />
              </div>
              <Skeleton className="hidden h-6 w-20 rounded-full md:block" />
            </div>
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div className="py-4">{emptyState}</div>
      ) : (
        <>
          {mobile ? (
            <ul className="divide-y divide-line md:hidden">
              {visible.map((row) => (
                <li
                  key={getRowId(row)}
                  className={cn('px-4 py-4', isRowActive?.(row) && 'bg-surface-2')}
                >
                  {mobile(row)}
                </li>
              ))}
            </ul>
          ) : null}
          <Table bare containerClassName={cn(mobile && 'max-md:hidden')}>
            {caption ? <TableCaption className="sr-only">{caption}</TableCaption> : null}
            <TableHeader>
              <TableRow>
                {selectable ? (
                  <TableHead className="w-12 pr-0">
                    <Checkbox
                      aria-label={t('ui.table.selectAll')}
                      checked={allOnPage ? true : someOnPage ? 'indeterminate' : false}
                      onCheckedChange={(checked) => {
                        const next = new Set(selection)
                        for (const id of visibleIds) {
                          if (checked) next.add(id)
                          else next.delete(id)
                        }
                        setSelection(next)
                      }}
                      className="size-4 rounded-xs"
                    />
                  </TableHead>
                ) : null}
                {columns.map((column) => {
                  const active = sort?.id === column.id
                  const ariaSort = active ? (sort.desc ? 'descending' : 'ascending') : undefined
                  return (
                    <TableHead
                      key={column.id}
                      numeric={column.numeric}
                      aria-sort={ariaSort}
                      className={cn(column.hideBelow && HIDE[column.hideBelow], column.headerClassName)}
                    >
                      {column.sortValue ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(column.id)}
                          className={cn(
                            'inline-flex cursor-pointer items-center gap-1 rounded-xs hover:text-ink-2',
                            active && 'text-ink-2',
                          )}
                        >
                          {column.header}
                          {active ? (
                            sort.desc ? (
                              <ArrowDownIcon aria-hidden="true" strokeWidth={2.5} className="size-3" />
                            ) : (
                              <ArrowUpIcon aria-hidden="true" strokeWidth={2.5} className="size-3" />
                            )
                          ) : (
                            <ChevronsUpDownIcon aria-hidden="true" strokeWidth={2.5} className="size-3 text-gray-400" />
                          )}
                        </button>
                      ) : (
                        column.header
                      )}
                    </TableHead>
                  )
                })}
                {rowActions ? (
                  <TableHead className="w-px">
                    <span className="sr-only">{t('common.actions')}</span>
                  </TableHead>
                ) : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((row) => {
                const id = getRowId(row)
                const label = getRowLabel?.(row) ?? id
                return (
                  <TableRow
                    key={id}
                    data-state={selection.has(id) || isRowActive?.(row) ? 'selected' : undefined}
                  >
                    {selectable ? (
                      <TableCell className="w-12 pr-0">
                        <Checkbox
                          aria-label={t('ui.table.selectRow', { name: label })}
                          checked={selection.has(id)}
                          onCheckedChange={(checked) => {
                            const next = new Set(selection)
                            if (checked) next.add(id)
                            else next.delete(id)
                            setSelection(next)
                          }}
                          className="size-4 rounded-xs"
                        />
                      </TableCell>
                    ) : null}
                    {columns.map((column) => (
                      <TableCell
                        key={column.id}
                        numeric={column.numeric}
                        className={cn(column.hideBelow && HIDE[column.hideBelow], column.className)}
                      >
                        {column.cell(row)}
                      </TableCell>
                    ))}
                    {rowActions ? (
                      <TableCell className="w-px text-right">
                        <div className="flex items-center justify-end gap-1">{rowActions(row)}</div>
                      </TableCell>
                    ) : null}
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}

export { DataTable }
