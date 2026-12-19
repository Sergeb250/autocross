import { StoreIcon } from 'lucide-react'
import { useDeferredValue } from 'react'
import { useSearchParams } from 'react-router'
import { FilterSelect, SearchField } from '@/components/data'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { ResultsPagination } from '@/components/filters/results-pagination'
import { SellerCard } from '@/components/listing/seller-card'
import { PageHeader } from '@/components/shell/page-header'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { useDistricts, useSellerDirectory } from '@/services/queries'

const TYPES = ['individual', 'dealer', 'parts_shop', 'wholesaler'] as const
const SORTS = ['listings', 'rating', 'name', 'newest'] as const
export default function SellersPage() {
  const t = useT()
  const title = t('parts.directory.title')
  usePageTitle(title)
  const [params, setParams] = useSearchParams()
  const q = (params.get('q') ?? '').slice(0, 80)
  const type = TYPES.find((x) => x === params.get('type'))
  const sort = SORTS.find((x) => x === params.get('sort')) ?? 'listings'
  const district = params.get('district')?.slice(0, 60) || undefined
  const verified = params.get('verified') === '1'
  const page = Math.max(1, Math.min(10000, Math.floor(Number(params.get('page')) || 1)))
  const districts = useDistricts()
  const results = useSellerDirectory({
    q: useDeferredValue(q),
    type,
    sort,
    district,
    verified,
    page,
  })
  function filter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value === 'all' || !value) next.delete(key)
    else next.set(key, value)
    next.delete('page')
    setParams(next, { replace: key === 'q', preventScrollReset: true })
  }
  const clear = (
    <Button variant="secondary" size="sm" onClick={() => setParams({})}>
      {t('common.clearAll')}
    </Button>
  )
  return (
    <main id="main" className="container-app min-w-0 flex-1 pb-12">
      <PageHeader showOnMobile title={title} description={t('parts.directory.intro')} />
      <div className="flex flex-wrap items-center gap-3">
        <SearchField
          label={t('parts.directory.search')}
          value={q}
          onChange={(v) => filter('q', v.slice(0, 80))}
        />
        <FilterSelect
          hideLabel
          label={t('parts.directory.type')}
          value={type ?? 'all'}
          onChange={(v) => filter('type', v)}
          options={[
            { value: 'all', label: t('parts.directory.allTypes') },
            ...TYPES.map((v) => ({
              value: v,
              label:
                v === 'individual'
                  ? t('listing.seller.privateSeller')
                  : t(`enums.businessType.${v}`),
            })),
          ]}
        />
        <FilterSelect
          hideLabel
          label={t('common.district')}
          value={district ?? 'all'}
          onChange={(v) => filter('district', v)}
          options={[
            { value: 'all', label: t('parts.directory.districts') },
            ...(districts.data ?? []).map((d) => ({ value: d.slug, label: d.name })),
          ]}
        />
        <FilterSelect
          label={t('common.sort')}
          value={sort}
          onChange={(v) => filter('sort', v)}
          options={SORTS.map((v) => ({ value: v, label: t(`parts.directory.${v}`) }))}
        />
        <label className="flex items-center gap-2 text-sm font-medium">
          <Switch checked={verified} onCheckedChange={(v) => filter('verified', v ? '1' : '')} />
          {t('parts.directory.verified')}
        </label>
        {params.size > 0 && clear}
      </div>
      <div aria-busy={results.isFetching} className="mt-6 flex flex-col gap-5">
        {results.isPending ? (
          <div
            role="status"
            aria-label={t('common.loading')}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-56 rounded-card" />
            ))}
          </div>
        ) : results.isError ? (
          <ErrorState onRetry={() => results.refetch()} retrying={results.isFetching} />
        ) : results.data.data.length === 0 ? (
          <EmptyState
            title={t('parts.directory.empty')}
            body={t('parts.directory.tryAgain')}
            icon={StoreIcon}
            actions={clear}
          />
        ) : (
          <>
            <h2 aria-live="polite" className="text-lg font-semibold">
              {t('common.results', { count: results.data.meta.total })}
            </h2>
            <div className="grid min-w-0 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {results.data.data.map((s) => (
                <SellerCard
                  key={s.id}
                  seller={s}
                  variant="compact"
                  activeListings={s.activeCars + s.activeParts}
                />
              ))}
            </div>
            <ResultsPagination
              {...results.data.meta}
              hrefFor={(n) => {
                const next = new URLSearchParams(params)
                next.set('page', String(n))
                return '/sellers?' + next.toString()
              }}
            />
          </>
        )}
      </div>
    </main>
  )
}
