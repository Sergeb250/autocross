import { usePageTitle } from '@/lib/use-page-title'
import { useCarCount, usePartCount } from '@/services/queries'
import { HomeHeader } from '../components/home/home-header'
import { HomeHero } from '../components/home/home-hero'
import {
  FeaturedListings,
  NewArrivals,
  PopularParts,
  RecentlyViewed,
  VerifiedSellers,
} from '../components/home/home-rows'
import {
  BudgetShortcuts,
  MakeGrid,
  SafetyCard,
  SellCard,
  ShopByVehicleCard,
} from '../components/home/home-sections'

/**
 * / Home (BRIEF §9, D-021): a white hero with the structured search and the featured car, then
 * budget shortcuts, featured listings, browse by make, new arrivals with make chips, popular
 * parts, shop parts by vehicle next to "Selling a car or parts?", verified sellers (linking to
 * /sellers), buy-safely tips (linking to /safety) and recently viewed. Every number is live.
 */
export default function HomePage() {
  usePageTitle(null)
  const carCount = useCarCount({})
  const partCount = usePartCount({})

  return (
    <main id="main" className="pb-16 md:pb-24">
      <HomeHeader />
      <HomeHero />
      <div className="container-app flex flex-col gap-16 md:gap-24">
        <BudgetShortcuts />
        <FeaturedListings />
        <MakeGrid />
        <NewArrivals />
        <PopularParts />
        <div className="grid gap-6 lg:grid-cols-2">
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
