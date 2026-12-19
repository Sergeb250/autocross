import {
  ArrowRightIcon,
  ShieldCheckIcon,
  StoreIcon,
  WrenchIcon,
} from 'lucide-react'
import * as React from 'react'
import { Link, useNavigate } from 'react-router'
import { FeaturedIcon } from '@/components/data'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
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
import { Skeleton } from '@/components/ui/skeleton'
import { BRAND } from '@/config/brand'
import { useFormat, useT } from '@/lib/i18n'
import { carSearchString, partSearchString } from '@/lib/search-params'
import { cn } from '@/lib/utils'
import {
  useCarCount,
  useCarFacets,
  useMakes,
  useModels,
  useModelYears,
} from '@/services/queries'
import type { MakeOption } from '@/services/types'
import { SectionHeading } from '../rail'

/** Two letters for a make tile ("Mercedes-Benz" → "ME"). Makes are text, never logos. */
function monogram(name: string) {
  return name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()
}

const CARD = 'rounded-card border border-line bg-surface shadow-xs'
const TILE_LINK = cn(
  'group/tile relative flex h-full min-w-0 flex-col rounded-card border border-line bg-surface shadow-xs',
  'transition-[box-shadow,border-color] duration-150 ease-out hover:border-line-strong hover:shadow-md',
)

/** Body-type quick filters: one chip per body type with its live count, into /cars. */
export function BodyTypeChips({ className }: { className?: string }) {
  const t = useT()
  const facets = useCarFacets({})
  const bodies = [...(facets.data?.body ?? [])]
    .filter((b) => b.count > 0)
    .sort((a, b) => b.count - a.count)
  const chip =
    'relative inline-flex h-10 shrink-0 snap-start items-center gap-1.5 rounded-md bg-surface px-3.5 text-sm font-semibold whitespace-nowrap text-ink-2 shadow-xs ring-1 ring-line-strong ring-inset transition-colors duration-100 ease-linear after:absolute after:inset-x-0 after:-inset-y-0.5 hover:bg-surface-2 hover:text-ink'

  return (
    <nav aria-label={t('discovery.home.bodyTypes')} className={cn('min-w-0', className)}>
      <ul className="-mx-4 no-scrollbar flex snap-x gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0">
        {facets.isPending
          ? Array.from({ length: 6 }, (_, i) => (
              <li key={i}>
                <Skeleton className="h-10 w-24 rounded-md" />
              </li>
            ))
          : bodies.map((body) => (
              <li key={body.value}>
                <Link to={`/cars${carSearchString({ body: [body.value] })}`} className={chip}>
                  {t(`enums.body.${body.value}`)}
                  <span className="font-medium text-ink-3 tabular-nums">{body.count}</span>
                </Link>
              </li>
            ))}
      </ul>
    </nav>
  )
}

/** Price brackets in RWF (major units), AUTO24 Rwanda style. */
const BUDGETS: { min?: number; max?: number }[] = [
  { max: 10_000_000 },
  { min: 10_000_001, max: 20_000_000 },
  { min: 20_000_001, max: 40_000_000 },
  { min: 40_000_001 },
]

function BudgetTile({ min, max }: { min?: number; max?: number }) {
  const t = useT()
  const format = useFormat()
  const count = useCarCount({ priceMin: min, priceMax: max })
  const money = (value: number) =>
    format.money({ amountMinor: value, currency: 'RWF' }, { compact: true })
  const label =
    min === undefined
      ? t('discovery.home.budget.upTo', { price: money(max ?? 0) })
      : max === undefined
        ? t('discovery.home.budget.over', { price: money(min - 1) })
        : t('discovery.home.budget.between', { min: money(min - 1), max: money(max) })

  return (
    <Link
      to={`/cars${carSearchString({ priceMin: min, priceMax: max })}`}
      className={cn(TILE_LINK, 'gap-1 p-4')}
    >
      <span className="text-md font-semibold text-ink tabular-nums">{label}</span>
      <span className="flex items-center justify-between gap-2 text-sm text-ink-3 tabular-nums">
        {count.data === undefined ? (
          <Skeleton className="h-4 w-16" />
        ) : (
          t('discovery.home.carsCount', { count: count.data })
        )}
        <ArrowRightIcon
          aria-hidden="true"
          strokeWidth={2}
          className="size-4 text-gray-400 transition-transform duration-150 ease-out group-hover/tile:translate-x-0.5 group-hover/tile:text-gray-500"
        />
      </span>
    </Link>
  )
}

/** "Shop by budget": four price brackets with live counts. */
export function BudgetShortcuts({ className }: { className?: string }) {
  const t = useT()
  return (
    <nav aria-labelledby="home-budget" className={className}>
      <h2 id="home-budget" className="mb-3 text-sm font-semibold text-ink-2">
        {t('discovery.home.budget.title')}
      </h2>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {BUDGETS.map((budget) => (
          <li key={`${budget.min ?? 0}-${budget.max ?? 'up'}`}>
            <BudgetTile {...budget} />
          </li>
        ))}
      </ul>
    </nav>
  )
}

