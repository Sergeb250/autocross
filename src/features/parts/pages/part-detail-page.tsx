import { FlagIcon, PackageXIcon, ShieldCheckIcon } from 'lucide-react'
import * as React from 'react'
import { Link, useParams } from 'react-router'
import { ResultsSkeleton } from '@/components/data'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import {
  ContactActions,
  FavoriteButton,
  FitBadge,
  OemNumber,
  PartCard,
  PriceTag,
  ReportDialog,
  SellerCard,
  ShareButton,
  StockLabel,
  partName,
} from '@/components/listing'
import { Gallery } from '@/components/media'
import { MobileHeader } from '@/components/shell/mobile-header'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { partContactTitle } from '@/lib/contact'
import { isSelectionComplete } from '@/lib/fitment'
import { useFormat, useLocale, useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { isApiError } from '@/services/api'
import {
  usePart,
  usePartAlternatives,
  usePartFitments,
  useRecordView,
  useSeller,
} from '@/services/queries'
import type { PartView } from '@/services/types'
import {
  DetailSection,
  FactList,
  FitmentSection,
  IdentificationSection,
  QuantityPicker,
  ServiceSections,
} from '../components/part-detail-sections'
import { useLocalizedText } from '../lib/localized'
import { useMediaQuery } from '../lib/use-media-query'
import { rememberedVehicle } from '../lib/vehicle-memory'

/**
 * /parts/:slug (BRIEF §9): identification, fitment table, price / MOQ / quantity / wholesale,
 * warranty and returns, pickup and delivery, photos (incl. the part-number photo), seller,
 * Call / WhatsApp / favorite / share / report and compatible alternatives. Records a view.
 */
export default function PartDetailPage() {
  const t = useT()
  const locale = useLocale()
  const { slug } = useParams()
  const [vehicle] = React.useState(() => {
    const remembered = rememberedVehicle()
    return isSelectionComplete(remembered) ? remembered : undefined
  })
  const query = usePart(slug, vehicle)
  const part = query.data
  usePageTitle(part ? partName(part, locale) : t('parts.meta.partDetail'))

  const notFound = query.isError && isApiError(query.error) && query.error.code === 'not_found'

  if (notFound) {
    return (
      <main id="main" className="pb-10">
        <MobileHeader backTo="/parts" title={t('parts.meta.notFound')} />
        <div className="container-app py-10">
          <EmptyState
            icon={PackageXIcon}
            titleAs="h2"
            title={t('parts.detail.notFoundTitle')}
            body={t('parts.detail.notFoundBody')}
            actions={
              <Button asChild>
                <Link to="/parts">{t('parts.detail.browseParts')}</Link>
              </Button>
            }
          />
        </div>
      </main>
    )
  }

  if (query.isError && !part) {
    return (
      <main id="main" className="pb-10">
        <MobileHeader backTo="/parts" />
        <div className="container-app py-10">
          <ErrorState onRetry={() => void query.refetch()} retrying={query.isFetching} />
        </div>
      </main>
    )
  }

  if (!part) {
    return (
      <main id="main" aria-busy="true" className="pb-10">
        <MobileHeader backTo="/parts" />
        <div className="container-app grid gap-8 pt-4 md:pt-10 lg:grid-cols-12">
          <Skeleton className="aspect-[4/3] rounded-card lg:col-span-7" />
          <div className="flex flex-col gap-4 lg:col-span-5">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-10 w-4/5" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-40 rounded-tile" />
          </div>
        </div>
      </main>
    )
  }

  return <PartDetail key={part.id} part={part} vehicleChosen={Boolean(vehicle)} />
}

function PartDetail({ part, vehicleChosen }: { part: PartView; vehicleChosen: boolean }) {
  const t = useT()
  const locale = useLocale()
  const format = useFormat()
  const name = partName(part, locale)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const fitments = usePartFitments(part.id)
  const alternatives = usePartAlternatives(part.id)
  const seller = useSeller(part.seller.slug)
  const description = useLocalizedText(part.description)
  const wear = useLocalizedText(part.wearNotes)
  const [quantity, setQuantity] = React.useState(Math.max(1, part.minOrderQty))

  const recordView = useRecordView()
  const { mutate: record } = recordView
  React.useEffect(() => {
    record({ listingType: 'part', listingId: part.id })
  }, [record, part.id])

  const categoryHref = `/parts?cat=${part.category.slug}`
  const categoryName = locale === 'rw' ? part.category.name.rw : part.category.name.en
  const contactTitle = partContactTitle(part, locale)
  const canOrder = part.stock.state !== 'out_of_stock' && part.quantity > 0

  const reportButton = (
    <ReportDialog
      listingType="part"
      listingId={part.id}
      trigger={
        <Button variant="text" size="sm">
          <FlagIcon strokeWidth={1.75} aria-hidden="true" />
          {t('common.report')}
        </Button>
      }
    />
  )

  const summary = (
    <div className="flex flex-col gap-5 rounded-card border border-line bg-surface p-5 shadow-card md:p-6">
      <div className="flex flex-col gap-2">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-muted">
          <span className="font-semibold text-ink-2">{part.brand}</span>
          <span className="font-mono text-mono">{t('parts.detail.ref', { ref: part.ref })}</span>
        </p>
        <h1 className="text-h2 text-balance text-ink md:text-h1">{name}</h1>
        <OemNumber number={part.oemNumber} label />
      </div>

      <div className="flex flex-wrap gap-1.5">
        <span className="inline-flex h-7 items-center rounded-full border border-line bg-surface px-3 text-badge tracking-badge text-ink-2 uppercase">
          {t(`enums.partCondition.${part.condition}`)}
        </span>
        <span className="inline-flex h-7 items-center rounded-full border border-gold bg-gold-soft px-3 text-badge tracking-badge text-gold-ink uppercase">
          {t(`enums.partOrigin.${part.origin}`)}
        </span>
        <span className="inline-flex h-7 items-center rounded-full border border-line bg-surface-2 px-3 text-badge tracking-badge text-ink-2 uppercase">
          {t(`enums.authenticity.${part.authenticity}`)}
        </span>
      </div>

      {part.fit || part.universalFit ? (
        <FitBadge fit={part.fit} universal={!part.fit && part.universalFit} showNotes />
      ) : vehicleChosen ? (
        <p className="rounded-tile bg-warning-soft px-4 py-3 text-small font-semibold text-warning">
          {t('fitment.checkWithSeller')}
        </p>
      ) : null}

      <div className="flex flex-col gap-2">
        <PriceTag
          price={part.price}
          discountedPrice={part.discountedPrice}
          discountPct={part.discountPct}
          size="xl"
        />
        <StockLabel stock={part.stock} showUpdated />
      </div>

      <FactList
        rows={[
          {
            label: t('parts.detail.minOrder'),
            value: t('units.pieces', { count: part.minOrderQty }),
          },
          {
            label: t('parts.detail.available'),
            value: t('units.pieces', { count: part.quantity }),
          },
          ...(part.wholesalePrice
            ? [
                {
                  label: t('parts.detail.wholesale'),
                  value: format.money(part.wholesalePrice),
                },
              ]
            : []),
          ...(part.bulkAvailable
            ? [{ label: t('parts.detail.bulk'), value: t('common.yes') }]
            : []),
        ]}
      />

      {canOrder ? <QuantityPicker part={part} quantity={quantity} onChange={setQuantity} /> : null}

      {isDesktop ? (
        <ContactActions
          listingType="part"
          listingId={part.id}
          listingRef={part.ref}
          contactTitle={contactTitle}
          channels={part.seller.publicChannels}
          variant="bar"
          size="lg"
          className="[&>*:last-child]:flex-1"
        />
      ) : null}

      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <FavoriteButton listingType="part" listingId={part.id} variant="square" />
        <ShareButton title={name} variant="button" />
        {reportButton}
      </div>
    </div>
  )

  const sellerCard = (
    <SellerCard
      seller={part.seller}
      activeListings={seller.data ? seller.data.activeCars + seller.data.activeParts : undefined}
      opening={
        seller.data && seller.data.kind === 'business'
          ? {
              openNow: seller.data.openNow,
              today: seller.data.today,
              nextOpen: seller.data.nextOpen,
            }
          : undefined
      }
    />
  )

  const sideColumn = (
    <div className="flex flex-col gap-6">
      {isDesktop ? summary : null}
      {sellerCard}
      <p className="flex items-start gap-2 px-1 text-small text-muted">
        <ShieldCheckIcon
          aria-hidden="true"
          strokeWidth={1.75}
          className="mt-px size-4 shrink-0 text-gold-ink"
        />
        {t('parts.detail.safety')}
      </p>
    </div>
  )

  return (
    <main id="main" className="pb-28 lg:pb-12">
      <MobileHeader
        backTo="/parts"
        titleAs="p"
        actions={
          <div className="flex gap-2">
            <ShareButton title={name} variant="circle" />
            <FavoriteButton listingType="part" listingId={part.id} variant="circle" />
          </div>
        }
      />

      <div className="container-app">
        <Breadcrumb className="hidden pt-8 pb-6 md:block">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/parts">{t('parts.list.title')}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to={categoryHref}>{categoryName}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="line-clamp-1">{name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
            <Gallery
              media={part.media}
              title={name}
              fallback={{ label: name }}
              thumbnails={isDesktop}
              priority
              aspectClassName="aspect-[4/3]"
              className="bg-surface-2"
            />
            {isDesktop ? null : summary}
            <IdentificationSection part={part} />
            <FitmentSection part={part} rows={fitments.data} loading={fitments.isLoading} />
            <ServiceSections part={part} />
            {description || wear ? (
              <DetailSection title={t('common.description')} aside={description?.note}>
                {description ? (
                  <p className="text-body whitespace-pre-line text-ink-2">{description.text}</p>
                ) : null}
                {wear ? (
                  <div className="flex flex-col gap-1 rounded-tile bg-surface-2 px-4 py-3">
                    <p className="text-small font-bold text-ink">{t('parts.detail.wearNotes')}</p>
                    <p className="text-small text-ink-2">{wear.text}</p>
                  </div>
                ) : null}
                <p className="text-small text-muted">
                  {t('parts.detail.listed', {
                    date: format.date(part.publishedAt ?? part.createdAt),
                  })}{' '}
                  · {t('common.views', { count: part.views })}
                </p>
              </DetailSection>
            ) : null}
            {isDesktop ? null : sideColumn}
          </div>

          {isDesktop ? <aside className="min-w-0 lg:col-span-5">{sideColumn}</aside> : null}
        </div>

        {alternatives.isLoading || (alternatives.data?.length ?? 0) > 0 ? (
          <section aria-labelledby="part-alternatives" className="mt-10 flex flex-col gap-4">
            <div>
              <h2 id="part-alternatives" className="text-h2 text-ink">
                {t('parts.detail.alternativesTitle')}
              </h2>
              <p className="text-small text-muted">{t('parts.detail.alternativesBody')}</p>
            </div>
            {alternatives.data ? (
              <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
                {alternatives.data.map((alt) => (
                  <li key={alt.id} className="flex min-w-0">
                    <PartCard
                      part={alt}
                      variant={isDesktop ? 'grid' : 'mobile'}
                      className="w-full"
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <ResultsSkeleton
                kind="part"
                variant={isDesktop ? 'grid' : 'mobile'}
                count={3}
                layout
              />
            )}
          </section>
        ) : null}
      </div>

      {/* phone and tablet: sticky contact bar (the bottom nav is hidden on detail pages) */}
      {isDesktop ? null : (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface px-5 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-float lg:hidden">
          <div className="mx-auto flex max-w-3xl items-center gap-4">
            <PriceTag
              price={part.price}
              discountedPrice={part.discountedPrice}
              discountPct={part.discountPct}
              size="md"
              className="hidden shrink-0 sm:flex"
            />
            <ContactActions
              listingType="part"
              listingId={part.id}
              listingRef={part.ref}
              contactTitle={contactTitle}
              channels={part.seller.publicChannels}
              variant="bar"
              className="flex-1 [&>*:last-child]:flex-1"
            />
          </div>
        </div>
      )}
    </main>
  )
}
