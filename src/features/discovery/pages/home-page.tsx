import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { HomeHeader } from '../components/home/home-header'
import { HomeSearch } from '../components/home/home-search'
import {
  BodyTypeChips,
  MakeGrid,
  SafetyCard,
  SellCard,
  ShopByVehicleCard,
} from '../components/home/home-sections'

/**
 * Home (BRIEF §9). This version needs no listing data: hero, search with scope, body types,
 * makes, shop by vehicle, selling and buying safely. Workstream A adds the data sections
 * (featured carousel, new arrivals, popular parts, verified sellers, recently viewed) on top.
 */
export default function HomePage() {
  const t = useT()
  usePageTitle(t('discovery.meta.home'))

  return (
    <main id="main" className="pb-10">
      <HomeHeader />

      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-glow" />
        <div className="relative container-app grid gap-8 pt-4 pb-8 md:pt-14 md:pb-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-14 lg:pt-16 lg:pb-14">
          <div className="min-w-0">
            <h1 className="max-w-[15ch] text-display-responsive text-ink">
              {t('discovery.home.headline')}
            </h1>
            <p className="mt-3 text-body text-muted md:text-h3 md:font-medium">
              {t('discovery.home.subline')}
            </p>
            <HomeSearch className="mt-6 max-w-[620px]" />
            <BodyTypeChips className="mt-5" />
          </div>
          <div className="hidden rounded-sheet border border-line bg-surface p-6 shadow-card lg:block">
            <MakeGrid />
          </div>
        </div>
      </section>

      <div className="container-app flex flex-col gap-8">
        <MakeGrid className="lg:hidden" />
        <div className="grid gap-4 md:grid-cols-2">
          <ShopByVehicleCard />
          <SellCard />
        </div>
        <SafetyCard />
      </div>
    </main>
  )
}