function MakeTile({ make }: { make: MakeOption }) {
  const t = useT()
  return (
    <Link
      to={`/cars${carSearchString({ make: make.slug })}`}
      aria-label={t('discovery.home.makeLink', { make: make.name, count: make.count })}
      className={cn(TILE_LINK, 'items-center gap-2 px-2 py-4 text-center')}
    >
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-full bg-gray-100 text-md font-semibold text-gray-700 ring-1 ring-black/8 ring-inset transition-colors duration-150 group-hover/tile:bg-gold-50 group-hover/tile:text-gold-700 group-hover/tile:ring-gold-200"
      >
        {monogram(make.name)}
      </span>
      <span className="flex w-full min-w-0 flex-col">
        <span className="truncate text-xs font-semibold text-ink sm:text-sm">{make.name}</span>
        <span className="text-xs text-ink-3 tabular-nums">
          {t('discovery.home.carsCount', { count: make.count })}
        </span>
      </span>
    </Link>
  )
}

/** "All makes": every make with listings, A–Z, with counts, in a side sheet. */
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
          className={cn(TILE_LINK, 'w-full cursor-pointer items-center gap-2 px-2 py-4 text-center')}
        >
          <span
            aria-hidden="true"
            className="flex size-12 items-center justify-center rounded-full bg-surface text-ink-2 shadow-xs-skeuomorphic ring-1 ring-line-strong ring-inset"
          >
            <ArrowRightIcon className="size-5" strokeWidth={2} />
          </span>
          <span className="flex w-full min-w-0 flex-col">
            <span className="truncate text-xs font-semibold text-ink sm:text-sm">
              {t('discovery.home.moreMakes')}
            </span>
            <span className="text-xs text-ink-3">{t('discovery.home.aToZ')}</span>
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
              <p className="mb-1 px-2 text-xs font-semibold text-ink-3">{letter}</p>
              <ul className="flex flex-col">
                {list.map((make) => (
                  <li key={make.id}>
                    <Link
                      to={`/cars${carSearchString({ make: make.slug })}`}
                      className="flex min-h-11 items-center justify-between gap-3 rounded-md px-2 text-sm font-medium text-ink hover:bg-surface-2"
                    >
                      {make.name}
                      <span className="text-sm text-ink-3 tabular-nums">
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

/** "Browse by make": the makes with the most cars (live counts), plus the A–Z sheet. */
export function MakeGrid({ className }: { className?: string }) {
  const t = useT()
  const makes = useMakes({ withListingsOnly: true })
  const list = [...(makes.data ?? [])].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  )

  return (
    <section aria-labelledby="home-makes" className={className}>
      <SectionHeading
        id="home-makes"
        eyebrow={t('discovery.home.makesEyebrow', { count: list.length })}
        title={t('discovery.home.browseByMake')}
        description={t('discovery.home.browseByMakeBody')}
      />
      <ul className="grid grid-cols-4 gap-2 sm:gap-3 md:grid-cols-6 lg:grid-cols-8">
        {makes.isPending
          ? Array.from({ length: 8 }, (_, i) => (
              <li key={i}>
                <Skeleton className="h-[120px] rounded-card" />
              </li>
            ))
          : list.slice(0, 15).map((make, index) => (
              <li
                key={make.id}
                className={cn(index >= 7 && 'hidden md:block', index >= 11 && 'md:hidden lg:block')}
              >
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

const ANY = '__any'

/** "Shop parts by vehicle": make → model → year, then /parts with the vehicle in the URL. */
export function ShopByVehicleCard({ className }: { className?: string }) {
  const t = useT()
  const navigate = useNavigate()
  const id = React.useId()
  const [makeId, setMakeId] = React.useState<string>()
  const [modelId, setModelId] = React.useState<string>()
  const [year, setYear] = React.useState<number>()
  const makes = useMakes()
  const models = useModels(makeId)
  const years = useModelYears(modelId)

  const go = () => navigate(`/parts${partSearchString({ vehicle: { makeId, modelId, year } })}`)

  const field = (key: string, label: string, control: React.ReactNode) => (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={`${id}-${key}`} className="text-sm font-medium text-ink-2">
        {label}
      </Label>
      {control}
    </div>
  )

  return (
    <section
      aria-labelledby="home-vehicle"
      className={cn(CARD, 'flex flex-col gap-6 p-5 md:p-6', className)}
    >
      <div className="flex items-start gap-4">
        <FeaturedIcon icon={WrenchIcon} theme="modern" size="lg" />
        <div className="min-w-0">
          <h2 id="home-vehicle" className="text-lg font-semibold text-ink">
            {t('discovery.home.shopByVehicle.title')}
          </h2>
          <p className="mt-1 text-sm text-ink-3">{t('discovery.home.shopByVehicle.body')}</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {field(
          'make',
          t('filters.make'),
          <Select
            value={makeId ?? ANY}
            onValueChange={(v) => {
              setMakeId(v === ANY ? undefined : v)
              setModelId(undefined)
              setYear(undefined)
            }}
          >
            <SelectTrigger id={`${id}-make`} className="h-11">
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
          </Select>,
        )}
        {field(
          'model',
          t('filters.model'),
          <Select
            value={modelId ?? ANY}
            disabled={!makeId}
            onValueChange={(v) => {
              setModelId(v === ANY ? undefined : v)
              setYear(undefined)
            }}
          >
            <SelectTrigger id={`${id}-model`} className="h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>{t('filters.anyModel')}</SelectItem>
              {(models.data ?? []).map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>,
        )}
        {field(
          'year',
          t('filters.year'),
          <Select
            value={year ? String(year) : ANY}
            disabled={!modelId}
            onValueChange={(v) => setYear(v === ANY ? undefined : Number(v))}
          >
            <SelectTrigger id={`${id}-year`} className="h-11 tabular-nums">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>{t('filters.any')}</SelectItem>
              {(years.data ?? []).map((y) => (
                <SelectItem key={y} value={String(y)} className="tabular-nums">
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>,
        )}
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="button" size="lg" onClick={go}>
          {t('discovery.home.shopByVehicle.cta')}
          <ArrowRightIcon aria-hidden="true" strokeWidth={2} />
        </Button>
        <p className="text-sm text-ink-3">{t('discovery.home.shopByVehicle.note')}</p>
      </div>
    </section>
  )
}

/** "Selling a car or parts?" (white Untitled card, D-021: no dark panels). */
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
      className={cn(CARD, 'flex flex-col gap-6 bg-surface-2 p-5 md:p-6', className)}
    >
      <div className="flex items-start gap-4">
        <FeaturedIcon icon={StoreIcon} theme="modern" size="lg" />
        <div className="min-w-0">
          <h2 id="home-sell" className="text-lg font-semibold text-ink">
            {t('discovery.home.sell.title')}
          </h2>
          <p className="mt-1 text-sm text-ink-3">{t('discovery.home.sell.body')}</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-line bg-surface p-4 shadow-xs">
          <dt className="text-sm text-ink-3">{t('discovery.home.sell.liveCars')}</dt>
          <dd className="mt-1 text-display-xs font-semibold text-ink tabular-nums">
            {carCount === undefined ? <Skeleton className="h-8 w-16" /> : format.number(carCount)}
          </dd>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4 shadow-xs">
          <dt className="text-sm text-ink-3">{t('discovery.home.sell.liveParts')}</dt>
          <dd className="mt-1 text-display-xs font-semibold text-ink tabular-nums">
            {partCount === undefined ? <Skeleton className="h-8 w-16" /> : format.number(partCount)}
          </dd>
        </div>
      </dl>
      <ul className="flex flex-col gap-2 text-sm text-ink-2">
        <li className="flex gap-2">
          <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-gold-500" />
          {t('discovery.home.sell.point1')}
        </li>
        <li className="flex gap-2">
          <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-gold-500" />
          {t('discovery.home.sell.point2')}
        </li>
      </ul>
      <Button asChild size="lg" className="mt-auto self-start">
        <Link to="/sell">
          {t('discovery.home.sell.cta')}
          <ArrowRightIcon aria-hidden="true" strokeWidth={2} />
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
    <section aria-labelledby="home-safety" className={cn(CARD, 'p-5 md:p-8', className)}>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-12">
        <div className="flex flex-col gap-4 lg:w-72 lg:shrink-0">
          <FeaturedIcon icon={ShieldCheckIcon} theme="light" color="brand" size="lg" />
          <div>
            <h2 id="home-safety" className="text-display-xs font-semibold text-ink">
              {t('discovery.home.safety.title')}
            </h2>
            <p className="mt-2 text-md text-ink-3">{t('discovery.home.safety.body')}</p>
          </div>
          <Button asChild variant="secondary" className="self-start">
            <Link to="/safety">
              {t('discovery.home.safety.cta')}
              <ArrowRightIcon aria-hidden="true" strokeWidth={2} />
            </Link>
          </Button>
        </div>
        <ol className="grid flex-1 gap-4 md:grid-cols-3 md:gap-6">
          {tips.map((tip, index) => (
            <li
              key={tip}
              className="flex gap-3 rounded-lg border border-line bg-surface-2 p-4 md:flex-col md:p-5"
            >
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface text-sm font-semibold text-ink-2 shadow-xs ring-1 ring-line-strong ring-inset tabular-nums"
              >
                {index + 1}
              </span>
              <p className="text-sm text-ink-2 md:text-md">{tip}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** Small brand mark used in the phone Home header. */
export function HomeWordmark() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-1.5 rounded-xs font-brand text-xl font-extrabold tracking-wordmark text-ink uppercase"
    >
      {BRAND.name}
      <span aria-hidden="true" className="size-1.5 bg-gold" />
    </Link>
  )
}
