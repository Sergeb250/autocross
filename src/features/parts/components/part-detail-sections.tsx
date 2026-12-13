import { MinusIcon, PlusIcon } from 'lucide-react'
import type * as React from 'react'
import { ListingImage } from '@/components/media'
import { OemNumber, PriceTag } from '@/components/listing'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useFormat, useLocale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { PartFitmentRow, PartView } from '@/services/types'
import { countryName } from '../lib/localized'

/** A titled white card section of the detail page. */
export function DetailSection({
  title,
  aside,
  children,
  className,
}: {
  title: string
  aside?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-card border border-line bg-surface p-5 shadow-card md:p-6',
        className,
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-h3 text-ink">{title}</h2>
        {aside ? <span className="text-small text-muted">{aside}</span> : null}
      </div>
      {children}
    </section>
  )
}

/** Label / value rows. */
export function FactList({ rows }: { rows: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="divide-y divide-line">
      {rows.map((row) => (
        <div
          key={row.label}
          className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-3 first:pt-0 last:pb-0"
        >
          <dt className="text-small text-muted">{row.label}</dt>
          <dd className="min-w-0 text-body font-semibold break-words text-ink">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Identification: OEM and alternate numbers with copy, brand, authenticity, part-number photo. */
export function IdentificationSection({ part }: { part: PartView }) {
  const t = useT()
  const locale = useLocale()
  const numberPhoto = part.media.find((m) => m.kind === 'part_number')
  const rows: { label: string; value: React.ReactNode }[] = [
    { label: t('parts.detail.oemNumber'), value: <OemNumber number={part.oemNumber} /> },
  ]
  if (part.altNumbers.length > 0) {
    rows.push({
      label: t('parts.detail.altNumbers'),
      value: (
        <ul className="flex flex-col gap-1.5">
          {part.altNumbers.map((n) => (
            <li key={n}>
              <OemNumber number={n} />
            </li>
          ))}
        </ul>
      ),
    })
  }
  rows.push(
    { label: t('parts.detail.brand'), value: part.brand },
    {
      label: t('parts.detail.authenticity'),
      value: t(`enums.authenticity.${part.authenticity}`),
    },
    { label: t('parts.detail.condition'), value: t(`enums.partCondition.${part.condition}`) },
    { label: t('parts.detail.origin'), value: t(`enums.partOrigin.${part.origin}`) },
    { label: t('parts.detail.madeIn'), value: countryName(part.countryOfManufacture, locale) },
  )
  if (part.barcode) {
    rows.push({
      label: t('parts.detail.barcode'),
      value: <span className="font-mono text-mono">{part.barcode}</span>,
    })
  }
  rows.push({
    label: t('parts.detail.sku'),
    value: <span className="font-mono text-mono">{part.sku}</span>,
  })

  return (
    <DetailSection title={t('parts.detail.identification')}>
      <div className={cn('grid gap-5', numberPhoto && 'md:grid-cols-[minmax(0,1fr)_200px]')}>
        <FactList rows={rows} />
        {numberPhoto ? (
          <figure className="flex flex-col gap-2">
            <ListingImage
              media={numberPhoto}
              alt={numberPhoto.alt}
              sizes="200px"
              fit="contain"
              className="aspect-square rounded-tile bg-surface-2"
              imgClassName="mix-blend-multiply"
            />
            <figcaption className="text-small text-muted">
              {t('parts.detail.partNumberPhoto')}
            </figcaption>
          </figure>
        ) : null}
      </div>
      <p className="rounded-tile bg-surface-2 px-4 py-3 text-small text-ink-2">
        {t(`parts.detail.authenticityNote.${part.authenticity}`, { brand: part.brand })}
      </p>
    </DetailSection>
  )
}

/** Fitment table (stacked rows on phones). */
export function FitmentSection({
  part,
  rows,
  loading,
}: {
  part: PartView
  rows?: PartFitmentRow[]
  loading?: boolean
}) {
  const t = useT()
  const engine = (row: PartFitmentRow) =>
    [row.variant.trim, row.variant.engineCode].filter(Boolean).join(' · ')

  let content: React.ReactNode
  if (loading && !rows) {
    content = <div className="h-24 animate-pulse rounded-tile bg-surface-2" />
  } else if (!rows || rows.length === 0) {
    content = (
      <p className="rounded-tile bg-surface-2 px-4 py-3 text-body text-ink-2">
        {part.universalFit ? t('parts.detail.universalBody') : t('parts.detail.noFitments')}
      </p>
    )
  } else {
    content = (
      <>
        <ul className="flex flex-col divide-y divide-line md:hidden">
          {rows.map((row) => (
            <li
              key={`${row.variantId}-${row.yearFrom}`}
              className="flex flex-col gap-1 py-3 first:pt-0"
            >
              <p className="text-body font-bold text-ink">
                {row.make.name} {row.vehicleLabel}
                <span className="font-semibold text-ink-2 tabular-nums"> · {row.years}</span>
              </p>
              <p className="text-small text-ink-2">
                {row.model.generation} · {engine(row)}
              </p>
              {row.notes ? <p className="text-small text-ink-2">{row.notes}</p> : null}
              <p className="text-small font-semibold text-gold-ink">{t(row.sourceKey)}</p>
            </li>
          ))}
        </ul>
        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('parts.detail.colVehicle')}</TableHead>
                <TableHead>{t('parts.detail.colYears')}</TableHead>
                <TableHead>{t('parts.detail.colEngine')}</TableHead>
                <TableHead>{t('parts.detail.colNotes')}</TableHead>
                <TableHead>{t('parts.detail.colSource')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={`${row.variantId}-${row.yearFrom}`}>
                  <TableCell className="font-semibold text-ink">
                    {row.make.name} {row.model.name}
                    <span className="block text-small font-medium text-muted">
                      {row.model.generation}
                    </span>
                  </TableCell>
                  <TableCell className="tabular-nums">{row.years}</TableCell>
                  <TableCell>{engine(row)}</TableCell>
                  <TableCell className="text-ink-2">{row.notes ?? '—'}</TableCell>
                  <TableCell className="font-semibold text-gold-ink">{t(row.sourceKey)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </>
    )
  }

  return (
    <DetailSection
      title={t('parts.detail.fitmentTitle')}
      aside={
        rows && rows.length > 0 ? t('parts.detail.fitmentCount', { count: rows.length }) : undefined
      }
    >
      <p className="text-small text-muted">{t('parts.detail.fitmentIntro')}</p>
      {content}
    </DetailSection>
  )
}

/** Quantity stepper (minimum = MOQ, maximum = stock) with an estimated total. */
export function QuantityPicker({
  part,
  quantity,
  onChange,
}: {
  part: PartView
  quantity: number
  onChange: (next: number) => void
}) {
  const t = useT()
  const min = Math.max(1, part.minOrderQty)
  const max = Math.max(min, part.quantity)
  const unit = part.discountedPrice ?? part.price
  const total = { amountMinor: unit.amountMinor * quantity, currency: unit.currency }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-tile bg-surface-2 p-4">
      <div className="flex flex-col gap-1.5">
        <span id="part-qty-label" className="text-small font-semibold text-ink-2">
          {t('parts.detail.quantity')}
        </span>
        <div role="group" aria-labelledby="part-qty-label" className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="icon"
            aria-label={t('parts.detail.decrease')}
            disabled={quantity <= min}
            onClick={() => onChange(Math.max(min, quantity - 1))}
          >
            <MinusIcon strokeWidth={1.75} aria-hidden="true" />
          </Button>
          <output aria-live="polite" className="min-w-10 text-center text-h3 text-ink tabular-nums">
            {quantity}
          </output>
          <Button
            variant="secondary"
            size="icon"
            aria-label={t('parts.detail.increase')}
            disabled={quantity >= max}
            onClick={() => onChange(Math.min(max, quantity + 1))}
          >
            <PlusIcon strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>
      </div>
      <div className="flex flex-col items-end gap-0.5 text-right">
        <span className="text-small text-muted">{t('parts.detail.estimatedTotal')}</span>
        <PriceTag price={total} size="md" align="end" />
        <span className="text-small text-muted">{t('parts.detail.totalNote')}</span>
      </div>
    </div>
  )
}

/** Warranty and returns, pickup and delivery. */
export function ServiceSections({ part }: { part: PartView }) {
  const t = useT()
  const format = useFormat()
  const delivery = part.delivery
  let deliveryText = t('parts.detail.pickupOnly')
  if (delivery.available) {
    deliveryText = delivery.fee
      ? t('parts.detail.deliveryFee', { fee: format.money(delivery.fee) })
      : t('parts.detail.deliveryFeeAgreed')
  }
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <DetailSection title={t('parts.detail.warrantyTitle')}>
        <FactList
          rows={[
            {
              label: t('parts.detail.warranty'),
              value:
                part.warrantyMonths > 0
                  ? t('units.months', { count: part.warrantyMonths })
                  : t('parts.detail.noWarranty'),
            },
            {
              label: t('parts.detail.returns'),
              value: t(`enums.returnPolicy.${part.returnPolicy}`),
            },
          ]}
        />
      </DetailSection>
      <DetailSection title={t('parts.detail.pickupTitle')}>
        <FactList
          rows={[
            { label: t('parts.detail.pickup'), value: part.location.displayName },
            {
              label: t('parts.detail.delivery'),
              value: (
                <>
                  {deliveryText}
                  {delivery.available && delivery.etaHours ? (
                    <span className="block text-small font-medium text-muted">
                      {t('parts.detail.deliveryEta', {
                        hours: t('units.hours', { count: delivery.etaHours }),
                      })}
                    </span>
                  ) : null}
                </>
              ),
            },
          ]}
        />
      </DetailSection>
    </div>
  )
}
