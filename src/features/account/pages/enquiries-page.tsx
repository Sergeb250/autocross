import { InfoIcon, MessageSquareIcon } from 'lucide-react'
import * as React from 'react'
import { Link } from 'react-router'
import { DataTable, FilterSelect, SearchField, TableCard, type DataColumn } from '@/components/data'
import { EmptyState } from '@/components/feedback/empty-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useFormat, useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { useEnquiryHistory } from '@/services/queries'
import type { BuyerEnquiryView } from '@/services/seller-types'
import { useAppStore } from '@/store/app-store'
import type { EnquiryChannel } from '@/types'
import { useListingLabel } from '../lib/listing-label'
import { ListingThumb } from '../components/listing-row'
import { AccountPageShell, InfoNote, SignInPrompt } from '../components/page-shell'
import { CHANNEL_ICON, ENQUIRY_STATUS_BADGE } from '../lib/enquiry'

type ChannelFilter = 'all' | EnquiryChannel
const CHANNELS: EnquiryChannel[] = ['call', 'whatsapp', 'show_contacts']

/** /account/enquiries: the sellers the buyer contacted (channel, date in Kigali time, status). */
export default function EnquiriesPage() {
  const t = useT()
  usePageTitle(t('shell.accountNav.enquiries'))
  const role = useAppStore((s) => s.session.role)

  return (
    <AccountPageShell
      title={t('shell.accountNav.enquiries')}
      description={t('account.enquiries.intro')}
    >
      {role === 'visitor' ? (
        <SignInPrompt
          icon={MessageSquareIcon}
          title={t('account.enquiries.visitorTitle')}
          body={t('account.enquiries.visitorBody')}
        />
      ) : (
        <EnquiryTable />
      )}
    </AccountPageShell>
  )
}

function EnquiryTable() {
  const t = useT()
  const format = useFormat()
  const label = useListingLabel()
  const history = useEnquiryHistory()
  const [query, setQuery] = React.useState('')
  const [channel, setChannel] = React.useState<ChannelFilter>('all')

  const titleOf = (row: BuyerEnquiryView) =>
    row.listing ? label(row.listing).title : row.listingTitle || t('account.enquiries.unavailable')

  const all = history.data ?? []
  const text = query.trim().toLowerCase()
  const rows = all.filter((row) => {
    if (channel !== 'all' && row.channel !== channel) return false
    if (!text) return true
    return `${titleOf(row)} ${row.sellerName} ${row.listingRef}`.toLowerCase().includes(text)
  })
  const filtered = channel !== 'all' || text !== ''

  const columns: DataColumn<BuyerEnquiryView>[] = [
    {
      id: 'listing',
      header: t('account.enquiries.columns.listing'),
      sortValue: (row) => titleOf(row).toLowerCase(),
      className: 'w-full min-w-56 whitespace-normal',
      cell: (row) => <ListingCell row={row} title={titleOf(row)} />,
    },
    {
      id: 'channel',
      header: t('account.enquiries.columns.channel'),
      hideBelow: 'xl',
      sortValue: (row) => row.channel,
      cell: (row) => <ChannelBadge row={row} />,
    },
    {
      id: 'date',
      header: t('account.enquiries.columns.date'),
      sortValue: (row) => row.lastTapAt,
      cell: (row) => (
        <time dateTime={row.lastTapAt} className="text-ink-3 tabular-nums">
          {format.dateTime(row.lastTapAt)}
        </time>
      ),
    },
    {
      id: 'status',
      header: t('account.enquiries.columns.status'),
      sortValue: (row) => row.status,
      cell: (row) => <StatusBadge row={row} />,
    },
  ]

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <InfoNote icon={InfoIcon}>
        <p className="font-medium text-ink-2">{t('account.enquiries.note')}</p>
        <p className="text-ink-3">{t('account.enquiries.statusNote')}</p>
      </InfoNote>
      <TableCard
        toolbar={
          all.length > 0 ? (
            <>
              <SearchField
                value={query}
                onChange={setQuery}
                label={t('account.enquiries.search')}
              />
              <FilterSelect<ChannelFilter>
                label={t('account.enquiries.channel')}
                value={channel}
                onChange={setChannel}
                options={[
                  { value: 'all', label: t('ui.filters.all') },
                  ...CHANNELS.map((value) => ({
                    value,
                    label: t(`enums.enquiryChannel.${value}`),
                  })),
                ]}
              />
            </>
          ) : null
        }
      >
        <DataTable
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          getRowLabel={titleOf}
          initialSort={{ id: 'date', desc: true }}
          loading={history.isPending}
          error={history.isError}
          onRetry={() => history.refetch()}
          caption={t('account.enquiries.caption')}
          filtered={filtered}
          onClearFilters={() => {
            setQuery('')
            setChannel('all')
          }}
          empty={
            filtered ? undefined : (
              <EmptyState
                variant="plain"
                icon={MessageSquareIcon}
                title={t('account.enquiries.emptyTitle')}
                body={t('account.enquiries.emptyBody')}
                actions={
                  <Button asChild>
                    <Link to="/cars">{t('account.favorites.browseCars')}</Link>
                  </Button>
                }
              />
            )
          }
          mobile={(row) => (
            <div className="flex min-w-0 flex-col gap-3">
              <ListingCell row={row} title={titleOf(row)} compact />
              <div className="flex flex-wrap items-center gap-2">
                <ChannelBadge row={row} />
                <StatusBadge row={row} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <time dateTime={row.lastTapAt} className="text-sm text-ink-3 tabular-nums">
                  {format.dateTime(row.lastTapAt)}
                </time>
                <ViewListing row={row} title={titleOf(row)} />
              </div>
            </div>
          )}
        />
      </TableCard>
    </div>
  )
}

