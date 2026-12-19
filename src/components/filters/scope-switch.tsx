import { Link } from 'react-router'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface ScopeSwitchProps {
  /** the page this panel belongs to */
  current: 'cars' | 'parts'
  className?: string
}

/**
 * "Cars | Spare parts" (ref 05) as an Untitled segmented control: a gray-50 track with a 1px
 * ring; the current page is the white segment with the sm shadow. Two links, /cars ↔ /parts.
 */
function ScopeSwitch({ current, className }: ScopeSwitchProps) {
  const t = useT()
  const items = [
    { key: 'cars' as const, to: '/cars', label: t('nav.cars') },
    { key: 'parts' as const, to: '/parts', label: t('nav.parts') },
  ]
  return (
    <nav
      aria-label={t('filters.scope.label')}
      data-slot="scope-switch"
      className={cn(
        'grid grid-cols-2 gap-1 rounded-lg bg-surface-2 p-1 ring-1 ring-line ring-inset',
        className,
      )}
    >
      {items.map((item) => {
        const active = item.key === current
        return (
          <Link
            key={item.key}
            to={item.to}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'relative flex h-9 min-w-0 items-center justify-center rounded-md px-3 text-sm font-semibold',
              'transition-[color,background-color,box-shadow] duration-100 ease-linear after:absolute after:inset-x-0 after:-inset-y-1',
              active
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-3 hover:bg-surface/70 hover:text-ink-2',
            )}
          >
            <span className="truncate">{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

export { ScopeSwitch, type ScopeSwitchProps }
