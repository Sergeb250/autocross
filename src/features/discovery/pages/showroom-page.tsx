import { CalendarIcon, ChevronRightIcon, GaugeIcon, HandIcon, ZapIcon, CogIcon } from 'lucide-react'
import * as React from 'react'
import { Link, useNavigate } from 'react-router'
import { ResultsSkeleton } from '@/components/data'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { ColourSwatches, LIGHT_FAMILIES } from '@/components/filters'
import {
  ContactActions,
  FavoriteButton,
  FeaturedBadge,
  PriceTag,
  SpecTile,
  carHref,
  coverMedia,
  ghostWord,
} from '@/components/listing'
import { GhostTitle, ListingImage, Podium } from '@/components/media'
import { MobileHeader } from '@/components/shell/mobile-header'
import { Button } from '@/components/ui/button'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel'
import { carContactTitle } from '@/lib/contact'
import { useFormat, useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { cn } from '@/lib/utils'
import { useAlsoAvailable, useFeaturedCars } from '@/services/queries'
import type { CarView } from '@/services/types'
import type { BodyType } from '@/types'

const pad = (n: number) => String(n).padStart(2, '0')

/** "2.8L Diesel · Pearl White" */
function useSubline(car: CarView | undefined) {
  const t = useT()
  const format = useFormat()
  if (!car) return ''
  const engine = car.engineCc
    ? `${format.litres(car.engineCc)} ${t(`enums.fuel.${car.fuel}`)}`
    : t(`enums.fuel.${car.fuel}`)
  return `${engine} · ${car.exteriorColour.name}`
}

/** Paint: this car plus the seller's other units of the same model in other colours. */
function PaintSwatches({ car }: { car: CarView }) {
  const t = useT()
  const navigate = useNavigate()
  const also = useAlsoAvailable(car.id)
  const options = [car, ...(also.data ?? [])]
    .filter((c, i, list) => list.findIndex((o) => o.exteriorColour.hex === c.exteriorColour.hex) === i)
    .map((c) => ({
      value: c.slug,
      label: c.exteriorColour.name,
      hex: c.exteriorColour.hex,
      light: LIGHT_FAMILIES.has(c.exteriorColour.family),
    }))
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-small text-muted">{t('discovery.showroom.paint')}</p>
        <p className="truncate text-body font-bold text-ink">{car.exteriorColour.name}</p>
      </div>
      <ColourSwatches
        options={options}
        value={[car.slug]}
        multiple={false}
        label={t('discovery.showroom.paint')}
        onValueChange={(next) => {
          const slug = next[0]
          if (slug && slug !== car.slug) navigate(`/cars/${slug}`)
        }}
      />
    </div>
  )
}

/**
 * /showroom (ref 03, middle phone): the featured cars one at a time. Body-type tabs, "01 / 06",
 * the model name in large capitals, the framed photo on the Podium, a stat row, paint swatches,
 * a thumbnail strip, Details and WhatsApp. Desktop: the car centre stage, details on the right.
 */
