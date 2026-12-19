import { MegaphoneIcon, SendIcon } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { DataTable, FormRow, TableCard, type DataColumn } from '@/components/data'
import { Panel, PortalPage } from '@/components/data/portal'
import { EmptyState } from '@/components/feedback/empty-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DAY, nowMs } from '@/lib/clock'
import { useFormat, useT } from '@/lib/i18n'
import { apiErrorKey } from '@/services/api'
import { useMyListings, useRequestPromotion, useSellerPerformance } from '@/services/queries'
import type { PerformanceRow } from '@/services/seller-types'
import { Combobox } from '@/features/sell/components/combobox-field'
import { ListingCell } from '../components/listing-cell'
import { detailHref } from '../listing-utils'
import { useBusinessScope } from '../use-business-scope'

const DURATIONS = [7, 14, 30] as const
type Duration = (typeof DURATIONS)[number]

interface Placement {
  row: PerformanceRow
  status: 'requested' | 'active'
  startsAt?: string
  endsAt?: string
}

const keyOf = (row: Pick<PerformanceRow, 'listingType' | 'listingId'>) =>
  `${row.listingType}:${row.listingId}`

function HowItWorks() {
  const t = useT()
  const steps = [
    { title: t('dashboard.promotions.how.step1Title'), body: t('dashboard.promotions.how.step1') },
    { title: t('dashboard.promotions.how.step2Title'), body: t('dashboard.promotions.how.step2') },
    { title: t('dashboard.promotions.how.step3Title'), body: t('dashboard.promotions.how.step3') },
  ]
  return (
    <Panel title={t('dashboard.promotions.how.title')}>
      <ol className="grid gap-6 p-4 md:grid-cols-3 md:p-6">
        {steps.map((step, index) => (
          <li key={step.title} className="flex min-w-0 gap-3">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gold-50 text-sm font-semibold text-gold-700 ring-1 ring-gold-200 ring-inset"
            >
              {index + 1}
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <h3 className="text-sm font-semibold text-ink">{step.title}</h3>
              <p className="text-sm text-ink-3">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  )
}

function RequestForm({ eligible, initial }: { eligible: PerformanceRow[]; initial: string }) {
  const t = useT()
  const format = useFormat()
  const id = useId()
  const request = useRequestPromotion()
  const [choice, setChoice] = useState(() =>
    eligible.some((row) => keyOf(row) === initial) ? initial : '',
  )
  const [days, setDays] = useState<Duration>(14)
  const [error, setError] = useState('')
  const row = eligible.find((r) => keyOf(r) === choice)
  const now = nowMs()

  if (eligible.length === 0) {
    return (
      <EmptyState
        variant="plain"
        icon={MegaphoneIcon}
        titleAs="p"
        title={t('dashboard.promotions.form.none')}
        body={t('dashboard.promotions.form.noneBody')}
      />
    )
  }

  return (
    <form
      className="flex flex-col p-4 md:p-6"
      onSubmit={(event) => {
        event.preventDefault()
        if (!row) {
          setError(t('validation.required'))
          return
        }
        setError('')
        request.mutate(
          { listingType: row.listingType, listingId: row.listingId, days },
          {
            onSuccess: () => {
              toast.success(t('dashboard.promotions.form.sent', { name: row.title }))
              setChoice('')
            },
            onError: (err) => setError(t(apiErrorKey(err))),
          },
        )
      }}
    >
      <FormRow label={t('dashboard.promotions.form.listing')} htmlFor={`${id}-listing`} required>
        <Combobox
          id={`${id}-listing`}
          value={choice}
          onChange={(value) => {
            setChoice(value)
            setError('')
          }}
          invalid={Boolean(error) && !row}
          options={eligible.map((r) => ({ value: keyOf(r), label: r.title, hint: r.ref }))}
          placeholder={t('dashboard.promotions.form.choose')}
          searchPlaceholder={t('dashboard.promotions.form.search')}
          emptyText={t('dashboard.promotions.form.noMatch')}
        />
      </FormRow>
      <FormRow label={t('dashboard.promotions.form.duration')}>
        <div className="flex flex-col gap-2">
          <Tabs
            value={String(days)}
            onValueChange={(value) => setDays(Number(value) as Duration)}
          >
            <TabsList aria-label={t('dashboard.promotions.form.duration')} className="w-full sm:w-fit">
              {DURATIONS.map((value) => (
                <TabsTrigger key={value} value={String(value)}>
                  {t('units.days', { count: value })}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <p className="text-sm text-ink-3">
            {t('dashboard.promotions.form.period', {
              from: format.date(now),
              to: format.date(now + days * DAY),
            })}
          </p>
        </div>
      </FormRow>
      {error ? (
        <p role="alert" className="pb-4 text-sm text-danger">
          {error}
        </p>
      ) : null}
      <div className="flex justify-end border-t border-line pt-4">
        <Button type="submit" loading={request.isPending}>
          <SendIcon aria-hidden="true" />
          {t('dashboard.promotions.form.submit')}
        </Button>
      </div>
    </form>
  )
}

export default function PromotionsPage() {
  const t = useT()
  const format = useFormat()
  const business = useBusinessScope()
  const [params] = useSearchParams()
  const query = useSellerPerformance(business?.id)
  const cars = useMyListings({ listingType: 'car', businessId: business?.id })
  const parts = useMyListings({ listingType: 'part', businessId: business?.id })
  const rows = useMemo(() => query.data?.rows ?? [], [query.data])
  const eligible = rows.filter((row) => row.canRequestPromotion)
  const now = nowMs()

  const featuredUntil = useMemo(() => {
    const map = new Map<string, string>()
    for (const car of cars.data ?? [])
      if (car.featuredUntil) map.set(`car:${car.id}`, car.featuredUntil)
    for (const part of parts.data ?? [])
      if (part.featuredUntil) map.set(`part:${part.id}`, part.featuredUntil)
    return map
  }, [cars.data, parts.data])

  const placements: Placement[] = rows
    .filter((row) => row.featured || row.promotion)
    .map((row) => {
      const promotion = row.promotion
      if (promotion?.status === 'requested') {
        return { row, status: 'requested', startsAt: promotion.startsAt, endsAt: promotion.endsAt }
      }
      const endsAt = promotion?.endsAt ?? featuredUntil.get(keyOf(row))
      return {
        row,
        status: 'active',
        ...(promotion ? { startsAt: promotion.startsAt } : {}),
        ...(endsAt ? { endsAt } : {}),
      }
    })

  const columns: DataColumn<Placement>[] = [
    {
      id: 'listing',
      header: t('dashboard.common.listing'),
      className: 'min-w-60',
      cell: ({ row }) => (
        <ListingCell
          type={row.listingType}
          media={row.thumbnail}
          title={row.title}
          reference={row.ref}
          href={detailHref(row.listingType, row.listingId)}
        />
      ),
    },
    {
      id: 'status',
      header: t('dashboard.common.status'),
      cell: (placement) =>
        placement.status === 'requested' ? (
          <div className="flex flex-col items-start gap-1">
            <Badge variant="warning" size="md" dot>
              {t('enums.promotionStatus.requested')}
            </Badge>
            <span className="text-xs text-ink-3">{t('dashboard.promotions.waiting')}</span>
          </div>
        ) : (
          <Badge variant="brand" size="md" dot>
            {t('common.featured')}
          </Badge>
        ),
    },
    {
      id: 'period',
      header: t('dashboard.promotions.columns.period'),
      hideBelow: 'md',
      cell: (placement) =>
        placement.startsAt && placement.endsAt ? (
          <span className="whitespace-nowrap">
            {format.date(placement.startsAt)} – {format.date(placement.endsAt)}
          </span>
        ) : placement.endsAt ? (
          t('dashboard.promotions.until', { date: format.date(placement.endsAt) })
        ) : (
          '—'
        ),
    },
    {
      id: 'left',
      header: t('dashboard.promotions.columns.left'),
      hideBelow: 'lg',
      cell: (placement) =>
        placement.status === 'active' && placement.endsAt
          ? t('dashboard.promotions.daysLeft', {
              count: Math.max(0, Math.ceil((Date.parse(placement.endsAt) - now) / DAY)),
            })
          : '—',
    },
  ]

  return (
    <PortalPage
      title="dashboard.meta.promotions"
      description={t('dashboard.promotions.description')}
      queries={[query]}
    >
      <HowItWorks />
      <Panel
        title={t('dashboard.promotions.form.title')}
        description={t('dashboard.promotions.form.description')}
      >
        <RequestForm eligible={eligible} initial={params.get('listing') ?? ''} />
      </Panel>
      <TableCard
        title={t('dashboard.promotions.table.title')}
        description={t('dashboard.promotions.table.description')}
        badge={
          <Badge variant="brand" size="sm" className="tabular-nums">
            {format.number(placements.length)}
          </Badge>
        }
      >
        <DataTable
          rows={placements}
          columns={columns}
          getRowId={({ row }) => keyOf(row)}
          getRowLabel={({ row }) => row.title}
          empty={
            <EmptyState
              variant="plain"
              icon={MegaphoneIcon}
              titleAs="p"
              title={t('dashboard.promotions.empty')}
              body={t('dashboard.promotions.emptyBody')}
            />
          }
          mobile={(placement) => (
            <div className="flex flex-col gap-3">
              <ListingCell
                size="lg"
                type={placement.row.listingType}
                media={placement.row.thumbnail}
                title={placement.row.title}
                reference={placement.row.ref}
                href={detailHref(placement.row.listingType, placement.row.listingId)}
              />
              <div className="flex flex-wrap items-center gap-2 text-sm text-ink-3">
                {placement.status === 'requested' ? (
                  <>
                    <Badge variant="warning" size="md" dot>
                      {t('enums.promotionStatus.requested')}
                    </Badge>
                    <span>{t('dashboard.promotions.waiting')}</span>
                  </>
                ) : (
                  <>
                    <Badge variant="brand" size="md" dot>
                      {t('common.featured')}
                    </Badge>
                    {placement.endsAt ? (
                      <span>{t('dashboard.promotions.until', { date: format.date(placement.endsAt) })}</span>
                    ) : null}
                  </>
                )}
              </div>
            </div>
          )}
        />
      </TableCard>
    </PortalPage>
  )
}
