import {
  ClipboardCheckIcon,
  CogIcon,
  GaugeIcon,
  LockIcon,
  MapPinIcon,
  ShieldAlertIcon,
  WaypointsIcon,
  ZapIcon,
} from 'lucide-react'
import * as React from 'react'
import { Link } from 'react-router'
import { ColourSwatches, LIGHT_FAMILIES } from '@/components/filters'
import { CarCard, PriceTag, SpecTile } from '@/components/listing'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { useFormat, useLocale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { useAlsoAvailable, useSimilarCars } from '@/services/queries'
import type { CarView } from '@/services/types'
import type { Locale, LocalizedText } from '@/types'
import { Rail, SectionHeading } from '../rail'

export function DetailSection({
  title,
  aside,
  children,
  className,
}: {
  title: React.ReactNode
  aside?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn('border-t border-line pt-6', className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-h3 text-ink md:text-h2">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

/** 2×2 spec tiles: engine, mileage, transmission, drive (ref 03). */
export function SpecTiles({ car }: { car: CarView }) {
  const t = useT()
  const format = useFormat()
  return (
    <div className="grid grid-cols-2 gap-3">
      {car.engineCc ? (
        <SpecTile
          icon={ZapIcon}
          value={format.number(car.engineCc)}
          unit="cc"
          label={t('discovery.detail.spec.engine')}
        />
      ) : (
        <SpecTile
          icon={ZapIcon}
          value={car.batteryKwh ? format.number(car.batteryKwh) : t(`enums.fuel.${car.fuel}`)}
          unit={car.batteryKwh ? 'kWh' : undefined}
          label={t('discovery.detail.spec.battery')}
        />
      )}
      <SpecTile
        icon={GaugeIcon}
        value={format.number(car.mileageKm)}
        unit="km"
        label={t('filters.mileage')}
      />
      <SpecTile
        icon={CogIcon}
        value={t(`enums.transmission.${car.transmission}`)}
        label={t('filters.transmission')}
      />
      <SpecTile
        icon={WaypointsIcon}
        value={t(`enums.drive.${car.drive}`)}
        label={t('filters.drive')}
      />
    </div>
  )
}

/** Exterior and interior colour row. */
export function ColourRow({ car }: { car: CarView }) {
  const t = useT()
  const dot = (hex: string) => (
    <span
      aria-hidden
      className="size-5 shrink-0 rounded-full border border-line"
      style={{ backgroundColor: hex }}
    />
  )
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="flex items-center gap-3 rounded-tile bg-surface-2 px-4 py-3">
        {dot(car.exteriorColour.hex)}
        <div className="min-w-0">
          <p className="text-small text-muted">{t('discovery.detail.exterior')}</p>
          <p className="truncate text-small font-bold text-ink">{car.exteriorColour.name}</p>
        </div>
      </div>
      <div className="flex items-center gap-3 rounded-tile bg-surface-2 px-4 py-3">
        {dot(car.interiorColour.hex)}
        <div className="min-w-0">
          <p className="text-small text-muted">{t('discovery.detail.interior')}</p>
          <p className="truncate text-small font-bold text-ink">{car.interiorColour.name}</p>
        </div>
      </div>
    </div>
  )
}

/** "Also available in": the seller's other units of the same model; hidden without any. */
export function AlsoAvailable({ car, onPick }: { car: CarView; onPick: (slug: string) => void }) {
  const t = useT()
  const format = useFormat()
  const also = useAlsoAvailable(car.id)
  const others = also.data ?? []
  if (others.length === 0) return null
  const units = [car, ...others]
  return (
    <div className="flex flex-col gap-3 rounded-tile border border-line p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-small font-bold text-ink">{t('discovery.detail.alsoAvailable')}</p>
        <ColourSwatches
          size="sm"
          multiple={false}
          label={t('discovery.detail.alsoAvailable')}
          value={[car.slug]}
          onValueChange={(next) => {
            const slug = next[0]
            if (slug && slug !== car.slug) onPick(slug)
          }}
          options={units.map((u) => ({
            value: u.slug,
            label: `${u.exteriorColour.name}, ${u.year}`,
            hex: u.exteriorColour.hex,
            light: LIGHT_FAMILIES.has(u.exteriorColour.family),
          }))}
        />
      </div>
      <ul className="flex flex-col gap-1">
        {others.map((u) => (
          <li key={u.id}>
            <Link
              to={`/cars/${u.slug}`}
              className="flex items-center justify-between gap-3 rounded-btn px-1 py-1.5 text-small hover:bg-surface-2"
            >
              <span className="truncate text-ink-2">
                {u.exteriorColour.name} · {u.year} · {format.km(u.mileageKm)}
              </span>
              <PriceTag price={u.price} compact size="sm" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Price with Negotiable / Finance / Trade-in / VAT tags. */
export function PriceBlock({ car, size = 'xl' }: { car: CarView; size?: 'lg' | 'xl' }) {
  const t = useT()
  const tags = [
    car.negotiable ? t('common.negotiable') : null,
    car.financeAvailable ? t('common.finance') : null,
    car.tradeInAccepted ? t('common.tradeIn') : null,
    car.vatInfo ? t(`enums.vatInfo.${car.vatInfo}`) : null,
  ].filter((x): x is string => Boolean(x))
  return (
    <div className="flex flex-col gap-2">
      <PriceTag price={car.price} size={size} />
      {tags.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-gold bg-gold-soft px-3 py-1 text-small font-bold text-gold-ink"
            >
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

function countryName(code: string, locale: Locale): string {
  try {
    return new Intl.DisplayNames([locale === 'rw' ? 'rw' : 'en'], { type: 'region' }).of(code) ?? code
  } catch {
    return code
  }
}

/** Full spec list (VIN and plate never shown: "Hidden for privacy"). */
export function SpecList({ car }: { car: CarView }) {
  const t = useT()
  const format = useFormat()
  const locale = useLocale()
  const rows: [string, React.ReactNode][] = [
    [t('filters.make'), car.vehicle.make.name],
    [t('filters.model'), `${car.vehicle.model.name} (${car.vehicle.model.generation})`],
    [t('filters.trim'), car.vehicle.variant.trim],
    [t('filters.year'), car.year],
    [t('filters.condition'), t(`enums.condition.${car.condition}`)],
    [t('filters.body'), t(`enums.body.${car.bodyType}`)],
    [t('filters.mileage'), format.km(car.mileageKm)],
    [t('filters.fuel'), t(`enums.fuel.${car.fuel}`)],
    ...(car.engineCc ? ([[t('filters.engine'), format.cc(car.engineCc)]] as [string, string][]) : []),
    ...(car.cylinders
      ? ([[t('discovery.detail.spec.cylinders'), car.cylinders]] as [string, number][])
      : []),
    ...(car.hp ? ([[t('discovery.detail.spec.power'), format.hp(car.hp)]] as [string, string][]) : []),
    ...(car.batteryKwh
      ? ([[t('discovery.detail.spec.battery'), format.kwh(car.batteryKwh)]] as [string, string][])
      : []),
    [t('filters.transmission'), t(`enums.transmission.${car.transmission}`)],
    [t('filters.drive'), t(`enums.drive.${car.drive}`)],
    [t('discovery.detail.spec.steering'), t(`enums.steering.${car.steering}`)],
    [t('discovery.detail.spec.doorsSeats'), `${t('units.doors', { count: car.doors })} · ${t('units.seats', { count: car.seats })}`],
    [t('discovery.detail.exterior'), car.exteriorColour.name],
    [t('discovery.detail.interior'), car.interiorColour.name],
    [t('discovery.detail.spec.origin'), countryName(car.originCountry, locale)],
    [t('discovery.detail.spec.ref'), <span className="font-mono text-mono">{car.ref}</span>],
  ]
  const hidden = (
    <span className="inline-flex items-center gap-1.5 text-muted">
      <LockIcon aria-hidden className="size-4" strokeWidth={1.75} />
      {t('common.hiddenForPrivacy')}
    </span>
  )
  return (
    <dl className="grid gap-x-8 sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-4 border-b border-line py-3">
          <dt className="text-small text-muted">{label}</dt>
          <dd className="text-right text-small font-bold text-ink tabular-nums">{value}</dd>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-4 border-b border-line py-3">
        <dt className="text-small text-muted">{t('discovery.detail.spec.vin')}</dt>
        <dd className="text-right text-small font-semibold">
          {car.vinProvided ? hidden : <span className="text-muted">{t('common.notProvided')}</span>}
        </dd>
      </div>
      <div className="flex items-baseline justify-between gap-4 border-b border-line py-3">
        <dt className="text-small text-muted">{t('discovery.detail.spec.plate')}</dt>
        <dd className="text-right text-small font-semibold">
          {car.plateProvided ? hidden : <span className="text-muted">{t('common.notProvided')}</span>}
        </dd>
      </div>
    </dl>
  )
}

function pickText(text: LocalizedText, locale: Locale): string | undefined {
  return text[locale] ?? text.en ?? text.rw
}

/** History accordion, labelled "Seller-provided". */
export function HistoryAccordion({ car }: { car: CarView }) {
  const t = useT()
  const format = useFormat()
  const locale = useLocale()
  const issues = pickText(car.knownIssues, locale)
  const items: { key: string; title: string; summary: string; body?: React.ReactNode }[] = [
    {
      key: 'accident',
      title: t('discovery.detail.history.accident'),
      summary: t(`enums.accidentHistory.${car.accidentHistory}`),
    },
    {
      key: 'service',
      title: t('discovery.detail.history.service'),
      summary: t(`enums.serviceHistory.${car.serviceHistory}`),
    },
    {
      key: 'issues',
      title: t('discovery.detail.history.issues'),
      summary: issues ? t('discovery.detail.history.issuesDeclared') : t('discovery.detail.history.noIssues'),
      body: issues,
    },
    {
      key: 'origin',
      title: t('discovery.detail.history.origin'),
      summary: `${t(`enums.importStatus.${car.importStatus}`)} · ${countryName(car.originCountry, locale)}`,
      body: car.customsCleared ? t('discovery.detail.history.customsCleared') : t('discovery.detail.history.customsPending'),
    },
    {
      key: 'owners',
      title: t('discovery.detail.history.owners'),
      summary: t('units.owners', { count: car.previousOwners }),
    },
    {
      key: 'inspection',
      title: t('discovery.detail.history.inspection'),
      summary: car.inspection
        ? t('discovery.detail.history.inspectedBy', {
            by: car.inspection.by,
            date: format.date(car.inspection.at),
          })
        : t('discovery.detail.history.noInspection'),
      body: car.inspection ? pickText(car.inspection.summary, locale) : undefined,
    },
  ]
  return (
    <Accordion type="multiple" className="flex flex-col">
      {items.map((item) => (
        <AccordionItem key={item.key} value={item.key}>
          <AccordionTrigger>
            <span className="flex min-w-0 flex-col items-start gap-0.5 text-left">
              <span className="text-body font-bold text-ink">{item.title}</span>
              <span className="text-small font-medium text-muted">{item.summary}</span>
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <p className="text-body text-ink-2">{item.body ?? item.summary}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

/** Description with an EN / RW toggle; labels the original language when only one exists. */
export function Description({ text }: { text: LocalizedText }) {
  const t = useT()
  const locale = useLocale()
  const available = (['en', 'rw'] as const).filter((l) => Boolean(text[l]))
  const [lang, setLang] = React.useState<Locale>(available.includes(locale) ? locale : (available[0] ?? 'en'))
  if (available.length === 0) return null
  const shown = text[lang] ?? text[available[0]!]
  return (
    <DetailSection
      title={t('common.description')}
      aside={
        available.length > 1 ? (
          <div role="radiogroup" aria-label={t('discovery.detail.language')} className="inline-flex gap-1 rounded-full bg-surface-2 p-1">
            {available.map((l) => (
              <button
                key={l}
                type="button"
                role="radio"
                aria-checked={lang === l}
                onClick={() => setLang(l)}
                className={cn(
                  'h-9 min-w-11 rounded-full px-3 text-small font-bold transition-colors duration-200 ease-out',
                  lang === l ? 'bg-surface text-gold-ink shadow-card' : 'text-ink-2 hover:text-ink',
                )}
              >
                {t(`common.languageShort.${l}`)}
              </button>
            ))}
          </div>
        ) : (
          <span className="text-small text-muted">
            {t('common.originalLanguage', {
              language: available[0] === 'rw' ? t('common.kinyarwanda') : t('common.english'),
            })}
          </span>
        )
      }
    >
      <p lang={lang} className="text-body whitespace-pre-line text-ink-2">
        {shown}
      </p>
    </DetailSection>
  )
}

export function ViewingLocation({ car }: { car: CarView }) {
  const t = useT()
  return (
    <div className="flex items-start gap-3 rounded-tile bg-surface-2 p-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-gold-ink shadow-card">
        <MapPinIcon aria-hidden className="size-4.5" strokeWidth={1.75} />
      </span>
      <div className="min-w-0">
        <p className="text-small text-muted">{t('discovery.detail.viewing')}</p>
        <p className="text-body font-bold text-ink">{car.viewingLocation}</p>
        <p className="text-small text-ink-2">{car.location.displayName}</p>
      </div>
    </div>
  )
}

export function SafetyNote() {
  const t = useT()
  return (
    <div className="flex items-start gap-3 rounded-tile border border-gold bg-gold-soft p-4">
      <ShieldAlertIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-gold-ink" strokeWidth={1.75} />
      <div>
        <p className="text-body font-bold text-ink">{t('discovery.detail.safetyTitle')}</p>
        <p className="mt-0.5 text-small text-ink-2">{t('discovery.detail.safetyBody')}</p>
        <Link to="/safety" className="mt-1 inline-flex h-9 items-center text-small font-bold text-gold-ink hover:underline">
          {t('discovery.home.safety.cta')}
        </Link>
      </div>
    </div>
  )
}

export function InspectionNote() {
  const t = useT()
  return (
    <p className="flex items-center gap-2 text-small text-muted">
      <ClipboardCheckIcon aria-hidden className="size-4" strokeWidth={1.75} />
      {t('common.sellerProvided')}
    </p>
  )
}

export function SimilarCars({ car }: { car: CarView }) {
  const t = useT()
  const similar = useSimilarCars(car.id, 8)
  const list = similar.data ?? []
  if (list.length === 0) return null
  return (
    <section aria-labelledby="similar-cars" className="border-t border-line pt-8">
      <SectionHeading id="similar-cars" title={t('discovery.detail.similar')} />
      <Rail
        label={t('discovery.detail.similar')}
        itemClassName="w-[82%] max-w-[320px] sm:w-[300px] lg:w-[calc((100%-60px)/4)] lg:max-w-none"
      >
        {list.map((c) => (
          <CarCard key={c.id} car={c} variant="grid" className="w-full" />
        ))}
      </Rail>
    </section>
  )
}
