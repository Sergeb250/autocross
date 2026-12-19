import { CarIcon, MapPinIcon, PackageIcon } from 'lucide-react'
import * as React from 'react'
import { Link } from 'react-router'
import { ResultsSkeleton } from '@/components/data'
import { Chip } from '@/components/filters'
import { CarCard, PartCard, Rating, SellerAvatar } from '@/components/listing'
import { Skeleton } from '@/components/ui/skeleton'
import { useT } from '@/lib/i18n'
import { carSearchString } from '@/lib/search-params'
import { cn } from '@/lib/utils'
import {
  useFeaturedCars,
  useMakes,
  useNewArrivals,
  usePopularParts,
  useRecentlyViewed,
  useVerifiedSellers,
} from '@/services/queries'
import type { SellerStripItem } from '@/services/types'
import { Rail, SectionHeading, SeeAllLink } from '../rail'
import { FeaturedCarousel } from './featured-carousel'

const CAR_ITEM = 'w-[84%] max-w-[320px] sm:w-[300px] lg:w-[calc((100%-72px)/4)] lg:max-w-none'
const PART_ITEM = 'w-[78%] max-w-[300px] sm:w-[280px] lg:w-[calc((100%-72px)/4)] lg:max-w-none'

function RailSkeleton({ count = 4, className }: { count?: number; className?: string }) {
  return (
    <div className="-mx-4 flex gap-4 overflow-hidden px-4 md:mx-0 md:gap-6 md:px-0">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={cn('flex shrink-0 flex-col gap-3', CAR_ITEM, className)}>
          <Skeleton className="aspect-[4/3] w-full rounded-card" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      ))}
    </div>
  )
}

/**
 * Featured listings: a three-column grid of CarCards from 1024px, the FeaturedCard carousel on
 * phones and tablets (ref 03, left phone).
 */
