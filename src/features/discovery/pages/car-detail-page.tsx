import { ChevronLeftIcon, FlagIcon, SearchXIcon } from 'lucide-react'
import * as React from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { IconCircle } from '@/components/brand/icon-circle'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import {
  ContactActions,
  FavoriteButton,
  PriceTag,
  ReportDialog,
  SellerCard,
  ShareButton,
  ghostWord,
} from '@/components/listing'
import { Gallery, GhostTitle } from '@/components/media'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { carContactTitle } from '@/lib/contact'
import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { cn } from '@/lib/utils'
import { useCar, useRecordView, useSeller } from '@/services/queries'
import type { CarView } from '@/services/types'
import {
  AlsoAvailable,
  ColourRow,
  Description,
  DetailSection,
  HistoryAccordion,
  PriceBlock,
  SafetyNote,
  SimilarCars,
  SpecList,
  SpecTiles,
  ViewingLocation,
} from '../components/detail/detail-sections'
import { carMetaLine } from '../lib/car-meta'
import { useMediaQuery } from '../lib/use-media-query'

function isNotFound(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: string }).code === 'not_found'
}

/** Seller card with hours and live listing count from the seller profile. */
function SellerBlock({ car, variant = 'card' }: { car: CarView; variant?: 'card' | 'compact' }) {
  const seller = useSeller(car.seller.slug)
  const profile = seller.data
  return (
    <SellerCard
      seller={car.seller}
      variant={variant}
      activeListings={profile ? profile.activeCars + profile.activeParts : undefined}
      opening={
        profile && profile.kind === 'business'
          ? { openNow: profile.openNow, today: profile.today, nextOpen: profile.nextOpen }
          : undefined
      }
    />
  )
}

function Contact({ car, className }: { car: CarView; className?: string }) {
  return (
    <ContactActions
      listingType="car"
      listingId={car.id}
      listingRef={car.ref}
      contactTitle={carContactTitle(car)}
      channels={car.seller.publicChannels}
      variant="bar"
      size="lg"
      className={className}
    />
  )
}

function AvailablePill() {
  const t = useT()
  return (
    <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full bg-success-soft px-3 text-small font-bold text-success">
      <span aria-hidden className="size-1.5 rounded-full bg-success" />
      {t('common.available')}
    </span>
  )
}

function ReportLink({ car }: { car: CarView }) {
  const t = useT()
  return (
    <ReportDialog
      listingType="car"
      listingId={car.id}
      trigger={
        <Button variant="text" size="sm" className="self-start">
          <FlagIcon aria-hidden strokeWidth={1.75} />
          {t('listing.report.title')}
        </Button>
      }
    />
  )
}

/**
 * /cars/:slug (BRIEF §9, ref 03 right phone). Phones: glow hero with back / share / heart
 * circles, GhostTitle, swipe gallery with kind tabs and counter, a content sheet with every
 * section, and a sticky Call + WhatsApp bar. Desktop: gallery in 7 columns, sticky summary in 5.
 * A view is recorded once per slug.
 */
