import { BookmarkPlusIcon, CarIcon, SearchIcon, SlidersHorizontalIcon } from 'lucide-react'
import * as React from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { useRequireAuth } from '@/components/auth/auth-gate'
import { ResultsSkeleton } from '@/components/data'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import {
  ActiveFilterChips,
  Chip,
  FilterPanel,
  FilterSheet,
  SortSelect,
  ViewToggle,
  useSearchNames,
} from '@/components/filters'
import { CarCard } from '@/components/listing'
import { Button } from '@/components/ui/button'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { useT } from '@/lib/i18n'
import {
  carFilterChips,
  carQueryOf,
  carSearchString,
  countCarFilters,
  describeCarSearch,
  parseCarSearch,
  removeCarFilter,
  resetCarFilters,
  serializeCarSearch,
  type CarFilterChip,
  type CarUrlState,
} from '@/lib/search-params'
import { usePageTitle } from '@/lib/use-page-title'
import { cn } from '@/lib/utils'
import { useCarFacets, useCarSearch, useCreateSavedSearch } from '@/services/queries'
import { PAGE_SIZE } from '@/types'
import { useMediaQuery } from '../lib/use-media-query'

/** Page numbers with ellipses: 1 … 4 5 6 … 12 */
function pageList(current: number, pages: number): (number | 'gap')[] {
  const set = new Set([1, pages, current - 1, current, current + 1])
  const list = [...set].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b)
  const out: (number | 'gap')[] = []
  list.forEach((p, i) => {
    if (i > 0 && p - (list[i - 1] ?? p) > 1) out.push('gap')
    out.push(p)
  })
  return out
}

/** The label of one filter chip, for the empty state ("Try removing Diesel"). */
function useChipLabel() {
  const t = useT()
  return (chip: CarFilterChip): string => {
    switch (chip.kind) {
      case 'enum':
      case 'flag':
        return t(chip.labelKey)
      case 'range':
        return t(`discovery.cars.rangeField.${chip.field}`)
      default:
        return chip.label
    }
  }
}

/**
 * /cars (BRIEF §9): every filter, the sort, the view and the page live in the URL, so results
 * survive reload and back. Phones: title, search, make chips, CarCard list and the FilterSheet.
 * Desktop: FilterPanel column (296px), results header, active chips, grid or list, pagination.
 */
