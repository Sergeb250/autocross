import { CarIcon, MapPinIcon, PackageIcon } from 'lucide-react'
import * as React from 'react'
import { Link } from 'react-router'
import { Chip } from '@/components/filters'
import { CarCard, PartCard, Rating, VerifiedBadge, coverMedia } from '@/components/listing'
import { ListingImage } from '@/components/media'
import { Skeleton } from '@/components/ui/skeleton'
import { useFormat, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import {
  useMakes,
  useNewArrivals,
  usePopularParts,
  useRecentlyViewed,
  useVerifiedSellers,
} from '@/services/queries'
import type { CarView } from '@/services/types'
import type { BodyType } from '@/types'
import { Rail, SectionHeading, SeeAllLink } from '../rail'

const CAR_ITEM = 'w-[82%] max-w-[320px] sm:w-[300px] lg:w-[calc((100%-60px)/4)] lg:max-w-none'

function RailSkeleton({ count = 4, className }: { count?: number; className?: string }) {
  return (
    <div className="-mx-5 flex gap-3 overflow-hidden px-5 md:mx-0 md:gap-5 md:px-0">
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
        action={<SeeAllLink to={make ? `/cars?make=${make}` : '/cars'} />}
      />
      <div
        role="group"
        aria-label={t('filters.make')}
        className="no-scrollbar -mx-5 mb-4 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0"
      >
        <Chip active={!make} aria-pressed={!make} onClick={() => setMake(undefined)}>
          {t('common.all')}
        </Chip>
        {top.map((m) => (
          <Chip
            key={m.id}
            active={make === m.slug}
            aria-pressed={make === m.slug}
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
        <div className={cn('transition-opacity duration-200', arrivals.isPlaceholderData && 'opacity-60')}>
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

/** "Popular parts": the most viewed parts, PartCard grid variant in a row. */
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
        <Rail
          label={t('discovery.home.popularParts')}
          itemClassName="w-[80%] max-w-[300px] sm:w-[280px] lg:w-[calc((100%-60px)/4)] lg:max-w-none"
        >
          {(parts.data ?? []).map((part) => (
            <PartCard key={part.id} part={part} variant="grid" className="w-full" />
          ))}
        </Rail>
      )}
    </section>
  )
}

/** Verified sellers strip: monogram, name, district, rating and live listing counts. */
export function VerifiedSellers({ className }: { className?: string }) {
  const t = useT()
  const sellers = useVerifiedSellers(10)
  if (!sellers.isPending && (sellers.data ?? []).length === 0) return null

  return (
    <section aria-labelledby="home-sellers" className={className}>
      <SectionHeading
        id="home-sellers"
        title={t('discovery.home.verifiedSellers')}
        description={t('discovery.home.verifiedSellersBody')}
      />
      {sellers.isPending ? (
        <RailSkeleton count={4} />
      ) : (
        <Rail
          label={t('discovery.home.verifiedSellers')}
          itemClassName="w-[76%] max-w-[300px] sm:w-[280px] lg:w-[calc((100%-60px)/4)] lg:max-w-none"
        >
          {(sellers.data ?? []).map((seller) => (
            <article
              key={seller.id}
              className="group/seller relative flex w-full flex-col gap-4 rounded-card border border-line bg-surface p-5 shadow-card transition-shadow duration-200 ease-out hover:shadow-float has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-gold"
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="flex size-13 shrink-0 items-center justify-center rounded-full border border-gold bg-gold-soft text-h3 font-extrabold tracking-wordmark text-gold-ink"
                >
                  {seller.monogram}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="flex items-center gap-1.5 text-body font-bold text-ink">
                    <Link
                      to={`/sellers/${seller.slug}`}
                      className='truncate outline-none after:absolute after:inset-0 after:content-[""]'
                    >
                      {seller.name}
                    </Link>
                    <span className="relative z-10">
                      <VerifiedBadge verification={seller.verification} variant="icon" />
                    </span>
                  </h3>
                  <p className="truncate text-small text-muted">
                    {seller.businessType
                      ? t(`enums.businessType.${seller.businessType}`)
                      : t('listing.seller.privateSeller')}
                  </p>
                </div>
              </div>
              <Rating rating={seller.rating} size="sm" />
              <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-3 text-small text-ink-2">
                {seller.district ? (
                  <span className="inline-flex items-center gap-1">
                    <MapPinIcon aria-hidden className="size-4 text-muted" strokeWidth={1.75} />
                    {seller.district}
                  </span>
                ) : null}
                {seller.activeCars > 0 ? (
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <CarIcon aria-hidden className="size-4 text-muted" strokeWidth={1.75} />
                    {t('discovery.home.carsCount', { count: seller.activeCars })}
                  </span>
                ) : null}
                {seller.activeParts > 0 ? (
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <PackageIcon aria-hidden className="size-4 text-muted" strokeWidth={1.75} />
                    {t('discovery.home.partsCount', { count: seller.activeParts })}
                  </span>
                ) : null}
              </div>
            </article>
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
      <SectionHeading id="home-recent" title={t('discovery.home.recentlyViewed')} />
      <Rail label={t('discovery.home.recentlyViewed')} itemClassName={CAR_ITEM}>
        {items.map(({ listing: item }) =>
          item.listingType === 'car' ? (
            <CarCard key={`c-${item.listing.id}`} car={item.listing} variant="grid" className="w-full" />
          ) : (
            <PartCard key={`p-${item.listing.id}`} part={item.listing} variant="grid" className="w-full" />
          ),
        )}
      </Rail>
    </section>
  )
}

/**
 * "Shop by body type": one real photo per body type (the newest car of that type) with its live
 * count. Built from the full car list, so every number is computed from the data.
 */
export function BodyTypeTiles({
  cars,
  loading,
  className,
}: {
  cars: readonly CarView[]
  loading?: boolean
  className?: string
}) {
  const t = useT()
  const format = useFormat()
  const groups = React.useMemo(() => {
    const map = new Map<BodyType, CarView[]>()
    for (const car of cars) map.set(car.bodyType, [...(map.get(car.bodyType) ?? []), car])
    return [...map.entries()]
      .map(([body, list]) => {
        const sorted = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        const prices = list.map((c) => c.price).filter((p) => p.currency === 'RWF')
        const from = prices.length
          ? prices.reduce((min, p) => (p.amountMinor < min.amountMinor ? p : min))
          : undefined
        return { body, count: list.length, cover: sorted.find((c) => c.media.length > 0), from }
      })
      .sort((a, b) => b.count - a.count)
  }, [cars])

  const shown = groups.slice(0, 5)
  if (!loading && groups.length === 0) return null

  return (
    <section aria-labelledby="home-body" className={className}>
      <SectionHeading id="home-body" title={t('discovery.home.shopByBody')} />
      {loading ? (
        <RailSkeleton count={4} />
      ) : (
        <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-(--body-cols) md:gap-5 md:overflow-visible md:px-0"
          style={{ '--body-cols': `repeat(${shown.length + 1}, minmax(0, 1fr))` } as React.CSSProperties}
        >
          {shown.map(({ body, count, cover, from }, index) => {
            const media = cover ? coverMedia(cover.media) : undefined
            return (
              <li
                key={body}
                className={cn(
                  'w-[64%] max-w-[260px] shrink-0 snap-start md:w-auto md:max-w-none',
                  index === 0 && 'md:col-span-2',
                )}
              >
                <Link
                  to={`/cars?body=${body}`}
                  className="group/body flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-shadow duration-200 ease-out hover:shadow-float"
                >
                  <div className={cn('relative', index === 0 && 'md:flex-1')}>
                    <ListingImage
                    media={media}
                    alt=""
                    sizes={index === 0 ? '(min-width: 768px) 640px, 64vw' : '(min-width: 768px) 320px, 64vw'}
                    fallback={{ label: t(`enums.body.${body}`) }}
                    className={cn('aspect-[4/3] w-full', index === 0 && 'md:absolute md:inset-0 md:aspect-auto md:h-full')}
                    imgClassName="transition-transform duration-250 ease-out motion-safe:group-hover/body:scale-[1.03]"
                  />
                  </div>
                  <div className="flex items-end justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className={cn('text-ink', index === 0 ? 'text-h2' : 'text-h3')}>
                        {t(`enums.body.${body}`)}
                      </p>
                      {from ? (
                        <p className="truncate text-small text-muted tabular-nums">
                          {t('discovery.home.fromPrice', {
                            price: format.money(from, { compact: true }),
                          })}
                        </p>
                      ) : null}
                    </div>
                    <span className="shrink-0 rounded-full border border-line bg-surface-2 px-3 py-1 text-small font-bold text-ink-2 tabular-nums">
                      {t('discovery.home.carsCount', { count })}
                    </span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
