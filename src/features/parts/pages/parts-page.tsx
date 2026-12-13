import { PackageSearchIcon, SlidersHorizontalIcon } from 'lucide-react'
import * as React from 'react'
import { useSearchParams } from 'react-router'
import { ResultsSkeleton } from '@/components/data'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import {
  ActiveFilterChips,
  PartFilterPanel,
  PartFilterSheet,
  SortSelect,
  ViewToggle,
  resetPartPanel,
  useSearchNames,
} from '@/components/filters'
import { PartCard } from '@/components/listing'
import { MobileHeader } from '@/components/shell/mobile-header'
import { PageHeader } from '@/components/shell/page-header'
import { Button } from '@/components/ui/button'
import { isSelectionComplete } from '@/lib/fitment'
import { useT } from '@/lib/i18n'
import {
  countPartFilters,
  parsePartSearch,
  partFilterChips,
  partQueryOf,
  patchPartSearch,
  removePartFilter,
  serializePartSearch,
  type PartUrlState,
} from '@/lib/search-params'
import { usePageTitle } from '@/lib/use-page-title'
import { cn } from '@/lib/utils'
import { useMakes, usePartCategories, usePartFacets, usePartSearch } from '@/services/queries'
import { PAGE_SIZE, type VehicleSelection } from '@/types'
import { CategoryTiles } from '../components/category-tiles'
import { ResultsPagination } from '../components/results-pagination'
import { VehicleSelector } from '../components/vehicle-selector'
import { useMediaQuery } from '../lib/use-media-query'
import { rememberVehicle, rememberedVehicle } from '../lib/vehicle-memory'

const VEHICLE_ID = 'your-vehicle'

/**
 * /parts (BRIEF §9): vehicle-first. "Your vehicle" selector, category tiles, filters (panel from
 * 1024px, sheet below), sort, view, removable chips, 24 results per page. Everything lives in the
 * URL. FitBadges come from the service (fitment records only), never from part names.
 */