export default function ShowroomPage() {
  const t = useT()
  const format = useFormat()
  usePageTitle(t('discovery.meta.showroom'))
  const featured = useFeaturedCars(12)
  const [body, setBody] = React.useState<BodyType | 'all'>('all')
  const [api, setApi] = React.useState<CarouselApi>()
  const [index, setIndex] = React.useState(0)

  const all = featured.data ?? []
  const bodies = [...new Set(all.map((c) => c.bodyType))]
  const cars = body === 'all' ? all : all.filter((c) => c.bodyType === body)
  const current = cars[Math.min(index, cars.length - 1)]
  const subline = useSubline(current)

  React.useEffect(() => {
    if (!api) return
    const onSelect = () => setIndex(api.selectedScrollSnap())
    api.on('select', onSelect).on('reInit', onSelect)
    return () => {
      api.off('select', onSelect).off('reInit', onSelect)
    }
  }, [api])

  const chooseBody = (next: BodyType | 'all') => {
    setBody(next)
    setIndex(0)
    api?.scrollTo(0, true)
  }

  const header = (
    <MobileHeader
      title={t('discovery.meta.showroom')}
      back
      backTo="/"
      actions={
        current ? (
          <FavoriteButton listingType="car" listingId={current.id} variant="circle" />
        ) : null
      }
    />
  )

  if (featured.isError) {
    return (
      <main id="main" className="container-app py-10">
        {header}
        <ErrorState onRetry={() => void featured.refetch()} retrying={featured.isFetching} />
      </main>
    )
  }

  if (featured.isPending) {
    return (
      <main id="main" className="container-app py-6">
        {header}
        <ResultsSkeleton kind="featured" count={1} />
      </main>
    )
  }

  if (all.length === 0 || !current) {
    return (
      <main id="main" className="container-app py-10">
        {header}
        <EmptyState
          icon={HandIcon}
          title={t('discovery.showroom.emptyTitle')}
          body={t('discovery.showroom.emptyBody')}
          actions={
            <Button asChild>
              <Link to="/cars">{t('discovery.home.seeAllCars')}</Link>
            </Button>
          }
        />
      </main>
    )
  }

  const whatsappOnly = current.seller.publicChannels.includes('whatsapp')
    ? (['whatsapp'] as const)
    : current.seller.publicChannels

  const stats = (
    <div className="grid grid-cols-3 divide-x divide-line">
      {current.engineCc ? (
        <SpecTile
          variant="stat"
          icon={ZapIcon}
          value={format.number(current.engineCc / 1000, 1)}
          unit="L"
          label={t('discovery.detail.spec.engine')}
          className="pr-3"
        />
      ) : (
        <SpecTile
          variant="stat"
          icon={CogIcon}
          value={t(`enums.transmission.${current.transmission}`)}
          label={t('filters.transmission')}
          className="pr-3"
        />
      )}
      <SpecTile
        variant="stat"
        icon={GaugeIcon}
        value={format.number(Math.round(current.mileageKm / 1000))}
        unit={t('discovery.showroom.thousandKm')}
        label={t('filters.mileage')}
        className="px-3"
      />
      {current.hp ? (
        <SpecTile
          variant="stat"
          value={format.number(current.hp)}
          unit="hp"
          label={t('discovery.detail.spec.power')}
          className="pl-3"
        />
      ) : (
        <SpecTile
          variant="stat"
          icon={CalendarIcon}
          value={current.year}
          label={t('filters.year')}
          className="pl-3"
        />
      )}
    </div>
  )

  return (
    <main id="main" className="relative flex-1 overflow-hidden pb-8">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-glow" />
      <div className="relative">
        {header}
        <div className="container-app">
          {/* body-type tabs */}
          <div
            role="tablist"
            aria-label={t('filters.body')}
            className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pt-2 md:mx-0 md:px-0 md:pt-8"
          >
            {(['all', ...bodies] as const).map((value) => {
              const active = body === value
              return (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => chooseBody(value)}
                  className={cn(
                    'inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-small font-semibold whitespace-nowrap transition-colors duration-200 ease-out',
                    active
                      ? 'border-gold bg-gold-soft font-bold text-gold-ink'
                      : 'border-transparent text-ink-2 hover:text-ink active:bg-gold-soft',
                  )}
                >
                  {value === 'all' ? t('common.all') : t(`enums.body.${value}`)}
                </button>
              )
            })}
          </div>

          <div className="mt-5 lg:mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-center lg:gap-12">
            {/* title block (above the stage on phones, in the side column on desktop) */}
            <div className="lg:order-2">
              <p className="text-small font-bold text-muted tabular-nums" aria-live="polite">
                {t('discovery.showroom.counter', {
                  index: pad(Math.min(index, cars.length - 1) + 1),
                  total: pad(cars.length),
                })}
              </p>
              <h1 className="mt-1 truncate text-[40px] leading-[44px] font-extrabold tracking-wordmark text-ink uppercase md:text-[56px] md:leading-[60px]">
                {current.vehicle.model.name}
              </h1>
              <p className="mt-1 text-body text-muted">
                {current.vehicle.make.name} · {current.year} · {subline}
              </p>
              <div className="mt-6 hidden flex-col gap-6 lg:flex">
                <PriceTag price={current.price} negotiable={current.negotiable} size="lg" />
                {stats}
                <PaintSwatches car={current} />
                <ShowroomActions car={current} channels={whatsappOnly} />
              </div>
            </div>

            {/* stage */}
            <div className="relative lg:order-1">
              <Carousel
                setApi={setApi}
                opts={{ align: 'center' }}
                aria-label={t('discovery.showroom.stage')}
                className="-mx-5 md:mx-0"
              >
                <CarouselContent>
                  {cars.map((car, i) => (
                    <CarouselItem key={car.id} aria-label={`${car.vehicle.make.name} ${car.vehicle.model.name}`}>
                      <div className="relative overflow-hidden px-6 pt-8 pb-2 md:px-14">
                        <GhostTitle size="hero" className="top-0">
                          {ghostWord(car.vehicle.model.name)}
                        </GhostTitle>
                        <Podium spread="wide" contentClassName="px-[6%]">
                          <ListingImage
                            media={coverMedia(car.media)}
                            alt={coverMedia(car.media)?.alt ?? carContactTitle(car)}
                            sizes="(min-width: 1024px) 760px, 92vw"
                            priority={i === 0}
                            fallback={{ make: car.vehicle.make.name, model: car.vehicle.model.name }}
                            className="aspect-[16/10] rounded-card border-4 border-surface shadow-float"
                          />
                        </Podium>
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="top-1/2 left-2 hidden md:inline-flex" />
                <CarouselNext className="top-1/2 right-2 hidden md:inline-flex" />
              </Carousel>
              <div className="mt-2 flex justify-center">
                <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-small font-semibold text-ink-2 shadow-card">
                  <HandIcon aria-hidden className="size-4 text-gold-ink" strokeWidth={1.75} />
                  {t('discovery.showroom.swipe')}
                </span>
              </div>
            </div>
          </div>

          {/* phone details */}
          <div className="mt-6 flex flex-col gap-6 lg:hidden">
            {stats}
            <PaintSwatches car={current} />
          </div>

          {/* thumbnail strip */}
          <ul
            aria-label={t('discovery.showroom.thumbnails')}
            className="no-scrollbar -mx-5 mt-6 flex gap-3 overflow-x-auto px-5 py-1 md:mx-0 md:px-0 lg:mt-10 lg:justify-center"
          >
            {cars.map((car, i) => {
              const active = car.id === current.id
              return (
                <li key={car.id} className="shrink-0">
                  <button
                    type="button"
                    aria-label={t('discovery.showroom.showCar', {
                      title: `${car.vehicle.make.name} ${car.vehicle.model.name}`,
                    })}
                    aria-current={active || undefined}
                    onClick={() => api?.scrollTo(i)}
                    className={cn(
                      'block w-[76px] overflow-hidden rounded-tile border-2 bg-surface p-0.5 shadow-card transition-colors duration-200 ease-out md:w-[104px]',
                      active ? 'border-gold' : 'border-transparent hover:border-line',
                    )}
                  >
                    <ListingImage
                      media={coverMedia(car.media)}
                      alt=""
                      sizes="104px"
                      fallback={{ make: car.vehicle.make.name, model: car.vehicle.model.name }}
                      wellSize="sm"
                      className="aspect-[4/3] rounded-[12px]"
                    />
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="mt-6 flex flex-col gap-4 lg:hidden">
            <div className="flex items-center justify-between">
              <FeaturedBadge year={current.year} />
              <PriceTag price={current.price} negotiable={current.negotiable} size="md" />
            </div>
            <ShowroomActions car={current} channels={whatsappOnly} />
          </div>
        </div>
      </div>
    </main>
  )
}

function ShowroomActions({
  car,
  channels,
}: {
  car: CarView
  channels: readonly ('call' | 'whatsapp')[]
}) {
  const t = useT()
  return (
    <div className="flex items-center gap-3">
      <Button asChild variant="secondary" size="lg" className="shrink-0 px-7">
        <Link to={carHref(car)}>
          {t('common.details')}
          <ChevronRightIcon aria-hidden strokeWidth={1.75} />
        </Link>
      </Button>
      <ContactActions
        listingType="car"
        listingId={car.id}
        listingRef={car.ref}
        contactTitle={carContactTitle(car)}
        channels={channels}
        variant="bar"
        size="lg"
        className="min-w-0 flex-1"
      />
    </div>
  )
}
