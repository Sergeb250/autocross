import { InboxIcon, InfoIcon } from 'lucide-react'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import {
  DataTable,
  FeaturedIcon,
  FilterSelect,
  SearchField,
  TableCard,
  type DataColumn,
} from '@/components/data'
import { PortalPage } from '@/components/data/portal'
import { EmptyState } from '@/components/feedback/empty-state'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useFormat, useT } from '@/lib/i18n'
import { useSellerEnquiries } from '@/services/queries'
import type { SellerEnquiryView } from '@/services/seller-types'
import type { EnquiryChannel, EnquiryStatus } from '@/types'
import { ChannelLabel, EnquiryStatusSelect } from '../components/enquiry-bits'
import { ListingCell } from '../components/listing-cell'
import { detailHref, matchesQuery } from '../listing-utils'
import { useBusinessScope } from '../use-business-scope'

const STATUSES = ['all', 'new', 'contacted', 'closed'] as const
const CHANNELS = ['all', 'call', 'whatsapp', 'show_contacts'] as const
const TYPES = ['all', 'car', 'part'] as const

function pick<T extends string>(options: readonly T[], value: string | null, fallback: T): T {
  return options.find((option) => option === value) ?? fallback
}

export default function EnquiriesPage() {
  const t = useT()
  const format = useFormat()
  const business = useBusinessScope()
  const [params, setParams] = useSearchParams()
  const query = useSellerEnquiries({ businessId: business?.id })
  const status = pick(STATUSES, params.get('status'), 'all')
  const channel = pick(CHANNELS, params.get('channel'), 'all')
  const type = pick(TYPES, params.get('type'), 'all')
  const search = params.get('q') ?? ''

  const setParam = (key: string, value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value && value !== 'all') next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )

  const all = useMemo(() => query.data ?? [], [query.data])
  const counts = useMemo(() => {
    const out: Record<(typeof STATUSES)[number], number> = { all: 0, new: 0, contacted: 0, closed: 0 }
    for (const enquiry of all) {
      out.all += 1
      out[enquiry.status] += 1
    }
    return out
  }, [all])
  const rows = all.filter(
    (enquiry) =>
      (status === 'all' || enquiry.status === status) &&
      (channel === 'all' || enquiry.channel === channel) &&
      (type === 'all' || enquiry.listingType === type) &&
      (!search.trim() ||
        matchesQuery(
          [enquiry.listingTitle, enquiry.listingRef, enquiry.buyerName ?? ''].join(' ').toLowerCase(),
          search,
        )),
  )
  const filtered = channel !== 'all' || type !== 'all' || search.trim() !== ''

  const listing = (enquiry: SellerEnquiryView, size: 'md' | 'lg' = 'md') => (
    <ListingCell
      type={enquiry.listingType}
      size={size}
      media={enquiry.listing?.listing.media[0]}
      title={enquiry.listingTitle || t('dashboard.enquiries.listingGone')}
      reference={enquiry.listingRef}
      href={detailHref(enquiry.listingType, enquiry.listingId)}
    />
  )

  const columns: DataColumn<SellerEnquiryView>[] = [
    {
      id: 'listing',
      header: t('dashboard.common.listing'),
      className: 'min-w-60',
      cell: (enquiry) => listing(enquiry),
    },
    {
      id: 'channel',
      header: t('dashboard.enquiries.columns.channel'),
      cell: (enquiry) => <ChannelLabel channel={enquiry.channel} taps={enquiry.tapCount} />,
    },
    {
      id: 'buyer',
      header: t('dashboard.enquiries.columns.buyer'),
      hideBelow: 'lg',
      cell: (enquiry) => (
        <span className="text-ink-2">{enquiry.buyerName ?? t('dashboard.ui.anonymous')}</span>
      ),
    },
    {
      id: 'time',
      header: t('dashboard.enquiries.columns.time'),
      hideBelow: 'xl',
      cell: (enquiry) => (
        <span className="flex flex-col">
          <time dateTime={enquiry.lastTapAt} className="whitespace-nowrap text-ink-2">
            {format.dateTime(enquiry.lastTapAt)}
          </time>
          <span className="text-xs text-ink-3">{format.relative(enquiry.lastTapAt)}</span>
        </span>
      ),
    },
    {
      id: 'status',
      header: t('dashboard.common.status'),
      cell: (enquiry) => (
        <EnquiryStatusSelect
          id={enquiry.id}
          status={enquiry.status}
          listingTitle={enquiry.listingTitle || enquiry.listingRef}
        />
      ),
    },
  ]

  return (
    <PortalPage title="dashboard.meta.enquiries" description={t('dashboard.enquiries.description')}>
      <div className="flex items-start gap-3 rounded-card border border-line-strong bg-surface p-4 shadow-xs md:gap-4">
        <FeaturedIcon icon={InfoIcon} theme="outline" color="brand" size="sm" className="m-1.5" />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-sm font-semibold text-ink-2">{t('dashboard.enquiries.intent')}</p>
          <p className="text-sm text-ink-3">{t('dashboard.enquiries.intentBody')}</p>
        </div>
      </div>
      <Tabs value={status} onValueChange={(value) => setParam('status', value)}>
        <TabsList variant="underline" aria-label={t('dashboard.enquiries.tabs')} className="max-w-full overflow-x-auto no-scrollbar">
          {STATUSES.map((value) => (
            <TabsTrigger key={value} value={value}>
              {value === 'all' ? t('dashboard.enquiries.all') : t(`enums.enquiryStatus.${value}`)}
              {query.data ? (
                <Badge variant={status === value ? 'brand' : 'gray'} size="sm" className="tabular-nums">
                  {format.number(counts[value])}
                </Badge>
              ) : null}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <TableCard
        title={t('dashboard.enquiries.title')}
        badge={
          query.data ? (
            <Badge variant="brand" size="sm" className="tabular-nums">
              {format.number(rows.length)}
            </Badge>
          ) : null
        }
        toolbar={
          <>
            <SearchField
              label={t('dashboard.ui.search')}
              value={search}
              onChange={(value) => setParam('q', value || null)}
              className="md:max-w-sm"
            />
            <FilterSelect
              label={t('dashboard.enquiries.channel')}
              value={channel}
              onChange={(value) => setParam('channel', value)}
              options={CHANNELS.map((value) => ({
                value,
                label:
                  value === 'all'
                    ? t('dashboard.enquiries.allChannels')
                    : t(`enums.enquiryChannel.${value as EnquiryChannel}`),
              }))}
            />
            <FilterSelect
              label={t('dashboard.enquiries.type')}
              value={type}
              onChange={(value) => setParam('type', value)}
              options={TYPES.map((value) => ({
                value,
                label:
                  value === 'all'
                    ? t('dashboard.enquiries.allTypes')
                    : t(value === 'car' ? 'nav.cars' : 'nav.parts'),
              }))}
            />
          </>
        }
      >
        <DataTable
          key={`${status}-${channel}-${type}-${search}`}
          rows={rows}
          columns={columns}
          getRowId={(enquiry) => enquiry.id}
          getRowLabel={(enquiry) => enquiry.listingTitle || enquiry.listingRef}
          pageSize={20}
          loading={query.isPending}
          error={query.isError}
          onRetry={() => void query.refetch()}
          filtered={filtered || status !== 'all'}
          onClearFilters={() =>
            setParams(
              (prev) => {
                const next = new URLSearchParams(prev)
                for (const key of ['status', 'channel', 'type', 'q']) next.delete(key)
                return next
              },
              { replace: true },
            )
          }
          empty={
            filtered || status !== 'all' ? undefined : (
              <EmptyState
                variant="plain"
                icon={InboxIcon}
                titleAs="p"
                title={t('dashboard.enquiries.empty')}
                body={t('dashboard.enquiries.emptyBody')}
              />
            )
          }
          mobile={(enquiry) => (
            <div className="flex flex-col gap-3">
              {listing(enquiry, 'lg')}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <ChannelLabel channel={enquiry.channel} taps={enquiry.tapCount} />
                <time dateTime={enquiry.lastTapAt} className="text-sm text-ink-3">
                  {format.dateTime(enquiry.lastTapAt)}
                </time>
              </div>
              <p className="text-sm text-ink-2">
                {enquiry.buyerName ?? t('dashboard.ui.anonymous')}
              </p>
              <EnquiryStatusSelect
                id={enquiry.id}
                status={enquiry.status as EnquiryStatus}
                listingTitle={enquiry.listingTitle || enquiry.listingRef}
              />
            </div>
          )}
        />
      </TableCard>
    </PortalPage>
  )
}
