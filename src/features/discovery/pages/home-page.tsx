import { useFormat, useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { CarCard } from '@/components/listing'
import { ResultsSkeleton } from '@/components/data'
import { useCarCount, useCarSearch, useFeaturedCars, usePartCount } from '@/services/queries'
import { FeaturedCarousel } from '../components/home/featured-carousel'
import { HeroSearchPanel } from '../components/home/hero-search-panel'
import { HomeHeader } from '../components/home/home-header'
import {
  BodyTypeTiles,
  NewArrivals,
  PopularParts,
  RecentlyViewed,
  VerifiedSellers,
} from '../components/home/home-rows'
import { HomeSearch } from '../components/home/home-search'
import {
  BodyTypeChips,
  MakeGrid,
  SafetyCard,
  SellCard,
  ShopByVehicleCard,
} from '../components/home/home-sections'
import { SectionHeading, SeeAllLink } from '../components/rail'

const ALL_CARS = { pageSize: 60 } as const

/**
 * Home (BRIEF §9). Phones follow ref 01/03: header, headline, search with scope, body types, the
 * FeaturedCard carousel, makes, new arrivals and the rest as rows. Desktop opens on a split hero
 * (structured search with a live count | featured car stage on the warm glow).
 */
export default function HomePage() {
  const t = useT()
  const format = useFormat()
  usePageTitle(null)

  const featured = useFeaturedCars(6)
  const all = useCarSearch(ALL_CARS)
  const carCount = useCarCount({})
  const partCount = usePartCount({})
  const featuredCars = featured.data ?? []

  return (
    <main id="main" className="pb-10">
      <HomeHeader />

      {/* hero */}
      <section aria-labelledby="home-title" className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-glow" />
        <div className="relative container-app grid gap-8 pt-3 pb-8 md:pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-12 lg:pt-14 lg:pb-16">
          <div className="min-w-0">
            {carCount.data !== undefined && partCount.data !== undefined ? (
              <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-small font-semibold text-ink-2 shadow-card tabular-nums">
                <span aria-hidden className="size-1.5 rounded-full bg-gold" />
                {t('discovery.home.liveNow', {
                  cars: format.number(carCount.data),
                  parts: format.number(partCount.data),
                })}
              </p>
            ) : null}
            <h1 id="home-title" className="max-w-[16ch] text-display-responsive text-ink lg:text-[56px] lg:leading-[60px]">
              {t('discovery.home.headline')}
            </h1>
            <p className="mt-3 text-body text-muted md:text-h3 md:font-medium">
              {t('discovery.home.subline')}
            </p>
            <HomeSearch className="mt-6 max-w-[620px] lg:hidden" />
            <HeroSearchPanel className="mt-8 hidden max-w-[560px] lg:block" />
            <BodyTypeChips className="mt-5 lg:mt-6" />
          </div>

          {/* phones and tablets: carousel; desktop: featured stage on the glow */}
          <div className="min-w-0">
            <div className="mb-3 flex items-end justify-between lg:hidden">
              <h2 className="text-h2 text-ink">{t('discovery.home.featured.title')}</h2>
              <SeeAllLink to="/cars?featured=1" />
            </div>
            <FeaturedCarousel
              cars={featuredCars}
              loading={featured.isPending}
              className="lg:hidden"
            />
            <FeaturedCarousel
              cars={featuredCars}
              loading={featured.isPending}
              size="hero"
              className="hidden lg:block"
            />
          </div>
        </div>
      </section>

      <div className="container-app flex flex-col gap-12 md:gap-16">
        {/* desktop featured grid */}
        <section aria-labelledby="home-featured-grid" className="hidden lg:block">
          <SectionHeading
            id="home-featured-grid"
            eyebrow={t('discovery.home.featured.eyebrow', { count: featuredCars.length })}
            title={t('discovery.home.featured.gridTitle')}
            action={<SeeAllLink to="/cars?featured=1" />}
          />
          {featured.isPending ? (
            <ResultsSkeleton kind="car" variant="grid" count={3} />
          ) : (
            <ul className="grid grid-cols-3 gap-5">
              {featuredCars.map((car) => (
                <li key={car.id} className="flex">
                  <CarCard car={car} variant="grid" className="w-full" />
                </li>
              ))}
            </ul>
          )}
        </section>

        <MakeGrid className="md:hidden" />
        <MakeGrid columns={8} className="hidden md:block" />

        <NewArrivals />

        <BodyTypeTiles cars={all.data?.data ?? []} loading={all.isPending} />

        <PopularParts />

        <div className="grid gap-4 md:gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <ShopByVehicleCard />
          <SellCard carCount={carCount.data} partCount={partCount.data} />
        </div>

        <VerifiedSellers />

        <SafetyCard />

        <RecentlyViewed />
      </div>
    </main>
  )
}