export default function PartsPage() {
  const t = useT()
  usePageTitle(t('parts.meta.parts'))
  const [searchParams, setSearchParams] = useSearchParams()
  const state = React.useMemo(() => parsePartSearch(searchParams), [searchParams])
  const query = React.useMemo(() => partQueryOf(state), [state])
  const isPhone = !useMediaQuery('(min-width: 768px)')
  const resultsRef = React.useRef<HTMLDivElement>(null)

  const update = React.useCallback(
    (next: PartUrlState, options: { replace?: boolean } = {}) => {
      rememberVehicle(next.vehicle)
      setSearchParams(serializePartSearch(next), { replace: options.replace })
    },
    [setSearchParams],
  )

  // Restore this tab's vehicle when the buyer comes back to /parts without one in the URL.
  const restored = React.useRef(false)
  React.useEffect(() => {
    if (restored.current) return
    restored.current = true
    if (state.vehicle) rememberVehicle(state.vehicle)
    else {
      const vehicle = rememberedVehicle()
      if (vehicle) update(patchPartSearch(state, { vehicle, page: state.page }), { replace: true })
    }
  }, [state, update])

  const results = usePartSearch(query)
  const facets = usePartFacets(query)
  const categories = usePartCategories()
  const makes = useMakes()
  const names = useSearchNames()

  const patch = (next: Partial<PartUrlState>) => update(patchPartSearch(state, next))
  const setVehicle = (vehicle: VehicleSelection | undefined) =>
    patch({ vehicle, includeUniversal: vehicle ? state.includeUniversal : undefined })

  const vehicleComplete = isSelectionComplete(state.vehicle)
  const vehicleName = vehicleComplete
    ? [
        makes.data?.find((m) => m.id === state.vehicle?.makeId)?.name,
        names.vehicle?.(state.vehicle!),
      ]
        .filter(Boolean)
        .join(' ')
    : ''

  const chips = partFilterChips(state, names).filter((chip) => chip.key !== 'vehicle')
  const filterCount =
    countPartFilters(state) - (vehicleComplete ? 1 : 0) - (state.includeUniversal ? 1 : 0)
  const total = results.data?.meta.total ?? 0
  const page = state.page ?? 1
  const view = state.view ?? 'grid'
  const variant = isPhone ? 'mobile' : view === 'list' ? 'list' : 'grid'

  const tiles = React.useMemo(() => {
    const counted = facets.data?.category
    if (!categories.data) return counted
    if (!counted) return categories.data
    const byId = new Map(counted.map((c) => [c.id, c.count]))
    return categories.data.map((c) => ({ ...c, count: byId.get(c.id) ?? 0 }))
  }, [categories.data, facets.data])

  const goToPage = (next: number) => {
    update(patchPartSearch(state, { page: next }))
    resultsRef.current?.scrollIntoView({ block: 'start' })
  }

  const filterButton = (
    <Button variant="secondary" size="md" className="lg:hidden">
      <SlidersHorizontalIcon strokeWidth={1.75} aria-hidden="true" />
      {filterCount > 0
        ? t('parts.list.filtersWithCount', { count: filterCount })
        : t('common.filters')}
    </Button>
  )

  const resetFilters = () => update(resetPartPanel({ ...state, q: undefined }))
  const universal = facets.data?.universal ?? 0

  let body: React.ReactNode
  if (results.isError && !results.data) {
    body = <ErrorState onRetry={() => void results.refetch()} retrying={results.isFetching} />
  } else if (!results.data) {
    body = <ResultsSkeleton kind="part" variant={variant} count={6} layout />
  } else if (results.data.data.length === 0) {
    const showUniversal = vehicleComplete && !state.includeUniversal && universal > 0
    body = (
      <EmptyState
        icon={PackageSearchIcon}
        title={
          vehicleComplete
            ? t('parts.list.emptyVehicleTitle', { vehicle: vehicleName })
            : t('parts.list.emptyTitle')
        }
        body={vehicleComplete ? t('parts.list.emptyVehicleBody') : t('parts.list.emptyBody')}
        actions={
          <>
            {showUniversal ? (
              <Button onClick={() => patch({ includeUniversal: true })}>
                {t('parts.list.showUniversal')}
              </Button>
            ) : null}
            {filterCount > 0 || state.q ? (
              <Button variant="secondary" onClick={resetFilters}>
                {t('parts.list.resetFilters')}
              </Button>
            ) : null}
            {vehicleComplete ? (
              <Button
                variant="secondary"
                onClick={() =>
                  document.getElementById(VEHICLE_ID)?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                {t('parts.list.changeVehicle')}
              </Button>
            ) : null}
          </>
        }
      />
    )
  } else {
    body = (
      <div
        aria-busy={results.isFetching}
        className={cn(
          'transition-opacity duration-200',
          results.isPlaceholderData && 'opacity-60',
          variant === 'grid'
            ? 'grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3'
            : 'flex flex-col gap-4',
        )}
      >
        {results.data.data.map((part, index) => (
          <PartCard key={part.id} part={part} variant={variant} priority={index < 2} />
        ))}
      </div>
    )
  }

  return (
    <main id="main" className="pb-10">
      <MobileHeader title={t('parts.list.title')} />
      <div className="container-app">
        <PageHeader title={t('parts.list.title')} description={t('parts.list.subtitle')} />

        <div className="flex flex-col gap-8">
          <VehicleSelector
            id={VEHICLE_ID}
            value={state.vehicle}
            onChange={setVehicle}
            includeUniversal={state.includeUniversal}
            onIncludeUniversalChange={(on) => patch({ includeUniversal: on || undefined })}
            universalCount={facets.data ? universal : undefined}
          />

          <CategoryTiles
            categories={tiles}
            loading={categories.isLoading}
            active={state.category}
            onSelect={(category) => patch({ category, subcategory: undefined })}
          />

          <div className="grid gap-6 lg:grid-cols-[296px_minmax(0,1fr)] lg:gap-8">
            <PartFilterPanel
              state={state}
              onChange={update}
              className="hidden self-start lg:flex"
            />

            <div ref={resultsRef} className="flex min-w-0 scroll-mt-24 flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-h2 text-ink">
                    {vehicleComplete
                      ? t('parts.list.resultsFor', { vehicle: vehicleName })
                      : t('parts.list.allParts')}
                  </h2>
                  <p className="text-small text-muted tabular-nums" aria-live="polite">
                    {results.data ? t('parts.list.count', { count: total }) : ' '}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <PartFilterSheet state={state} onChange={update} trigger={filterButton} />
                  <SortSelect
                    kind="part"
                    value={state.sort}
                    onValueChange={(sort) => patch({ sort })}
                    className="hidden md:flex"
                  />
                  <ViewToggle
                    value={view}
                    onValueChange={(next) => update({ ...state, view: next })}
                    className="hidden md:flex"
                  />
                </div>
              </div>

              {chips.length > 0 ? (
                <ActiveFilterChips
                  chips={chips}
                  onRemove={(chip) => update(removePartFilter(state, chip))}
                  onClearAll={resetFilters}
                />
              ) : null}

              {body}

              {results.data ? (
                <ResultsPagination
                  className="mt-4"
                  page={page}
                  pageSize={results.data.meta.pageSize || PAGE_SIZE}
                  total={total}
                  onPageChange={goToPage}
                />
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