export default function CarsPage() {
  const t = useT()
  const [searchParams, setSearchParams] = useSearchParams()
  const state = React.useMemo(() => parseCarSearch(searchParams), [searchParams])
  const query = carQueryOf(state)
  const results = useCarSearch(query)
  const makeFacets = useCarFacets({ ...query, make: undefined, model: undefined, page: undefined })
  const names = useSearchNames()
  const chips = carFilterChips(state, names)
  const filterCount = countCarFilters(state)
  const chipLabel = useChipLabel()
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const isTablet = useMediaQuery('(min-width: 768px)')
  const requireAuth = useRequireAuth()
  const createSaved = useCreateSavedSearch()
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const navigate = useNavigate()

  const heading = state.make || state.model ? describeCarSearch({ make: state.make, model: state.model }, names) : null
  usePageTitle(heading ? t('discovery.cars.titleFor', { name: heading }) : t('discovery.meta.cars'))

  const setState = React.useCallback(
    (next: CarUrlState) => setSearchParams(serializeCarSearch(next)),
    [setSearchParams],
  )

  // back to the top of the results when the page changes
  const page = state.page ?? 1
  React.useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [page])

  const total = results.data?.meta.total
  const cars = results.data?.data ?? []
  const pages = total ? Math.ceil(total / PAGE_SIZE) : 1
  const view = state.view ?? 'grid'
  const cardVariant = !isTablet ? 'mobile' : view === 'list' ? 'list' : 'grid'

  const saveSearch = () =>
    requireAuth('savedSearch', () => {
      createSaved.mutate(
        {
          category: 'car',
          query: carSearchString({ ...state, page: undefined, view: undefined }).replace(/^\?/, ''),
          label: describeCarSearch(state, names),
          alertEnabled: true,
        },
        {
          onSuccess: () =>
            toast.success(t('discovery.cars.saved'), {
              action: { label: t('discovery.cars.viewSaved'), onClick: () => navigate('/saved-searches') },
            }),
          onError: () => toast.error(t('discovery.cars.saveFailed')),
        },
      )
    })

  const topMakes = [...(makeFacets.data?.make ?? [])]
    .filter((m) => m.count > 0)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, 8)

  const filterButton = (
    <Button
      variant="secondary"
      data-testid="open-filters"
      aria-label={t('filters.openWithCount', { count: filterCount })}
      className="relative shrink-0"
    >
      <SlidersHorizontalIcon aria-hidden strokeWidth={1.75} />
      {t('filters.open')}
      {filterCount > 0 ? (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full border border-gold bg-gold-soft px-1 text-badge text-gold-ink tabular-nums">
          {filterCount}
        </span>
      ) : null}
    </Button>
  )

  const lastChip = [...chips].reverse().find((c) => c.key !== 'q') ?? chips[chips.length - 1]

  let body: React.ReactNode
  if (results.isError && !results.data) {
    body = (
      <ErrorState
        title={t('discovery.cars.errorTitle')}
        body={t('errors.loadFailed')}
        onRetry={() => void results.refetch()}
        retrying={results.isFetching}
      />
    )
  } else if (results.isPending) {
    body = (
      <ResultsSkeleton
        kind="car"
        variant={cardVariant}
        count={6}
        className={cn(isDesktop && view === 'grid' && 'lg:grid-cols-2 xl:grid-cols-3')}
      />
    )
  } else if (cars.length === 0) {
    body = (
      <EmptyState
        icon={CarIcon}
        title={t('discovery.cars.emptyTitle')}
        body={
          lastChip
            ? t('discovery.cars.emptyRelax', { filter: chipLabel(lastChip) })
            : t('discovery.cars.emptyNone')
        }
        actions={
          lastChip ? (
            <>
              <Button onClick={() => setState(removeCarFilter(state, lastChip))}>
                {t('discovery.cars.removeFilter', { filter: chipLabel(lastChip) })}
              </Button>
              {chips.length > 1 ? (
                <Button variant="text" onClick={() => setState(resetCarFilters(state, { keepQuery: false }))}>
                  {t('filters.resetFilters')}
                </Button>
              ) : null}
            </>
          ) : undefined
        }
      />
    )
  } else {
    body = (
      <ul
        className={cn(
          'grid gap-4 transition-opacity duration-200 md:gap-5',
          cardVariant === 'grid' && 'md:grid-cols-2 xl:grid-cols-3',
          results.isPlaceholderData && 'opacity-60',
        )}
        aria-busy={results.isPlaceholderData || undefined}
      >
        {cars.map((car, index) => (
          <li key={car.id} className="flex">
            <CarCard car={car} variant={cardVariant} priority={index < 3} className="w-full" />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <main id="main" className="container-app pt-4 pb-12 md:pt-8">
      <div className="lg:grid lg:grid-cols-[296px_minmax(0,1fr)] lg:items-start lg:gap-8">
        {isDesktop ? (
          <aside aria-label={t('filters.title')} className="min-w-0">
            <FilterPanel state={state} onChange={setState} />
          </aside>
        ) : null}

        <div className="min-w-0">
          {/* results header */}
          <header className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <div className="min-w-0">
                <h1 className="text-h1 text-ink">
                  {heading ? t('discovery.cars.titleFor', { name: heading }) : t('discovery.meta.cars')}
                </h1>
                <p className="mt-1 text-body text-muted tabular-nums" aria-live="polite">
                  {total === undefined
                    ? t('common.loading')
                    : t('common.results', { count: total })}
                </p>
              </div>
              <div className="hidden items-center gap-2 md:flex">
                <SortSelect
                  kind="car"
                  value={state.sort}
                  onValueChange={(sort) => setState({ ...state, sort, page: undefined })}
                />
                <Button
                  variant="secondary"
                  onClick={saveSearch}
                  loading={createSaved.isPending}
                >
                  <BookmarkPlusIcon aria-hidden strokeWidth={1.75} />
                  {t('discovery.cars.saveSearch')}
                </Button>
                <ViewToggle value={view} onValueChange={(v) => setState({ ...state, view: v })} />
              </div>
            </div>

            {/* search + filters (phones and tablets) */}
            {!isDesktop ? (
              <div className="flex items-center gap-2">
                <SearchBox
                  value={state.q}
                  onSubmit={(q) => setState({ ...state, q, page: undefined })}
                />
                <FilterSheet
                  state={state}
                  onChange={setState}
                  open={sheetOpen}
                  onOpenChange={setSheetOpen}
                  trigger={filterButton}
                />
              </div>
            ) : (
              <SearchBox value={state.q} onSubmit={(q) => setState({ ...state, q, page: undefined })} />
            )}

            {/* make chips */}
            {topMakes.length > 0 ? (
              <div
                role="group"
                aria-label={t('filters.make')}
                className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0"
              >
                {topMakes.map((m) => {
                  const active = state.make === m.value
                  return (
                    <Chip
                      key={m.value}
                      active={active}
                      aria-pressed={active}
                      count={m.count}
                      size="sm"
                      onClick={() =>
                        setState({
                          ...state,
                          make: active ? undefined : m.value,
                          model: undefined,
                          generation: undefined,
                          variant: undefined,
                          page: undefined,
                        })
                      }
                    >
                      {m.label}
                    </Chip>
                  )
                })}
              </div>
            ) : null}

            <ActiveFilterChips
              chips={chips}
              onRemove={(chip) => setState(removeCarFilter(state, chip))}
              onClearAll={() => setState(resetCarFilters(state, { keepQuery: false }))}
            />

            <div className="flex items-center justify-between gap-3 md:hidden">
              <SortSelect
                kind="car"
                value={state.sort}
                onValueChange={(sort) => setState({ ...state, sort, page: undefined })}
                className="min-w-0 flex-1"
              />
              <Button variant="secondary" onClick={saveSearch} loading={createSaved.isPending}>
                <BookmarkPlusIcon aria-hidden strokeWidth={1.75} />
                {t('discovery.cars.save')}
              </Button>
            </div>
          </header>

          <div className="mt-5 md:mt-6">{body}</div>

          {pages > 1 && cars.length > 0 ? (
            <Pagination className="mt-10">
              <PaginationContent>
                <PaginationItem>
                  {page > 1 ? (
                    <PaginationPrevious asChild>
                      <Link to={`/cars${carSearchString({ ...state, page: page - 1 })}`} />
                    </PaginationPrevious>
                  ) : (
                    <PaginationPrevious aria-disabled="true" />
                  )}
                </PaginationItem>
                {pageList(page, pages).map((p, i) =>
                  p === 'gap' ? (
                    <PaginationItem key={`gap-${i}`}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  ) : (
                    <PaginationItem key={p}>
                      <PaginationLink asChild isActive={p === page}>
                        <Link
                          to={`/cars${carSearchString({ ...state, page: p })}`}
                          aria-label={t('common.page', { page: p })}
                        >
                          {p}
                        </Link>
                      </PaginationLink>
                    </PaginationItem>
                  ),
                )}
                <PaginationItem>
                  {page < pages ? (
                    <PaginationNext asChild>
                      <Link to={`/cars${carSearchString({ ...state, page: page + 1 })}`} />
                    </PaginationNext>
                  ) : (
                    <PaginationNext aria-disabled="true" />
                  )}
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          ) : null}
        </div>
      </div>
    </main>
  )
}

/** Free-text search over make, model and trim; submits on Enter. */
function SearchBox({ value, onSubmit }: { value?: string; onSubmit: (q: string | undefined) => void }) {
  const t = useT()
  const [draft, setDraft] = React.useState(value ?? '')
  const [synced, setSynced] = React.useState(value)
  if (synced !== value) {
    setSynced(value)
    setDraft(value ?? '')
  }
  return (
    <form
      role="search"
      className="min-w-0 flex-1"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(draft.trim() || undefined)
      }}
    >
      <label className="flex h-11 items-center gap-3 rounded-full border border-line bg-surface px-4 shadow-card transition-colors focus-within:border-gold">
        <SearchIcon aria-hidden className="size-4.5 shrink-0 text-muted" strokeWidth={1.75} />
        <span className="sr-only">{t('discovery.home.searchLabel')}</span>
        <input
          type="search"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => {
            if ((draft.trim() || undefined) !== value) onSubmit(draft.trim() || undefined)
          }}
          placeholder={t('discovery.home.searchCars')}
          enterKeyHint="search"
          autoComplete="off"
          className="h-full min-w-0 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-muted"
        />
      </label>
    </form>
  )
}