/**
 * Thumbnail, the listing title (a link while the listing is visible), the seller and the ref.
 * Below 1280px the table has no channel column, so the channel joins the seller line.
 */
function ListingCell({
  row,
  title,
  compact = false,
}: {
  row: BuyerEnquiryView
  title: string
  /** phone cards show the channel as a badge instead */
  compact?: boolean
}) {
  const t = useT()
  const label = useListingLabel()
  const href = row.listing ? label(row.listing).href : null
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ListingThumb item={row.listing} label={title} className="w-16" />
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-sm font-semibold [overflow-wrap:anywhere] text-ink">
          {href ? (
            <Link
              to={href}
              className="rounded-xs underline decoration-transparent underline-offset-4 hover:decoration-current"
            >
              {title}
            </Link>
          ) : (
            title
          )}
        </p>
        <p className="text-sm [overflow-wrap:anywhere] text-ink-3">
          {row.sellerName}
          {compact ? null : (
            <span className="xl:hidden"> · {t(`enums.enquiryChannel.${row.channel}`)}</span>
          )}
          {row.listingRef ? (
            <>
              {' '}
              · <span className="font-mono text-xs">{row.listingRef}</span>
            </>
          ) : null}
        </p>
        {row.listing ? null : (
          <p className="text-sm text-ink-3">{t('account.enquiries.unavailable')}</p>
        )}
      </div>
    </div>
  )
}

function ChannelBadge({ row }: { row: BuyerEnquiryView }) {
  const t = useT()
  const Icon = CHANNEL_ICON[row.channel]
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <Badge variant="modern" size="sm">
        <Icon aria-hidden="true" />
        {t(`enums.enquiryChannel.${row.channel}`)}
      </Badge>
      {row.tapCount > 1 ? (
        <span className="text-xs text-ink-3 tabular-nums">
          {t('account.enquiries.taps', { count: row.tapCount })}
        </span>
      ) : null}
    </span>
  )
}

function StatusBadge({ row }: { row: BuyerEnquiryView }) {
  const t = useT()
  return (
    <Badge variant={ENQUIRY_STATUS_BADGE[row.status]} size="sm" dot>
      {t(`enums.enquiryStatus.${row.status}`)}
    </Badge>
  )
}

function ViewListing({ row, title }: { row: BuyerEnquiryView; title: string }) {
  const t = useT()
  const label = useListingLabel()
  if (!row.listing) return null
  return (
    <Button asChild variant="secondary" size="sm">
      <Link
        to={label(row.listing).href}
        aria-label={t('account.enquiries.viewListingLabel', { title })}
      >
        {t('account.enquiries.viewListing')}
      </Link>
    </Button>
  )
}