export function FeaturedListings({ className }: { className?: string }) {
  const t = useT()
  const featured = useFeaturedCars(6)
  const cars = featured.data ?? []
  if (!featured.isPending && cars.length === 0) return null

  return (
    <section aria-labelledby="home-featured" className={className}>
      <SectionHeading
        id="home-featured"
        eyebrow={
          featured.data
            ? t('discovery.home.featured.eyebrow', { count: cars.length })
            : t('discovery.home.featured.title')
        }
        title={t('discovery.home.featured.gridTitle')}
        description={t('discovery.home.featured.body')}
        action={<SeeAllLink to={`/cars${carSearchString({ featuredOnly: true })}`} />}
      />
      <div className="lg:hidden">
        <FeaturedCarousel cars={cars} loading={featured.isPending} />
      </div>
      <div className="hidden lg:block">
        {featured.isPending ? (
          <ResultsSkeleton kind="car" variant="grid" count={3} className="lg:grid-cols-3" />
        ) : (
          <ul className="grid grid-cols-3 gap-6">
            {cars.map((car, index) => (
              <li key={car.id} className="flex min-w-0">
                <CarCard car={car} variant="grid" priority={index < 3} className="w-full" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

/** "New arrivals": make chips filter a horizontal row of CarCards (newest first). */
export function NewArrivals({ className }: { className?: string }) {
  const t = useT()
  const [make, setMake] = React.useState<string>()
  const makes = useMakes({ withListingsOnly: true })
  const arrivals = useNewArrivals({ make, limit: 12 })
  const top = [...(makes.data ?? [])].sort((a, b) => b.count - a.count).slice(0, 6)

  return (
    <section aria-labelledby="home-new" className={className}>
      <SectionHeading
        id="home-new"
        title={t('discovery.home.newArrivals')}
        description={t('discovery.home.newArrivalsBody')}
        action={<SeeAllLink to={make ? `/cars${carSearchString({ make })}` : '/cars'} />}
      />
      <div
        role="group"
        aria-label={t('filters.make')}
        className="-mx-4 mb-5 no-scrollbar flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0"
      >
        <Chip size="sm" active={!make} onClick={() => setMake(undefined)}>
          {t('common.all')}
        </Chip>
        {top.map((m) => (
          <Chip
            key={m.id}
            size="sm"
            active={make === m.slug}
            count={m.count}
            onClick={() => setMake(make === m.slug ? undefined : m.slug)}
          >
            {m.name}
          </Chip>
        ))}
      </div>
      {arrivals.isPending ? (
        <RailSkeleton />
      ) : (
        <div
          className={cn(
            'transition-opacity duration-200',
            arrivals.isPlaceholderData && 'opacity-60',
          )}
        >
          <Rail label={t('discovery.home.newArrivals')} itemClassName={CAR_ITEM}>
            {(arrivals.data ?? []).map((car) => (
              <CarCard key={car.id} car={car} variant="grid" className="w-full" />
            ))}
          </Rail>
        </div>
      )}
    </section>
  )
}

/** "Popular parts": the most viewed parts, PartCards in a row. */
export function PopularParts({ className }: { className?: string }) {
  const t = useT()
  const parts = usePopularParts(10)
  if (!parts.isPending && (parts.data ?? []).length === 0) return null
  return (
    <section aria-labelledby="home-parts" className={className}>
      <SectionHeading
        id="home-parts"
        title={t('discovery.home.popularParts')}
        description={t('discovery.home.popularPartsBody')}
        action={<SeeAllLink to="/parts" />}
      />
      {parts.isPending ? (
        <RailSkeleton count={4} />
      ) : (
        <Rail label={t('discovery.home.popularParts')} itemClassName={PART_ITEM}>
          {(parts.data ?? []).map((part) => (
            <PartCard key={part.id} part={part} variant="grid" className="w-full" />
          ))}
        </Rail>
      )}
    </section>
  )
}

/** One verified seller: avatar with the seal, name, type, rating, district and live counts. */
function SellerTile({ seller }: { seller: SellerStripItem }) {
  const t = useT()
  const icon = 'size-4 shrink-0 text-gray-400'
  return (
    <article className="group/seller relative flex w-full flex-col gap-4 rounded-card border border-line bg-surface p-5 shadow-xs transition-shadow duration-150 ease-out hover:shadow-md has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-focus-ring">
      <div className="flex min-w-0 items-center gap-3">
        <SellerAvatar seller={seller} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-md font-semibold text-ink">
            <Link
              to={`/sellers/${seller.slug}`}
              className='outline-none after:absolute after:inset-0 after:content-[""]'
            >
              {seller.name}
            </Link>
          </h3>
          <p className="truncate text-sm text-ink-3">
            {seller.businessType
              ? t(`enums.businessType.${seller.businessType}`)
              : t('listing.seller.privateSeller')}
          </p>
        </div>
      </div>
      <Rating rating={seller.rating} />
      <ul className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-4 text-sm text-ink-2">
        {seller.district ? (
          <li className="inline-flex items-center gap-1.5">
            <MapPinIcon aria-hidden="true" className={icon} strokeWidth={1.75} />
            {seller.district}
          </li>
        ) : null}
        {seller.activeCars > 0 ? (
          <li className="inline-flex items-center gap-1.5 tabular-nums">
            <CarIcon aria-hidden="true" className={icon} strokeWidth={1.75} />
            {t('discovery.home.carsCount', { count: seller.activeCars })}
          </li>
        ) : null}
        {seller.activeParts > 0 ? (
          <li className="inline-flex items-center gap-1.5 tabular-nums">
            <PackageIcon aria-hidden="true" className={icon} strokeWidth={1.75} />
            {t('discovery.home.partsCount', { count: seller.activeParts })}
          </li>
        ) : null}
      </ul>
    </article>
  )
}

/** Verified sellers strip: the most active verified businesses, with a link to /sellers. */
export function VerifiedSellers({ className }: { className?: string }) {
  const t = useT()
  const sellers = useVerifiedSellers(8)
  if (!sellers.isPending && (sellers.data ?? []).length === 0) return null

  return (
    <section aria-labelledby="home-sellers" className={className}>
      <SectionHeading
        id="home-sellers"
        title={t('discovery.home.verifiedSellers')}
        description={t('discovery.home.verifiedSellersBody')}
        action={<SeeAllLink to="/sellers">{t('discovery.home.allSellers')}</SeeAllLink>}
      />
      {sellers.isPending ? (
        <RailSkeleton count={4} />
      ) : (
        <Rail label={t('discovery.home.verifiedSellers')} itemClassName={PART_ITEM}>
          {(sellers.data ?? []).map((seller) => (
            <SellerTile key={seller.id} seller={seller} />
          ))}
        </Rail>
      )}
    </section>
  )
}

/** Recently viewed cars and parts (hidden until something was opened). */
export function RecentlyViewed({ className }: { className?: string }) {
  const t = useT()
  const recent = useRecentlyViewed(12)
  const items = recent.data ?? []
  if (items.length === 0) return null
  return (
    <section aria-labelledby="home-recent" className={className}>
      <SectionHeading
        id="home-recent"
        title={t('discovery.home.recentlyViewed')}
        description={t('discovery.home.recentlyViewedBody')}
      />
      <Rail label={t('discovery.home.recentlyViewed')} itemClassName={CAR_ITEM}>
        {items.map(({ listing: item }) =>
          item.listingType === 'car' ? (
            <CarCard
              key={`c-${item.listing.id}`}
              car={item.listing}
              variant="grid"
              className="w-full"
            />
          ) : (
            <PartCard
              key={`p-${item.listing.id}`}
              part={item.listing}
              variant="grid"
              className="w-full"
            />
          ),
        )}
      </Rail>
    </section>
  )
}
