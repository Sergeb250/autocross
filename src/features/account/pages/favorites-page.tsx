import type * as React from 'react'
import { CarFrontIcon, HeartIcon, WrenchIcon } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { ResultsSkeleton } from '@/components/data'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { WishlistCard } from '@/components/listing'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { useFavorites } from '@/services/queries'
import type { FavoriteView } from '@/services/types'
import { useAppStore } from '@/store/app-store'
import type { ListingType } from '@/types'
import { AccountPageShell, SignInPrompt } from '../components/page-shell'

const GRID = 'grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3'

/** /favorites: WishlistCards (ref 02) in Cars | Spare parts tabs. */
export default function FavoritesPage() {
  const t = useT()
  usePageTitle(t('account.meta.favorites'))
  const role = useAppStore((s) => s.session.role)

  return (
    <AccountPageShell
      title={t('account.favorites.title')}
      description={t('account.favorites.intro')}
    >
      {role === 'visitor' ? (
        <SignInPrompt
          icon={HeartIcon}
          intent="favorite"
          title={t('account.favorites.visitorTitle')}
          body={t('account.favorites.visitorBody')}
          className="mt-2"
        />
      ) : (
        <FavoritesContent />
      )}
    </AccountPageShell>
  )
}

function FavoritesContent() {
  const t = useT()
  const [params, setParams] = useSearchParams()
  const tab: ListingType = params.get('tab') === 'parts' ? 'part' : 'car'
  const favorites = useFavorites()
  const items = favorites.data ?? []
  const cars = items.filter((f) => f.listingType === 'car')
  const parts = items.filter((f) => f.listingType === 'part')

  const setTab = (value: string) => {
    const next = new URLSearchParams(params)
    if (value === 'part') next.set('tab', 'parts')
    else next.delete('tab')
    setParams(next, { replace: true })
  }

  return (
    <Tabs value={tab} onValueChange={setTab} className="gap-5 pt-2 md:pt-0">
      <div className="flex items-center justify-between gap-4">
        <TabsList aria-label={t('account.favorites.tabsLabel')} className="w-full sm:w-auto">
          <TabsTrigger value="car">
            {t('nav.cars')}
            {favorites.isSuccess ? <Count value={cars.length} /> : null}
          </TabsTrigger>
          <TabsTrigger value="part">
            {t('nav.parts')}
            {favorites.isSuccess ? <Count value={parts.length} /> : null}
          </TabsTrigger>
        </TabsList>
        {favorites.isSuccess ? (
          <p className="hidden text-small text-muted sm:block">
            {t('account.favorites.count', { count: items.length })}
          </p>
        ) : null}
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
  return <span className="text-small font-semibold text-muted tabular-nums">{value}</span>
}

function FavoriteGrid({ items, empty }: { items: FavoriteView[]; empty: React.ReactNode }) {
  if (items.length === 0) return <>{empty}</>
  return (
    <ul className={GRID}>
      {items.map((favorite, index) => (
        <li key={`${favorite.listingType}:${favorite.listingId}`} className="flex">
          <WishlistCard item={favorite.listing} priority={index < 2} className="flex-1" />
        </li>
      ))}
    </ul>
  )
}