export default function CarDetailPage() {
  const t = useT()
  const navigate = useNavigate()
  const { slug } = useParams()
  const car = useCar(slug)
  const recordView = useRecordView()
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const recorded = React.useRef<string | null>(null)
  const data = car.data
  const heading = data ? `${data.vehicle.make.name} ${data.vehicle.model.name}` : null
  usePageTitle(heading ? `${heading} ${data?.year}` : t('discovery.meta.carDetail'))

  const { mutate: record } = recordView
  React.useEffect(() => {
    if (!data || recorded.current === data.slug) return
    recorded.current = data.slug
    record({ listingType: 'car', listingId: data.id })
  }, [data, record])

  // new car: back to the top
  React.useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [slug])

  const goBack = () => {
    if (window.history.length > 1) navigate(-1)
    else navigate('/cars')
  }

  if (car.isPending) {
    return (
      <main id="main" className="container-app flex flex-col gap-4 py-6 md:py-10">
        <Skeleton className="aspect-[4/3] w-full rounded-card lg:aspect-[16/8]" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-5 w-1/3" />
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-20 rounded-tile" />
          ))}
        </div>
      </main>
    )
  }

  if (car.isError || !data) {
    return (
      <main id="main" className="container-app py-10 md:py-16">
        <h1 className="sr-only">{t('discovery.meta.carDetail')}</h1>
        {isNotFound(car.error) || !car.isError ? (
          <EmptyState
            icon={SearchXIcon}
            title={t('errors.listingNotFound')}
            body={t('discovery.detail.notFoundBody')}
            actions={
              <Button asChild>
                <Link to="/cars">{t('discovery.home.seeAllCars')}</Link>
              </Button>
            }
          />
        ) : (
          <ErrorState onRetry={() => void car.refetch()} retrying={car.isFetching} />
        )}
      </main>
    )
  }

  const shareTitle = `${heading} ${data.year}`
  const ghost = ghostWord(data.vehicle.model.name)

  const summary = (
    <div className="flex flex-col gap-5">
      <div>
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-h1 text-ink">{heading}</h1>
          {data.status === 'published' ? <AvailablePill /> : null}
        </div>
        <p className="mt-1 text-body text-muted">
          {carMetaLine(data, t)} · {data.vehicle.variant.trim}
        </p>
      </div>
      <SpecTiles car={data} />
      <ColourRow car={data} />
      <AlsoAvailable car={data} onPick={(s) => navigate(`/cars/${s}`)} />
      <PriceBlock car={data} />
    </div>
  )

  const details = (
    <div className="flex flex-col gap-8">
      <DetailSection title={t('discovery.detail.specs')}>
        <SpecList car={data} />
      </DetailSection>
      <DetailSection
        title={t('discovery.detail.history.title')}
        aside={
          <span className="rounded-full border border-line bg-surface-2 px-3 py-1 text-small font-bold text-ink-2">
            {t('common.sellerProvided')}
          </span>
        }
      >
        <HistoryAccordion car={data} />
      </DetailSection>
      <Description text={data.description} />
      <DetailSection title={t('discovery.detail.sellerTitle')}>
        <div className="flex flex-col gap-4">
          <SellerBlock car={data} />
          <ViewingLocation car={data} />
        </div>
      </DetailSection>
      <SafetyNote />
      <ReportLink car={data} />
    </div>
  )

  if (isDesktop) {
    return (
      <main id="main" className="container-app pt-6 pb-16">
        <Breadcrumb className="mb-5">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/cars">{t('discovery.meta.cars')}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to={`/cars?make=${data.vehicle.make.slug}`}>{data.vehicle.make.name}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{shareTitle}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="grid grid-cols-12 items-start gap-10">
          <div className="col-span-7 flex min-w-0 flex-col gap-10">
            <div className="relative overflow-hidden rounded-sheet bg-glow p-6 pt-16">
              <GhostTitle size="hero" className="top-2">
                {ghost}
              </GhostTitle>
              <div className="absolute top-4 right-4 z-10 flex gap-2">
                <ShareButton title={shareTitle} variant="circle" />
                <FavoriteButton listingType="car" listingId={data.id} variant="circle" />
              </div>
              <Gallery
                media={data.media}
                title={shareTitle}
                variant="framed"
                priority
                fallback={{ make: data.vehicle.make.name, model: data.vehicle.model.name }}
                className="relative"
              />
            </div>
            {details}
          </div>
          <aside className="sticky top-24 col-span-5 flex flex-col gap-5 rounded-sheet border border-line bg-surface p-6 shadow-card">
            {summary}
            <Contact car={data} />
            <SellerBlock car={data} variant="compact" />
          </aside>
        </div>
        <div className="mt-14">
          <SimilarCars car={data} />
        </div>
      </main>
    )
  }

  return (
    <main id="main" className="relative pb-[calc(112px+env(safe-area-inset-bottom))]">
      {/* hero */}
      <div className="relative overflow-hidden bg-glow pt-[72px]">
        <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 pt-3">
          <IconCircle label={t('common.back')} onClick={goBack}>
            <ChevronLeftIcon strokeWidth={1.75} />
          </IconCircle>
          <div className="flex gap-2">
            <ShareButton title={shareTitle} variant="circle" />
            <FavoriteButton listingType="car" listingId={data.id} variant="circle" />
          </div>
        </div>
        <GhostTitle size="hero" className="top-14">
          {ghost}
        </GhostTitle>
        <Gallery
          media={data.media}
          title={shareTitle}
          variant="hero"
          priority
          fallback={{ make: data.vehicle.make.name, model: data.vehicle.model.name }}
          className="relative md:mx-auto md:max-w-[720px]"
        />
      </div>

      {/* content sheet */}
      <div className="relative z-10 -mt-4 rounded-t-sheet border-t border-line bg-surface pt-3 shadow-float">
        <div aria-hidden className="mx-auto h-1 w-10 rounded-full bg-line" />
        <div className={cn('container-app flex flex-col gap-8 pt-5 md:max-w-[760px]')}>
          {summary}
          {details}
          <SimilarCars car={data} />
        </div>
      </div>

      {/* sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-safe">
        <div className="container-app flex items-center gap-3 py-3">
          <div className="min-w-0 shrink">
            <PriceTag price={data.price} compact size="md" negotiable={data.negotiable} />
          </div>
          <Contact car={data} className="ml-auto min-w-0 flex-1 justify-end" />
        </div>
      </div>
    </main>
  )
}
