import {
  ArrowRightIcon,
  ChevronRightIcon,
  ShieldCheckIcon,
  StoreIcon,
  WrenchIcon,
} from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { BRAND } from '@/config/brand'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { BODY_TYPES } from '@/types'

/** Car makes are shown as text (never as manufacturer logos), most common in Kigali first. */
const HOME_MAKES = [
  { slug: 'toyota', name: 'Toyota' },
  { slug: 'nissan', name: 'Nissan' },
  { slug: 'mitsubishi', name: 'Mitsubishi' },
  { slug: 'suzuki', name: 'Suzuki' },
  { slug: 'hyundai', name: 'Hyundai' },
  { slug: 'kia', name: 'Kia' },
  { slug: 'volkswagen', name: 'Volkswagen' },
] as const

function monogram(name: string) {
  return name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()
}

export function SectionTitle({
  children,
  action,
}: {
  children: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <h2 className="text-h3 text-ink md:text-h2">{children}</h2>
      {action}
    </div>
  )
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
            className={cn(chip, 'border-gold bg-gold-soft text-gold-ink hover:bg-gold-press')}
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

/** "Browse by make": 4×2 round tiles with the make name, plus More. */
export function MakeGrid({ className }: { className?: string }) {
  const t = useT()
  return (
    <section aria-labelledby="home-makes" className={className}>
      <SectionTitle
        action={
          <Link
            to="/cars"
            className="inline-flex h-11 items-center gap-1 rounded-full px-2 text-small font-semibold text-gold-ink hover:bg-gold-soft"
          >
            {t('discovery.home.seeAllCars')}
            <ChevronRightIcon aria-hidden className="size-4" strokeWidth={1.75} />
          </Link>
        }
      >
        <span id="home-makes">{t('discovery.home.browseByMake')}</span>
      </SectionTitle>
      <ul className="grid grid-cols-4 gap-x-2 gap-y-5">
        {HOME_MAKES.map((make) => (
          <li key={make.slug}>
            <Link
              to={`/cars?make=${make.slug}`}
              className="group flex flex-col items-center gap-2 rounded-tile py-1 focus-visible:outline-offset-0"
            >
              <span className="flex size-14 items-center justify-center rounded-full border border-line bg-surface text-h3 font-extrabold tracking-wordmark text-gold-ink shadow-card transition-colors duration-200 ease-out group-hover:border-gold group-active:bg-gold-soft">
                {monogram(make.name)}
              </span>
              <span className="max-w-full truncate text-small text-ink-2 group-hover:text-ink">
                {make.name}
              </span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            to="/cars"
            className="group flex flex-col items-center gap-2 rounded-tile py-1 focus-visible:outline-offset-0"
          >
            <span className="flex size-14 items-center justify-center rounded-full border border-gold bg-gold-soft text-gold-ink transition-colors duration-200 ease-out group-hover:bg-gold-press">
              <ArrowRightIcon aria-hidden className="size-5" strokeWidth={1.75} />
            </span>
            <span className="text-small text-ink-2 group-hover:text-ink">
              {t('discovery.home.moreMakes')}
            </span>
          </Link>
        </li>
      </ul>
    </section>
  )
}

const card = 'rounded-card border border-line bg-surface p-5 shadow-card md:p-6'

function CardIcon({ children, tone = 'plain' }: { children: React.ReactNode; tone?: 'plain' | 'gold' }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-full',
        tone === 'gold' ? 'border border-gold bg-surface text-gold-ink' : 'bg-surface-2 text-gold-ink',
      )}
    >
      {children}
    </span>
  )
}

/** "Shop parts by vehicle": vehicle-first entry into /parts. */
export function ShopByVehicleCard({ className }: { className?: string }) {
  const t = useT()
  return (
    <section className={cn(card, 'flex flex-col gap-4', className)}>
      <div className="flex items-start gap-4">
        <CardIcon>
          <WrenchIcon className="size-5" strokeWidth={1.75} />
        </CardIcon>
        <div>
          <h2 className="text-h3 text-ink">{t('discovery.home.shopByVehicle.title')}</h2>
          <p className="mt-1 text-body text-ink-2">{t('discovery.home.shopByVehicle.body')}</p>
        </div>
      </div>
      <Button asChild variant="secondary" className="self-start">
        <Link to="/parts">
          {t('discovery.home.shopByVehicle.cta')}
          <ChevronRightIcon aria-hidden strokeWidth={1.75} />
        </Link>
      </Button>
    </section>
  )
}

/** "Selling a car or parts?" (white and gold per D-001, never a black card). */
export function SellCard({ className }: { className?: string }) {
  const t = useT()
  return (
    <section
      className={cn(
        'flex flex-col gap-4 rounded-card border border-gold bg-gold-soft p-5 md:p-6',
        className,
      )}
    >
      <div className="flex items-start gap-4">
        <CardIcon tone="gold">
          <StoreIcon className="size-5" strokeWidth={1.75} />
        </CardIcon>
        <div>
          <h2 className="text-h3 text-ink">{t('discovery.home.sell.title')}</h2>
          <p className="mt-1 text-body text-ink-2">{t('discovery.home.sell.body')}</p>
        </div>
      </div>
      <Button asChild className="self-start">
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
    <section className={cn(card, className)}>
      <div className="flex items-center gap-4">
        <CardIcon>
          <ShieldCheckIcon className="size-5" strokeWidth={1.75} />
        </CardIcon>
        <h2 className="text-h3 text-ink">{t('discovery.home.safety.title')}</h2>
      </div>
      <ol className="mt-4 grid gap-3 md:grid-cols-3 md:gap-6">
        {tips.map((tip, index) => (
          <li key={tip} className="flex gap-3">
            <span
              aria-hidden
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gold-soft text-small font-bold text-gold-ink tabular-nums"
            >
              {index + 1}
            </span>
            <p className="text-body text-ink-2">{tip}</p>
          </li>
        ))}
      </ol>
      <Link
        to="/safety"
        className="mt-4 inline-flex h-11 items-center gap-1 rounded-full text-small font-semibold text-gold-ink hover:underline"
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
