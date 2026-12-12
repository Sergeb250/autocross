import { CarFrontIcon, HouseIcon, PlusIcon, UserRoundIcon, WrenchIcon, type LucideIcon } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useRequireAuth } from '@/components/auth/auth-gate'
import { StableText } from '@/components/ui/stable-label'
import { useT, type TFunction } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface Item {
  to: string
  label: (t: TFunction) => string
  icon: LucideIcon
  /** path prefixes that make the item current */
  match: (pathname: string) => boolean
  sell?: boolean
}

const startsWithAny = (pathname: string, prefixes: string[]) =>
  prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))

const ITEMS: Item[] = [
  { to: '/', label: (t) => t('nav.home'), icon: HouseIcon, match: (p) => p === '/' },
  {
    to: '/cars',
    label: (t) => t('nav.cars'),
    icon: CarFrontIcon,
    match: (p) => startsWithAny(p, ['/cars', '/showroom']),
  },
  {
    to: '/parts',
    label: (t) => t('nav.parts'),
    icon: WrenchIcon,
    match: (p) => startsWithAny(p, ['/parts']),
  },
  {
    to: '/sell',
    label: (t) => t('nav.sell'),
    icon: PlusIcon,
    match: (p) => startsWithAny(p, ['/sell']),
    sell: true,
  },
  {
    to: '/account',
    label: (t) => t('nav.account'),
    icon: UserRoundIcon,
    match: (p) => startsWithAny(p, ['/account', '/favorites', '/saved-searches']),
  },
]

/**
 * Phone navigation (below 768px): a floating bar in white at 80% with a backdrop blur (the only
 * glass in the product), radius 28, float shadow, 12px from the screen edges and above the
 * home indicator. Home · Cars · Spare parts · Sell · Account. Sell sits in a 40px white circle
 * with a gold border; the current item has a gold-ink icon and a bold label.
 */
function BottomNav({ className }: { className?: string }) {
  const t = useT()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const requireAuth = useRequireAuth()

  return (
    <nav
      aria-label={t('nav.mainNavigation')}
      data-slot="bottom-nav"
      className={cn(
        'fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom))] z-40 md:hidden',
        'rounded-sheet border border-line/70 bg-surface/80 shadow-float backdrop-blur-xl',
        className,
      )}
    >
      <ul className="grid h-17 grid-cols-5 items-center px-1.5">
        {ITEMS.map((item) => {
          const current = item.match(pathname)
          const Icon = item.icon
          return (
            <li key={item.to} className="flex justify-center">
              <Link
                to={item.to}
                aria-current={current ? 'page' : undefined}
                onClick={
                  item.sell
                    ? (event) => {
                        event.preventDefault()
                        requireAuth('sell', () => navigate('/sell'))
                      }
                    : undefined
                }
                className={cn(
                  'group/item flex min-h-14 w-full flex-col items-center justify-center gap-0.5 rounded-tile px-1',
                  'text-badge font-medium tracking-normal normal-case',
                  'transition-colors duration-200 ease-out active:bg-gold-soft/70',
                  current ? 'font-bold text-gold-ink' : 'text-ink-2 hover:text-ink',
                )}
              >
                <span className="flex h-10 items-center justify-center">
                  {item.sell ? (
                    <span
                      className={cn(
                        'flex size-10 items-center justify-center rounded-full border border-gold bg-surface text-gold-ink shadow-card',
                        'transition-colors duration-200 ease-out group-hover/item:bg-gold-soft group-active/item:bg-gold-press',
                        current && 'bg-gold-soft',
                      )}
                    >
                      <Icon aria-hidden="true" strokeWidth={1.75} className="size-5" />
                    </span>
                  ) : (
                    <Icon aria-hidden="true" strokeWidth={current ? 2 : 1.75} className="size-5" />
                  )}
                </span>
                <span className="max-w-full truncate">
                  <StableText>{item.label(t)}</StableText>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export { BottomNav }
