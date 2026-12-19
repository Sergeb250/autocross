import { BookmarkPlusIcon, CarIcon, SearchIcon, SlidersHorizontalIcon } from 'lucide-react'
import * as React from 'react'
import { useNavigate, useSearchParams } from 'react-router'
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
  ResultsPagination,
  SortSelect,
  ViewToggle,
  useSearchNames,
} from '@/components/filters'
import { CarCard } from '@/components/listing'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useFormat, useT } from '@/lib/i18n'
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
 * /cars (BRIEF §9; AutoTrader, Cars.com and CarGurus patterns): every filter, the sort, the view
 * and the page live in the URL, so results survive reload and back. Desktop: the sticky
 * FilterPanel (296px), a results header with count, sort, Save search and the grid / list
 * toggle, removable filter chips, CarCards and pagination (24 per page). Phones and tablets: the
 * FilterSheet behind a Filters button. The empty state names the filter to relax.
 */
export default function CarsPage() {
  const t = useT()
  const format = useFormat()
  const navigate = useNavigate()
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

  const heading =
    state.make || state.model
      ? t('discovery.cars.titleFor', {
          name: describeCarSearch({ make: state.make, model: state.model }, names),
        })
      : t('discovery.meta.cars')
  usePageTitle(heading)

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
              action: {
                label: t('discovery.cars.viewSaved'),
                onClick: () => navigate('/account/saved-searches'),
              },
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
      size="lg"
      data-testid="open-filters"
      aria-label={t('filters.openWithCount', { count: filterCount })}
      className="shrink-0"
    >
      <SlidersHorizontalIcon aria-hidden="true" strokeWidth={1.75} />
      <span className="max-[359px]:sr-only">{t('filters.open')}</span>
      {filterCount > 0 ? (
        <Badge variant="dark" size="sm" className="tabular-nums">
          {filterCount}
        </Badge>
      ) : null}
    </Button>
  )

  const saveButton = (
    <Button
      variant="secondary"
      size={isDesktop ? 'md' : 'lg'}
      onClick={saveSearch}
      loading={createSaved.isPending}
      className="shrink-0"
    >
      <BookmarkPlusIcon aria-hidden="true" strokeWidth={1.75} />
      <span className="max-sm:hidden">{t('discovery.cars.saveSearch')}</span>
      <span className="sm:hidden">{t('discovery.cars.save')}</span>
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
        className={cn(cardVariant === 'grid' && 'md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3')}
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
              {chips.length > 1 ? (
                <Button
                  variant="secondary"
                  onClick={() => setState(resetCarFilters(state, { keepQuery: false }))}
                >
                  {t('filters.resetFilters')}
                </Button>
              ) : null}
              <Button onClick={() => setState(removeCarFilter(state, lastChip))}>
                {t('discovery.cars.removeFilter', { filter: chipLabel(lastChip) })}
              </Button>
            </>
          ) : undefined
        }
      />
    )
  } else {
    body = (
      <ul
        className={cn(
          'grid grid-cols-1 gap-4 transition-opacity duration-200 md:gap-6',
          cardVariant === 'grid' && 'md:grid-cols-2 xl:grid-cols-3',
          results.isPlaceholderData && 'opacity-60',
        )}
        aria-busy={results.isPlaceholderData || undefined}
      >
        {cars.map((car, index) => (
          <li key={car.id} className="flex min-w-0">
            <CarCard car={car} variant={cardVariant} priority={index < 3} className="w-full" />
          </li>
        ))}
      </ul>
    )
  }

  const from = total ? (page - 1) * PAGE_SIZE + 1 : 0
  const to = total ? Math.min(total, page * PAGE_SIZE) : 0

  return (
    <main id="main" className="container-app pt-5 pb-16 md:pt-8">
      <header className="mb-5 flex flex-col gap-1 md:mb-8">
        <h1 className="text-display-xs font-semibold text-balance text-ink md:text-display-sm">
          {heading}
        </h1>
        <p className="text-md text-ink-3 tabular-nums" aria-live="polite">
          {total === undefined
            ? t('common.loading')
            : total > PAGE_SIZE
              ? t('discovery.cars.showing', {
                  from: format.number(from),
                  to: format.number(to),
                  total: format.number(total),
                })
              : t('common.results', { count: total })}
        </p>
      </header>

      <div className="lg:grid lg:grid-cols-[296px_minmax(0,1fr)] lg:items-start lg:gap-8">
        {isDesktop ? (
          <div className="no-scrollbar min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:pb-2">
            <FilterPanel state={state} onChange={setState} />
          </div>
        ) : null}

        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <SearchBox
              value={state.q}
              onSubmit={(q) => setState({ ...state, q, page: undefined })}
              className="min-w-[min(100%,16rem)] flex-1"
            />
            {!isDesktop ? (
              <FilterSheet
                state={state}
                onChange={setState}
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                trigger={filterButton}
              />
            ) : null}
            {isTablet ? (
              <div className="flex items-center gap-3">
                <SortSelect
                  kind="car"
                  value={state.sort}
                  onValueChange={(sort) => setState({ ...state, sort, page: undefined })}
                />
                {saveButton}
                <ViewToggle value={view} onValueChange={(v) => setState({ ...state, view: v })} />
              </div>
            ) : null}
          </div>

          {topMakes.length > 0 ? (
            <div
              role="group"
              aria-label={t('filters.make')}
              className="-mx-4 no-scrollbar flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0"
            >
              {topMakes.map((m) => {
                const active = state.make === m.value
                return (
                  <Chip
                    key={m.value}
                    active={active}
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

          {!isTablet ? (
            <div className="flex min-w-0 items-center gap-3">
              <SortSelect
                kind="car"
                value={state.sort}
                onValueChange={(sort) => setState({ ...state, sort, page: undefined })}
                className="h-11 flex-1"
              />
              {saveButton}
            </div>
          ) : null}

          <div className="mt-1 md:mt-2">{body}</div>

          {total && cars.length > 0 ? (
            <ResultsPagination
              className="mt-6"
              page={page}
              pageSize={PAGE_SIZE}
              total={total}
              hrefFor={(p) => `/cars${carSearchString({ ...state, page: p })}`}
            />
          ) : null}
        </div>
      </div>
    </main>
  )
}

/** Free-text search over make, model and trim (Untitled input with a search icon). */
function SearchBox({
  value,
  onSubmit,
  className,
}: {
  value?: string
  onSubmit: (q: string | undefined) => void
  className?: string
}) {
  const t = useT()
  const id = React.useId()
  const [draft, setDraft] = React.useState(value ?? '')
  const [synced, setSynced] = React.useState(value)
  if (synced !== value) {
    setSynced(value)
    setDraft(value ?? '')
  }
  return (
    <form
      role="search"
      className={cn('relative min-w-0', className)}
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(draft.trim() || undefined)
      }}
    >
      <label htmlFor={id} className="sr-only">
        {t('discovery.home.searchLabel')}
      </label>
      <SearchIcon
        aria-hidden="true"
        strokeWidth={1.75}
        className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-gray-400"
      />
      <input
        id={id}
        type="search"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          if ((draft.trim() || undefined) !== value) onSubmit(draft.trim() || undefined)
        }}
        placeholder={t('discovery.home.searchCars')}
        enterKeyHint="search"
        autoComplete="off"
        className="h-11 w-full min-w-0 rounded-btn border border-line-strong bg-surface pr-3 pl-11 text-md text-ink shadow-xs transition-[border-color,box-shadow] duration-100 ease-linear placeholder:text-muted focus-visible:border-focus-ring focus-visible:ring-1 focus-visible:ring-focus-ring focus-visible:outline-none lg:h-10"
      />
    </form>
  )
}
