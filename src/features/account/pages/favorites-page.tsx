import { CarFrontIcon, HeartIcon, WrenchIcon } from 'lucide-react'
import * as React from 'react'
import { Link, useSearchParams } from 'react-router'
import { FilterSelect, ResultsSkeleton } from '@/components/data'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { coverMedia, StatusChip, WishlistCard } from '@/components/listing'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useFormat, useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { useFavorites, useMediaSrc, usePublicSettings } from '@/services/queries'
import type { FavoriteView } from '@/services/types'
import { useAppStore } from '@/store/app-store'
import type { ListingType, Money } from '@/types'
import { effectivePrice } from '../lib/listing-label'
import { AccountPageShell, SignInPrompt } from '../components/page-shell'

const GRID = 'grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 xl:grid-cols-3'
const SORTS = ['recent', 'oldest', 'priceAsc', 'priceDesc'] as const
type Sort = (typeof SORTS)[number]

/** /account/favorites: WishlistCards (ref 02) in Cars | Spare parts tabs, with a sort. */
export default function FavoritesPage() {
  const t = useT()
  usePageTitle(t('shell.accountNav.favorites'))
  const role = useAppStore((s) => s.session.role)

  return (
    <AccountPageShell
      title={t('shell.accountNav.favorites')}
      description={t('account.favorites.intro')}
    >
      {role === 'visitor' ? (
        <SignInPrompt
          icon={HeartIcon}
          intent="favorite"
          title={t('account.favorites.visitorTitle')}
          body={t('account.favorites.visitorBody')}
        />
      ) : (
        <FavoritesContent />
      )}
    </AccountPageShell>
  )
}

/** Price in RWF for sorting across currencies (demo exchange rate, DECISIONS D-014). */
function comparable(price: Money, fxRwfPerUsd: number): number {
  return price.currency === 'USD' ? (price.amountMinor / 100) * fxRwfPerUsd : price.amountMinor
}

function FavoritesContent() {
  const t = useT()
  const [params, setParams] = useSearchParams()
  const tab: ListingType = params.get('tab') === 'parts' ? 'part' : 'car'
  const sortParam = params.get('sort')
  const sort: Sort = SORTS.find((s) => s === sortParam) ?? 'recent'
  const favorites = useFavorites()
  const settings = usePublicSettings()
  const fx = settings.data?.fxRwfPerUsd ?? 1450

  const sorted = React.useMemo(() => {
    const items = [...(favorites.data ?? [])]
    if (sort === 'oldest') items.reverse()
    if (sort === 'priceAsc' || sort === 'priceDesc') {
      const dir = sort === 'priceAsc' ? 1 : -1
      items.sort(
        (a, b) =>
          dir *
          (comparable(effectivePrice(a.listing), fx) - comparable(effectivePrice(b.listing), fx)),
      )
    }
    return items
  }, [favorites.data, sort, fx])
  const cars = sorted.filter((f) => f.listingType === 'car')
  const parts = sorted.filter((f) => f.listingType === 'part')

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => setParam('tab', value === 'part' ? 'parts' : null)}
      className="gap-6"
    >
      <div className="flex min-w-0 flex-col gap-4">
        <TabsList
          variant="underline"
          aria-label={t('account.favorites.tabsLabel')}
          className="w-full"
        >
          <TabsTrigger value="car">
            {t('nav.cars')}
            {favorites.isSuccess ? <Count value={cars.length} /> : null}
          </TabsTrigger>
          <TabsTrigger value="part">
            {t('nav.parts')}
            {favorites.isSuccess ? <Count value={parts.length} /> : null}
          </TabsTrigger>
        </TabsList>
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-3" aria-live="polite">
            {favorites.isSuccess
              ? t('account.favorites.count', { count: tab === 'car' ? cars.length : parts.length })
              : null}
          </p>
          <FilterSelect
            label={t('account.favorites.sort.label')}
            value={sort}
            onChange={(value) => setParam('sort', value === 'recent' ? null : value)}
            options={SORTS.map((value) => ({ value, label: t(`account.favorites.sort.${value}`) }))}
            className="w-full sm:w-auto"
          />
        </div>
      </div>

      {favorites.isPending ? (
        <ResultsSkeleton kind="wishlist" count={3} layout={false} className={GRID} />
      ) : favorites.isError ? (
        <ErrorState onRetry={() => favorites.refetch()} retrying={favorites.isFetching} />
      ) : (
        <>
          <TabsContent value="car">
            <FavoriteGrid
              items={cars}
              empty={
                <EmptyState
                  icon={CarFrontIcon}
                  title={t('account.favorites.emptyCarsTitle')}
                  body={t('account.favorites.emptyCarsBody')}
                  actions={
                    <Button asChild>
                      <Link to="/cars">{t('account.favorites.browseCars')}</Link>
                    </Button>
                  }
                />
              }
            />
          </TabsContent>
          <TabsContent value="part">
            <FavoriteGrid
              items={parts}
              empty={
                <EmptyState
                  icon={WrenchIcon}
                  title={t('account.favorites.emptyPartsTitle')}
                  body={t('account.favorites.emptyPartsBody')}
                  actions={
                    <Button asChild>
                      <Link to="/parts">{t('account.favorites.browseParts')}</Link>
                    </Button>
                  }
                />
              }
            />
          </TabsContent>
        </>
      )}
    </Tabs>
  )
}

function Count({ value }: { value: number }) {
  const format = useFormat()
  return (
    <Badge variant="gray" size="sm" className="tabular-nums">
      {format.number(value)}
    </Badge>
  )
}

function FavoriteGrid({ items, empty }: { items: FavoriteView[]; empty: React.ReactNode }) {
  if (items.length === 0) return <>{empty}</>
  return (
    <ul className={GRID}>
      {items.map((favorite, index) => (
        <li
          key={`${favorite.listingType}:${favorite.listingId}`}
          className="flex min-w-0 flex-col gap-2"
        >
          <FavoriteCard favorite={favorite} priority={index < 2} />
        </li>
      ))}
    </ul>
  )
}

/** WishlistCard with seller uploads resolved, and the status when it is no longer for sale. */
function FavoriteCard({ favorite, priority }: { favorite: FavoriteView; priority: boolean }) {
  const t = useT()
  const cover = coverMedia(favorite.listing.listing.media)
  const { src } = useMediaSrc(cover)
  const status = favorite.listing.listing.status
  return (
    <>
      <WishlistCard
        item={favorite.listing}
        priority={priority}
        resolveSrc={() => src}
        className="flex-1"
      />
      {status !== 'published' ? (
        <p className="flex flex-wrap items-center gap-2 text-sm text-ink-3">
          <StatusChip status={status} />
          {t('account.favorites.unavailable')}
        </p>
      ) : null}
    </>
  )
}
