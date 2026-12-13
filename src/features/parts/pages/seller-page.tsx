import {
  CalendarDaysIcon,
  ClockIcon,
  MapPinIcon,
  MessageCircleIcon,
  PhoneIcon,
  StoreIcon,
} from 'lucide-react'
import * as React from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { Rating, TONE_DOT, TONE_TEXT, VerifiedBadge } from '@/components/listing'
import { GhostTitle } from '@/components/media'
import { MobileHeader } from '@/components/shell/mobile-header'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { nowMs } from '@/lib/clock'
import { kigaliWeekday, weekSchedule } from '@/lib/hours'
import { useFormat, useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { cn } from '@/lib/utils'
import { isApiError } from '@/services/api'
import { useSeller } from '@/services/queries'
import type { SellerProfile } from '@/services/types'
import { DetailSection } from '../components/part-detail-sections'
import { useLocalizedText } from '../lib/localized'
import { SellerCars, SellerParts, SellerReviews } from '../components/seller-listings'

type SellerTab = 'cars' | 'parts' | 'reviews'

/**
 * /sellers/:slug (BRIEF §9): cover, monogram, name, type, description, verified badge with the
 * exact scope, joined date, active listings, hours (open now), location and public channels;
 * tabs Cars | Parts | Reviews (Reviews only when there are published reviews). Tab and page live
 * in the URL.
 */
export default function SellerPage() {
  const t = useT()
  const { slug } = useParams()
  const query = useSeller(slug)
  usePageTitle(query.data?.name ?? t('parts.meta.seller'))

  if (query.isError && isApiError(query.error) && query.error.code === 'not_found') {
    return (
      <main id="main" className="pb-10">
        <MobileHeader title={t('parts.meta.notFound')} />
        <div className="container-app py-10">
          <EmptyState
            icon={StoreIcon}
            title={t('parts.seller.notFoundTitle')}
            body={t('parts.seller.notFoundBody')}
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
  if (query.isError && !query.data) {
    return (
      <main id="main" className="pb-10">
        <MobileHeader />
        <div className="container-app py-10">
          <ErrorState onRetry={() => void query.refetch()} retrying={query.isFetching} />
        </div>
      </main>
    )
  }
  if (!query.data) {
    return (
      <main id="main" aria-busy="true" className="pb-10">
        <MobileHeader />
        <div className="container-app flex flex-col gap-6 pt-2 md:pt-8">
          <Skeleton className="h-40 rounded-sheet md:h-56" />
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-64 rounded-card" />
        </div>
      </main>
    )
  }
  return <SellerProfileView seller={query.data} />
}

function SellerProfileView({ seller }: { seller: SellerProfile }) {
  const t = useT()
  const format = useFormat()
  const [searchParams, setSearchParams] = useSearchParams()
  const description = useLocalizedText(seller.description)
  const hasReviews = seller.reviews.length > 0

  const tabs: SellerTab[] = ['cars', 'parts', ...(hasReviews ? (['reviews'] as const) : [])]
  const fallbackTab: SellerTab =
    seller.activeCars === 0 && seller.activeParts > 0 ? 'parts' : 'cars'
  const requested = searchParams.get('tab') as SellerTab | null
  const tab = requested && tabs.includes(requested) ? requested : fallbackTab
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const tabsRef = React.useRef<HTMLDivElement>(null)

  const setTab = (next: string) => {
    const params = new URLSearchParams()
    if (next !== fallbackTab) params.set('tab', next)
    setSearchParams(params, { replace: true })
  }
  const setPage = (next: number) => {
    const params = new URLSearchParams(searchParams)
    if (next > 1) params.set('page', String(next))
    else params.delete('page')
    setSearchParams(params)
    tabsRef.current?.scrollIntoView({ block: 'start' })
  }

  const type = seller.businessType
    ? t(`enums.businessType.${seller.businessType}`)
    : seller.district
      ? t('parts.seller.privateSellerIn', { district: seller.district })
      : t('listing.seller.privateSeller')
  const scope = seller.verified && seller.verification.scope ? seller.verification.scope : null
  const isBusiness = seller.kind === 'business' && seller.hours.length > 0

  let opening: { text: string; tone: 'success' | 'muted' } | null = null
  if (isBusiness) {
    if (seller.openNow && seller.today) {
      opening = {
        text: t('listing.seller.openUntil', { time: seller.today.close }),
        tone: 'success',
      }
    } else if (seller.nextOpen) {
      opening = {
        text: t('listing.seller.opensAt', {
          day: t(`enums.weekdayShort.${seller.nextOpen.day}`),
          time: seller.nextOpen.open,
        }),
        tone: 'muted',
      }
    } else opening = { text: t('common.closedNow'), tone: 'muted' }
  }
  const today = kigaliWeekday(nowMs())

  const aside = (
    <div className="flex flex-col gap-6">
      <DetailSection title={t('listing.verified.whatWeChecked')}>
        {scope ? (
          <p className="text-body text-ink-2">
            {t(`verification.scope.${scope.kind}`, { date: format.date(scope.checkedAt) })}
          </p>
        ) : seller.verification.status === 'pending' ? (
          <p className="text-body text-ink-2">{t('verification.pendingNote')}</p>
        ) : (
          <p className="text-body text-ink-2">{t('verification.notVerifiedNote')}</p>
        )}
      </DetailSection>

      {isBusiness ? (
        <DetailSection title={t('parts.seller.hours')}>
          {opening ? (
            <p
              className={cn(
                'flex items-center gap-2 text-small font-semibold',
                TONE_TEXT[opening.tone],
              )}
            >
              <span
                aria-hidden="true"
                className={cn('size-2 rounded-full', TONE_DOT[opening.tone])}
              />
              {opening.text}
            </p>
          ) : null}
          <table className="w-full text-body">
            <tbody className="divide-y divide-line">
              {weekSchedule(seller.hours).map((row) => {
                const isToday = row.day === today
                return (
                  <tr key={row.day} className={cn(isToday && 'font-bold text-gold-ink')}>
                    <th scope="row" className="py-2 text-left font-medium">
                      {t(`enums.weekday.${row.day}`)}
                      {isToday ? (
                        <span className="ml-2 text-badge tracking-badge uppercase">
                          {t('parts.seller.today')}
                        </span>
                      ) : null}
                    </th>
                    <td className="py-2 text-right tabular-nums">
                      {row.open && row.close ? `${row.open}–${row.close}` : t('common.closed')}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </DetailSection>
      ) : null}

      <DetailSection title={t('parts.seller.location')}>
        <p className="flex items-start gap-2 text-body text-ink-2">
          <MapPinIcon
            aria-hidden="true"
            strokeWidth={1.75}
            className="mt-0.5 size-4 shrink-0 text-muted"
          />
          <span>
            {seller.address ? (
              <span className="block font-semibold text-ink">{seller.address}</span>
            ) : null}
            {seller.location.displayName}
          </span>
        </p>
      </DetailSection>

      <DetailSection title={t('parts.seller.channels')}>
        {seller.publicChannels.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {seller.publicChannels.map((channel) => (
              <li
                key={channel}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-line px-3 text-small font-semibold text-ink-2"
              >
                {channel === 'call' ? (
                  <PhoneIcon
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-4 text-gold-ink"
                  />
                ) : (
                  <MessageCircleIcon
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-4 text-gold-ink"
                  />
                )}
                {channel === 'call'
                  ? t('parts.seller.channelCall')
                  : t('parts.seller.channelWhatsapp')}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-body text-ink-2">{t('contact.noPublicChannels')}</p>
        )}
        <p className="text-small text-muted">{t('parts.seller.channelsNote')}</p>
      </DetailSection>
    </div>
  )

  return (
    <main id="main" className="pb-10">
      <MobileHeader titleAs="p" backTo="/parts" />
      <div className="container-app pt-1 md:pt-8">
        {/* cover: the warm glow with the seller's name as a ghost word (no stock imagery) */}
        <div className="relative h-36 overflow-hidden rounded-sheet border border-line bg-surface-2 md:h-52">
          <div aria-hidden="true" className="absolute inset-0 bg-glow" />
          <GhostTitle size="hero" align="start">
            {seller.name.split(' ')[0] ?? seller.name}
          </GhostTitle>
        </div>

        <header className="relative -mt-10 flex flex-col gap-4 px-2 md:-mt-12 md:flex-row md:items-end md:justify-between md:px-6">
          <div className="flex min-w-0 flex-col gap-3 md:flex-row md:items-end md:gap-5">
            <span
              aria-hidden="true"
              className="flex size-20 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-surface text-h1 font-extrabold text-gold-ink shadow-card md:size-24"
            >
              {seller.monogram}
            </span>
            <div className="flex min-w-0 flex-col gap-1.5 md:pb-1">
              <h1 className="text-h2 text-balance text-ink md:text-h1">{seller.name}</h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="text-body text-ink-2">{type}</span>
                <VerifiedBadge verification={seller.verification} variant="pill" />
                <Rating rating={seller.rating} />
              </div>
            </div>
          </div>
        </header>

        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 px-2 text-small text-ink-2 md:px-6">
          <li className="flex items-center gap-2">
            <CalendarDaysIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-muted" />
            {t('common.joined', { date: format.monthYear(seller.joinedAt) })}
          </li>
          <li className="flex items-center gap-2 tabular-nums">
            <StoreIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-muted" />
            {t('common.activeListings', { count: seller.activeCars + seller.activeParts })}
          </li>
          {seller.district ? (
            <li className="flex items-center gap-2">
              <MapPinIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-muted" />
              {seller.district}
            </li>
          ) : null}
          {opening ? (
            <li className={cn('flex items-center gap-2 font-semibold', TONE_TEXT[opening.tone])}>
              <ClockIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-muted" />
              {opening.text}
            </li>
          ) : null}
        </ul>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
          <div className="flex min-w-0 flex-col gap-6">
            <DetailSection title={t('parts.seller.about')} aside={description?.note}>
              <p className="text-body whitespace-pre-line text-ink-2">
                {description?.text ?? t('parts.seller.noDescription')}
              </p>
            </DetailSection>

            <div className="lg:hidden">{aside}</div>

            <div ref={tabsRef} className="scroll-mt-24">
              <Tabs value={tab} onValueChange={setTab} className="flex flex-col gap-5">
                <TabsList aria-label={t('parts.seller.tabsLabel')} className="w-full md:w-fit">
                  <TabsTrigger value="cars">
                    {t('parts.seller.cars')}
                    <span className="tabular-nums opacity-70">{seller.activeCars}</span>
                  </TabsTrigger>
                  <TabsTrigger value="parts">
                    {t('parts.seller.parts')}
                    <span className="tabular-nums opacity-70">{seller.activeParts}</span>
                  </TabsTrigger>
                  {hasReviews ? (
                    <TabsTrigger value="reviews">
                      {t('parts.seller.reviews')}
                      <span className="tabular-nums opacity-70">{seller.reviews.length}</span>
                    </TabsTrigger>
                  ) : null}
                </TabsList>
                <TabsContent value="cars">
                  <SellerCars sellerId={seller.id} page={page} onPageChange={setPage} />
                </TabsContent>
                <TabsContent value="parts">
                  <SellerParts sellerId={seller.id} page={page} onPageChange={setPage} />
                </TabsContent>
                {hasReviews ? (
                  <TabsContent value="reviews">
                    <SellerReviews reviews={seller.reviews} />
                  </TabsContent>
                ) : null}
              </Tabs>
            </div>
          </div>
          <aside className="hidden lg:block">{aside}</aside>
        </div>
      </div>
    </main>
  )
}
