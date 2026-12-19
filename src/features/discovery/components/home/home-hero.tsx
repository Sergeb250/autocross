import { ArrowRightIcon } from 'lucide-react'
import { Link } from 'react-router'
import { ResultsSkeleton } from '@/components/data'
import { FeaturedCard } from '@/components/listing'
import { useFormat, useT } from '@/lib/i18n'
import { useCarCount, useFeaturedCars, usePartCount } from '@/services/queries'
import { HomeSearch } from './home-search'
import { BodyTypeChips } from './home-sections'

/**
 * The white Home hero (D-021, no dark panel): a live-count badge group, the display headline,
 * supporting text, the structured search card and the body-type quick filters; from 1024px the
 * week's top featured car stands on the right in a framed FeaturedCard with the warm glow.
 */
export function HomeHero() {
  const t = useT()
  const format = useFormat()
  const cars = useCarCount({})
  const parts = usePartCount({})
  const featured = useFeaturedCars(6)
  const spotlight = featured.data?.[0]

  return (
    <section aria-labelledby="home-title" className="container-app pt-2 pb-12 md:pt-14 md:pb-20">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] xl:grid-cols-[minmax(0,1fr)_minmax(0,540px)] xl:gap-16">
        <div className="flex min-w-0 flex-col items-start">
          <Link
            to="/marketplace"
            className="group/badge inline-flex max-w-full items-center gap-2 rounded-full bg-surface py-1 pr-2.5 pl-1 text-sm font-medium text-ink-2 shadow-xs ring-1 ring-line-strong ring-inset transition-colors duration-100 ease-linear hover:bg-surface-2"
          >
            <span className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full bg-gold-50 px-2.5 text-xs font-medium text-gold-700 ring-1 ring-gold-200 ring-inset">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-gold-500" />
              {t('discovery.home.liveBadge')}
            </span>
            <span className="min-w-0 truncate tabular-nums">
              {cars.data !== undefined && parts.data !== undefined
                ? t('discovery.home.liveNow', {
                    cars: format.number(cars.data),
                    parts: format.number(parts.data),
                  })
                : t('discovery.home.subline')}
            </span>
            <ArrowRightIcon
              aria-hidden="true"
              strokeWidth={2}
              className="size-4 shrink-0 text-gray-400 transition-transform duration-150 ease-out group-hover/badge:translate-x-0.5"
            />
          </Link>
          <h1
            id="home-title"
            className="mt-5 max-w-[18ch] text-display-sm font-semibold text-balance text-ink md:mt-6 md:text-display-lg"
          >
            {t('discovery.home.headline')}
          </h1>
          <p className="mt-3 max-w-xl text-md text-ink-3 md:mt-5 md:text-xl">
            {t('discovery.home.subline')}
          </p>
          <HomeSearch className="mt-7 w-full max-w-2xl md:mt-9" />
          <div className="mt-6 flex w-full max-w-2xl min-w-0 flex-col gap-2.5">
            <p className="text-sm font-medium text-ink-3">{t('discovery.home.bodyTypes')}</p>
            <BodyTypeChips />
          </div>
        </div>
        <div className="hidden min-w-0 lg:block">
          {spotlight ? (
            <FeaturedCard car={spotlight} size="hero" priority />
          ) : featured.isPending ? (
            <ResultsSkeleton kind="featured" count={1} layout={false} />
          ) : null}
        </div>
      </div>
    </section>
  )
}
