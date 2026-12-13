import {
  ArrowRightIcon,
  ChevronRightIcon,
  ShieldCheckIcon,
  StoreIcon,
  WrenchIcon,
} from 'lucide-react'
import * as React from 'react'
import { Link, useNavigate } from 'react-router'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { BRAND } from '@/config/brand'
import { useFormat, useT } from '@/lib/i18n'
import { partSearchString } from '@/lib/search-params'
import { cn } from '@/lib/utils'
import { useMakes, useModels, useModelYears } from '@/services/queries'
import type { MakeOption } from '@/services/types'
import { BODY_TYPES } from '@/types'
import { SectionHeading, SeeAllLink } from '../rail'

function monogram(name: string) {
  const letters = name.replace(/[^A-Za-z]/g, '')
  return letters.slice(0, 2).toUpperCase()
}

/** Horizontal body-type shortcuts into /cars. */
export function BodyTypeChips({ className }: { className?: string }) {
  const t = useT()
  const chip =
    'inline-flex h-10 shrink-0 snap-start items-center rounded-full border px-4 text-small font-semibold whitespace-nowrap transition-colors duration-200 ease-out'
  return (
    <nav aria-label={t('discovery.home.bodyTypes')} className={className}>
      <ul className="no-scrollbar -mx-5 flex snap-x gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
        <li>
          <Link
            to="/cars"
            className={cn(chip, 'border-gold bg-gold-soft font-bold text-gold-ink hover:bg-gold-press')}
          >
            {t('discovery.home.allCars')}
          </Link>
        </li>
        {BODY_TYPES.filter((b) => b !== 'coupe').map((body) => (
          <li key={body}>
            <Link
              to={`/cars?body=${body}`}
              className={cn(
                chip,
                'border-line bg-surface text-ink-2 hover:border-gold hover:text-ink active:bg-gold-soft',
              )}
            >
              {t(`enums.body.${body}`)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function MakeTile({ make, size = 'md' }: { make: MakeOption; size?: 'md' | 'lg' }) {
  const t = useT()
  return (
    <Link
      to={`/cars?make=${make.slug}`}
      aria-label={t('discovery.home.makeLink', { make: make.name, count: make.count })}
      className="group flex flex-col items-center gap-2 rounded-tile py-1 focus-visible:outline-offset-0"
    >
      <span
        className={cn(
          'flex items-center justify-center rounded-full border border-line bg-surface font-extrabold tracking-wordmark text-gold-ink shadow-card transition-[border-color,background-color,transform] duration-200 ease-out group-hover:border-gold group-active:bg-gold-soft motion-safe:group-hover:-translate-y-0.5',
          size === 'lg' ? 'size-18 text-h2' : 'size-15 text-h3',
        )}
      >
        {monogram(make.name)}
      </span>
      <span className="flex max-w-full flex-col items-center leading-tight">
        <span className="max-w-full truncate text-small font-semibold text-ink">{make.name}</span>
        <span className="text-small text-muted tabular-nums">{make.count}</span>
      </span>
    </Link>
  )
}

/** "More": every make with listings, A–Z, with counts. */
function MakesSheet({ makes }: { makes: readonly MakeOption[] }) {
  const t = useT()
  const groups = React.useMemo(() => {
    const sorted = [...makes].sort((a, b) => a.name.localeCompare(b.name))
    const map = new Map<string, MakeOption[]>()
    for (const make of sorted) {
      const letter = make.name.charAt(0).toUpperCase()
      map.set(letter, [...(map.get(letter) ?? []), make])
    }
    return [...map.entries()]
  }, [makes])

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          className="group flex w-full flex-col items-center gap-2 rounded-tile py-1 focus-visible:outline-offset-0"
        >
          <span className="flex size-15 items-center justify-center rounded-full border border-gold bg-gold-soft text-gold-ink transition-colors duration-200 ease-out group-hover:bg-gold-press">
            <ArrowRightIcon aria-hidden className="size-5" strokeWidth={1.75} />
          </span>
          <span className="flex flex-col items-center leading-tight">
            <span className="text-small font-semibold text-ink">{t('discovery.home.moreMakes')}</span>
            <span className="text-small text-muted">{t('discovery.home.aToZ')}</span>
          </span>
        </button>
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>{t('discovery.home.allMakes')}</SheetTitle>
          <SheetDescription>
            {t('discovery.home.allMakesBody', { count: makes.length })}
          </SheetDescription>
        </SheetHeader>
        <SheetBody>
          {groups.map(([letter, list]) => (
            <section key={letter} aria-label={letter} className="mb-4">
              <p className="mb-1 text-badge text-gold-ink uppercase">{letter}</p>
              <ul className="divide-y divide-line">
                {list.map((make) => (
                  <li key={make.id}>
                    <Link
                      to={`/cars?make=${make.slug}`}
                      className="flex h-12 items-center justify-between gap-3 rounded-btn px-2 text-body font-semibold text-ink hover:bg-surface-2 active:bg-gold-soft"
                    >
                      {make.name}
                      <span className="text-small text-muted tabular-nums">
                        {t('discovery.home.carsCount', { count: make.count })}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}

/** "Browse by make": the seven makes with the most cars (real counts), plus an A–Z sheet. */
export function MakeGrid({
  className,
  columns = 4,
}: {
  className?: string
  /** 4 on phones (4×2 like ref 01); 8 on the desktop band */
  columns?: 4 | 8
}) {
  const t = useT()
  const makes = useMakes({ withListingsOnly: true })
  const list = [...(makes.data ?? [])].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  const shown = list.slice(0, columns === 8 ? 15 : 7)

  return (
    <section aria-labelledby="home-makes" className={className}>
      <SectionHeading
        id="home-makes"
        title={t('discovery.home.browseByMake')}
        action={<SeeAllLink to="/cars">{t('discovery.home.seeAllCars')}</SeeAllLink>}
      />
      <ul
        className={cn(
          'grid gap-x-2 gap-y-5',
          columns === 8 ? 'grid-cols-4 md:grid-cols-8' : 'grid-cols-4',
        )}
      >
        {makes.isPending
          ? Array.from({ length: 8 }, (_, i) => (
              <li key={i} className="flex flex-col items-center gap-2">
                <Skeleton className="size-15 rounded-full" />
                <Skeleton className="h-3 w-14" />
              </li>
            ))
          : shown.map((make) => (
              <li key={make.id}>
                <MakeTile make={make} />
              </li>
            ))}
        {makes.data ? (
          <li>
            <MakesSheet makes={list} />
          </li>
        ) : null}
      </ul>
    </section>
  )
}

const card = 'rounded-sheet border border-line bg-surface p-5 shadow-card md:p-7'

function CardIcon({
  children,
  tone = 'plain',
}: {
  children: React.ReactNode
  tone?: 'plain' | 'gold'
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-full',
        tone === 'gold'
          ? 'border border-gold bg-surface text-gold-ink'
          : 'bg-surface-2 text-gold-ink',
      )}
    >
      {children}
    </span>
  )
}

const ANY = '__any'

/** "Shop parts by vehicle": make → model → year, then /parts with the vehicle in the URL. */
export function ShopByVehicleCard({ className }: { className?: string }) {
  const t = useT()
  const navigate = useNavigate()
  const [makeId, setMakeId] = React.useState<string>()
  const [modelId, setModelId] = React.useState<string>()
  const [year, setYear] = React.useState<number>()
  const makes = useMakes()
  const models = useModels(makeId)
  const years = useModelYears(modelId)

  const go = () =>
    navigate(`/parts${partSearchString({ vehicle: { makeId, modelId, year } })}`)

  const label = 'text-small font-semibold text-ink-2'

  return (
    <section aria-labelledby="home-vehicle" className={cn(card, 'flex flex-col gap-5', className)}>
      <div className="flex items-start gap-4">
        <CardIcon>
          <WrenchIcon className="size-5" strokeWidth={1.75} />
        </CardIcon>
        <div>
          <h2 id="home-vehicle" className="text-h3 text-ink md:text-h2">
            {t('discovery.home.shopByVehicle.title')}
          </h2>
          <p className="mt-1 text-body text-ink-2">{t('discovery.home.shopByVehicle.body')}</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className={label}>{t('filters.make')}</span>
          <Select
            value={makeId ?? ANY}
            onValueChange={(v) => {
              setMakeId(v === ANY ? undefined : v)
              setModelId(undefined)
              setYear(undefined)
            }}
          >
            <SelectTrigger aria-label={t('filters.make')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>{t('filters.anyMake')}</SelectItem>
              {(makes.data ?? []).map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className={label}>{t('filters.model')}</span>
          <Select
            value={modelId ?? ANY}
            disabled={!makeId}
            onValueChange={(v) => {
              setModelId(v === ANY ? undefined : v)
              setYear(undefined)
            }}
          >
            <SelectTrigger aria-label={t('filters.model')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>
                {makeId ? t('filters.anyModel') : t('filters.chooseMakeFirst')}
              </SelectItem>
              {(models.data ?? []).map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className={label}>{t('filters.year')}</span>
          <Select
            value={year ? String(year) : ANY}
            disabled={!modelId}
            onValueChange={(v) => setYear(v === ANY ? undefined : Number(v))}
          >
            <SelectTrigger aria-label={t('filters.year')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>{t('filters.any')}</SelectItem>
              {(years.data ?? []).map((y) => (
                <SelectItem key={y} value={String(y)}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
      </div>
      <Button type="button" onClick={go} className="self-start">
        {t('discovery.home.shopByVehicle.cta')}
        <ChevronRightIcon aria-hidden strokeWidth={1.75} />
      </Button>
    </section>
  )
}

/** "Selling a car or parts?" (white and gold per D-001, never a black card). */
export function SellCard({
  className,
  carCount,
  partCount,
}: {
  className?: string
  carCount?: number
  partCount?: number
}) {
  const t = useT()
  const format = useFormat()
  return (
    <section
      aria-labelledby="home-sell"
      className={cn(
        'relative flex flex-col gap-5 overflow-hidden rounded-sheet border border-gold bg-gold-soft p-5 md:p-7',
        className,
      )}
    >
      <div className="flex items-start gap-4">
        <CardIcon tone="gold">
          <StoreIcon className="size-5" strokeWidth={1.75} />
        </CardIcon>
        <div>
          <h2 id="home-sell" className="text-h3 text-ink md:text-h2">
            {t('discovery.home.sell.title')}
          </h2>
          <p className="mt-1 text-body text-ink-2">{t('discovery.home.sell.body')}</p>
        </div>
      </div>
      {carCount !== undefined && partCount !== undefined ? (
        <dl className="grid grid-cols-2 gap-3">
          <div className="rounded-tile bg-surface p-4">
            <dt className="text-small text-muted">{t('discovery.home.sell.liveCars')}</dt>
            <dd className="text-h2 text-ink tabular-nums">{format.number(carCount)}</dd>
          </div>
          <div className="rounded-tile bg-surface p-4">
            <dt className="text-small text-muted">{t('discovery.home.sell.liveParts')}</dt>
            <dd className="text-h2 text-ink tabular-nums">{format.number(partCount)}</dd>
          </div>
        </dl>
      ) : null}
      <Button asChild className="mt-auto self-start">
        <Link to="/sell">
          {t('discovery.home.sell.cta')}
          <ChevronRightIcon aria-hidden strokeWidth={1.75} />
        </Link>
      </Button>
    </section>
  )
}

/** "Buy safely": three concrete tips and a link to /safety. */
export function SafetyCard({ className }: { className?: string }) {
  const t = useT()
  const tips = [
    t('discovery.home.safety.tip1'),
    t('discovery.home.safety.tip2'),
    t('discovery.home.safety.tip3'),
  ]
  return (
    <section aria-labelledby="home-safety" className={cn(card, className)}>
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:gap-10">
        <div className="flex items-center gap-4 md:w-64 md:shrink-0 md:flex-col md:items-start">
          <CardIcon>
            <ShieldCheckIcon className="size-5" strokeWidth={1.75} />
          </CardIcon>
          <div>
            <h2 id="home-safety" className="text-h3 text-ink md:text-h2">
              {t('discovery.home.safety.title')}
            </h2>
            <Link
              to="/safety"
              className="mt-1 hidden h-11 items-center gap-1 rounded-full text-small font-bold text-gold-ink hover:underline md:inline-flex"
            >
              {t('discovery.home.safety.cta')}
              <ChevronRightIcon aria-hidden className="size-4" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
        <ol className="grid flex-1 gap-4 md:grid-cols-3 md:gap-6">
          {tips.map((tip, index) => (
            <li key={tip} className="flex gap-3 md:flex-col">
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full border border-gold bg-surface text-small font-bold text-gold-ink tabular-nums"
              >
                {index + 1}
              </span>
              <p className="text-body text-ink-2">{tip}</p>
            </li>
          ))}
        </ol>
      </div>
      <Link
        to="/safety"
        className="mt-3 inline-flex h-11 items-center gap-1 rounded-full text-small font-bold text-gold-ink hover:underline md:hidden"
      >
        {t('discovery.home.safety.cta')}
        <ChevronRightIcon aria-hidden className="size-4" strokeWidth={1.75} />
      </Link>
    </section>
  )
}

/** Small brand mark used in the mobile Home header. */
export function HomeWordmark() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-1.5 rounded-btn text-h3 font-extrabold tracking-wordmark text-ink uppercase"
    >
      {BRAND.name}
      <span aria-hidden className="size-1.5 bg-gold" />
    </Link>
  )
}
