import { SearchIcon, SlidersHorizontalIcon } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type Scope = 'cars' | 'parts'

/**
 * Home search: Cars | Spare parts scope and a query. Submitting opens the results page with the
 * query in the URL (?q=…), where the search parser recognises model names and part numbers.
 */
export function HomeSearch({ className }: { className?: string }) {
  const t = useT()
  const navigate = useNavigate()
  const inputId = useId()
  const [scope, setScope] = useState<Scope>('cars')
  const [query, setQuery] = useState('')

  const target = scope === 'cars' ? '/cars' : '/parts'
  const go = (q: string) => {
    const trimmed = q.trim()
    navigate(trimmed ? `${target}?q=${encodeURIComponent(trimmed)}` : target)
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    go(query)
  }

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div
        role="radiogroup"
        aria-label={t('discovery.home.scopeLabel')}
        className="inline-flex w-fit gap-1 rounded-full bg-surface-2 p-1"
      >
        {(['cars', 'parts'] as const).map((value) => {
          const active = scope === value
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setScope(value)}
              className={cn(
                'h-9 rounded-full px-4 text-small font-semibold transition-colors duration-200 ease-out',
                active
                  ? 'bg-surface text-gold-ink shadow-card'
                  : 'text-ink-2 hover:text-ink active:bg-gold-soft',
              )}
            >
              {value === 'cars' ? t('nav.cars') : t('nav.parts')}
            </button>
          )
        })}
      </div>

      <form onSubmit={onSubmit} role="search" className="flex items-center gap-2">
        <label htmlFor={inputId} className="sr-only">
          {t('discovery.home.searchLabel')}
        </label>
        <div className="flex h-14 min-w-0 flex-1 items-center gap-3 rounded-full border border-line bg-surface pr-2 pl-5 shadow-card transition-colors focus-within:border-gold">
          <SearchIcon aria-hidden className="size-5 shrink-0 text-muted" strokeWidth={1.75} />
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={
              scope === 'cars' ? t('discovery.home.searchCars') : t('discovery.home.searchParts')
            }
            autoComplete="off"
            enterKeyHint="search"
            className="h-full min-w-0 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-muted"
          />
          <Button type="submit" size="sm" className="hidden md:inline-flex">
            {t('discovery.home.searchButton')}
          </Button>
        </div>
        <Button
          type="button"
          variant="primary"
          size="icon"
          aria-label={t('discovery.home.openFilters')}
          onClick={() => navigate(target)}
          className="size-14 shrink-0"
        >
          <SlidersHorizontalIcon strokeWidth={1.75} className="size-5" />
        </Button>
      </form>
    </div>
  )
}
