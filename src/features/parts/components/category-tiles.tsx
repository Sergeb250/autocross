import {
  BatteryChargingIcon,
  CarFrontIcon,
  CircleDotIcon,
  CogIcon,
  Disc3Icon,
  FilterIcon,
  PackageIcon,
  Settings2Icon,
  ThermometerIcon,
  WavesIcon,
  ZapIcon,
  type LucideIcon,
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { useLocale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { CategoryFacet } from '@/types'

/** Category icon names from the catalogue (PartCategory.icon) → lucide components. */
const ICONS: Record<string, LucideIcon> = {
  'battery-charging': BatteryChargingIcon,
  'car-front': CarFrontIcon,
  'circle-dot': CircleDotIcon,
  cog: CogIcon,
  'disc-3': Disc3Icon,
  filter: FilterIcon,
  'settings-2': Settings2Icon,
  thermometer: ThermometerIcon,
  waves: WavesIcon,
  zap: ZapIcon,
}

interface CategoryTilesProps {
  categories?: readonly CategoryFacet[]
  loading?: boolean
  active?: string
  onSelect: (slug: string | undefined) => void
  className?: string
}

/** Category tiles with part counts: a scroll row on phones, a 5-column grid from 1024px. */
export function CategoryTiles({
  categories,
  loading,
  active,
  onSelect,
  className,
}: CategoryTilesProps) {
  const t = useT()
  const locale = useLocale()

  return (
    <section aria-labelledby="part-categories-title" className={cn('min-w-0', className)}>
      <h2 id="part-categories-title" className="mb-3 text-h3 text-ink">
        {t('parts.list.categoriesTitle')}
      </h2>
      <ul className="-mx-5 flex snap-x [scrollbar-width:none] gap-3 overflow-x-auto px-5 pb-1 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0 lg:gap-4">
        {loading && !categories
          ? Array.from({ length: 10 }, (_, i) => (
              <li key={i} className="w-36 shrink-0 md:w-auto">
                <Skeleton className="h-[88px] rounded-tile" />
              </li>
            ))
          : (categories ?? []).map((category) => {
              const Icon = (category.icon && ICONS[category.icon]) || PackageIcon
              const name = locale === 'rw' ? category.name.rw : category.name.en
              const selected = active === category.slug
              return (
                <li key={category.id} className="w-36 shrink-0 snap-start md:w-auto">
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelect(selected ? undefined : category.slug)}
                    className={cn(
                      'flex h-full min-h-[88px] w-full flex-col items-start gap-2 rounded-tile border p-3 text-left',
                      'transition-[background-color,border-color] duration-200 ease-out',
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold',
                      selected
                        ? 'border-gold bg-gold-soft'
                        : 'border-line bg-surface hover:border-gold active:bg-gold-soft',
                      category.count === 0 && !selected && 'opacity-60',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex size-9 items-center justify-center rounded-full',
                        selected ? 'bg-surface text-gold-ink' : 'bg-gold-soft text-gold-ink',
                      )}
                    >
                      <Icon strokeWidth={1.75} className="size-4.5" />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span
                        className={cn(
                          'line-clamp-1 text-small font-bold',
                          selected ? 'text-gold-ink' : 'text-ink',
                        )}
                      >
                        {name}
                      </span>
                      <span className="text-small text-muted tabular-nums">
                        {t('parts.list.categoryCount', { count: category.count })}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
      </ul>
    </section>
  )
}
