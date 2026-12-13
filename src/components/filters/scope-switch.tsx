import { Link } from 'react-router'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface ScopeSwitchProps {
  /** the page this panel belongs to */
  current: 'cars' | 'parts'
  className?: string
}

/** "Cars | Spare parts" (ref 05): a segmented switch of two links, /cars ↔ /parts. */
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
      className={cn('flex h-11 gap-0.5 rounded-full bg-surface-2 p-1', className)}
    >
      {items.map((item) => {
        const active = item.key === current
        return (
          <Link
            key={item.key}
            to={item.to}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'relative flex flex-1 items-center justify-center rounded-full border text-body font-semibold',
              'transition-[color,background-color,border-color] duration-200 ease-out after:absolute after:inset-x-0 after:-inset-y-1',
              active
                ? 'border-gold bg-gold-soft font-bold text-gold-ink'
                : 'border-transparent text-ink-2 hover:bg-surface hover:text-ink active:bg-surface',
            )}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export { ScopeSwitch, type ScopeSwitchProps }
