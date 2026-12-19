import { ArrowRightIcon, BadgeCheckIcon, SearchIcon, SlidersHorizontalIcon } from 'lucide-react'
import * as React from 'react'
import { Link, useNavigate } from 'react-router'
import { PartFilterSheet } from '@/components/filters'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useLocale, useT } from '@/lib/i18n'
import { carSearchString, parsePartSearch, partSearchString, serializePartSearch } from '@/lib/search-params'
import type { Suggestion } from '@/lib/search-parser'
import { cn } from '@/lib/utils'
import { useCarCount, usePartCount, useSuggestions } from '@/services/queries'
import { HeroSearchPanel } from './hero-search-panel'

type Scope = 'cars' | 'parts'

/**
 * The structured Home search (Untitled card): Cars | Spare parts as a segmented radio group, a
 * search field with grouped suggestions (models, parts, sellers) from the search service, a
 * filter button (the cars quick filters in a dialog, or the parts filter sheet) and a live
 * "Show 128 cars" button counted with the same query the results page will run.
 */
export function HomeSearch({ className }: { className?: string }) {
  const t = useT()
  const navigate = useNavigate()
  const inputId = React.useId()
  const panelId = React.useId()
  const [scope, setScope] = React.useState<Scope>('cars')
  const [query, setQuery] = React.useState('')
  const [panelOpen, setPanelOpen] = React.useState(false)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const q = React.useDeferredValue(query.trim())

  const cars = useCarCount(scope === 'cars' ? { q: q || undefined } : { pageSize: 1 })
  const parts = usePartCount(scope === 'parts' ? { q: q || undefined } : { pageSize: 1 })
  const count = scope === 'cars' ? cars.data : parts.data

  const target = (text: string) => {
    const trimmed = text.trim() || undefined
    return scope === 'cars'
      ? `/cars${carSearchString({ q: trimmed })}`
      : `/parts${partSearchString({ q: trimmed })}`
  }
  const go = () => {
    setPanelOpen(false)
    navigate(target(query))
  }

  const filterButton = (
    <Button
      type="button"
      variant="secondary"
      size="icon-lg"
      aria-label={t('discovery.home.openFilters')}
      className="size-12 shrink-0"
    >
      <SlidersHorizontalIcon aria-hidden="true" strokeWidth={1.75} />
    </Button>
  )

  return (
    <div
      ref={rootRef}
      className={cn(
        'relative flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 shadow-lg md:p-5',
        className,
      )}
    >
      <div
        role="radiogroup"
        aria-label={t('discovery.home.scopeLabel')}
        className="grid grid-cols-2 gap-1 rounded-lg bg-surface-2 p-1 ring-1 ring-line ring-inset sm:w-80"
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
                'relative h-10 min-w-0 cursor-pointer truncate rounded-md px-3 text-sm font-semibold transition-[color,background-color,box-shadow] duration-100 ease-linear after:absolute after:inset-x-0 after:-inset-y-0.5',
                active ? 'bg-surface text-ink shadow-sm' : 'text-ink-3 hover:text-ink-2',
              )}
            >
              {value === 'cars' ? t('nav.cars') : t('nav.parts')}
            </button>
          )
        })}
      </div>

      <form
        role="search"
        aria-label={t('discovery.home.searchLabel')}
        onSubmit={(event) => {
          event.preventDefault()
          go()
        }}
        className="flex items-center gap-2"
      >
        <div
          className="relative min-w-0 flex-1"
          onBlur={(event) => {
            if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setPanelOpen(false)
          }}
        >
          <label htmlFor={inputId} className="sr-only">
            {t('discovery.home.searchLabel')}
          </label>
          <SearchIcon
            aria-hidden="true"
            strokeWidth={1.75}
            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-gray-400"
          />
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPanelOpen(true)
            }}
            onFocus={() => setPanelOpen(true)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setPanelOpen(false)
            }}
            placeholder={
              scope === 'cars' ? t('discovery.home.searchCars') : t('discovery.home.searchParts')
            }
            aria-controls={panelOpen && query.trim() ? panelId : undefined}
            aria-expanded={panelOpen && Boolean(query.trim())}
            aria-autocomplete="list"
            autoComplete="off"
            enterKeyHint="search"
            className="h-12 w-full min-w-0 rounded-btn border border-line-strong bg-surface pr-3 pl-11 text-md text-ink shadow-xs transition-[border-color,box-shadow] duration-100 ease-linear placeholder:text-muted focus-visible:border-focus-ring focus-visible:ring-1 focus-visible:ring-focus-ring focus-visible:outline-none"
          />
          {panelOpen && query.trim() ? (
            <SuggestionsPanel
              id={panelId}
              query={query.trim()}
              scope={scope}
              onSearch={go}
              onPick={() => setPanelOpen(false)}
            />
          ) : null}
        </div>
        {scope === 'cars' ? (
          <Dialog>
            <DialogTrigger asChild>{filterButton}</DialogTrigger>
            <DialogContent className="md:max-w-lg">
              <DialogHeader>
                <DialogTitle>{t('discovery.home.panel.title')}</DialogTitle>
                <DialogDescription>{t('discovery.home.panel.body')}</DialogDescription>
              </DialogHeader>
              <HeroSearchPanel initialQuery={query.trim() || undefined} />
            </DialogContent>
          </Dialog>
        ) : (
          <PartFilterSheet
            state={parsePartSearch(new URLSearchParams(query.trim() ? { q: query.trim() } : {}))}
            onChange={(state) =>
              navigate({ pathname: '/parts', search: serializePartSearch(state).toString() })
            }
            trigger={filterButton}
          />
        )}
      </form>

      <Button type="button" size="xl" onClick={go} className="w-full">
        <span className="truncate tabular-nums" aria-live="polite">
          {count === undefined
            ? t('filters.showResults')
            : scope === 'cars'
              ? t('filters.showCars', { count })
              : t('filters.showParts', { count })}
        </span>
        <ArrowRightIcon aria-hidden="true" strokeWidth={2} />
      </Button>
    </div>
  )
}

/** Grouped suggestions under the search field: models, parts and sellers, each a link. */
function SuggestionsPanel({
  id,
  query,
  scope,
  onSearch,
  onPick,
}: {
  id: string
  query: string
  scope: Scope
  onSearch: () => void
  onPick: () => void
}) {
  const t = useT()
  const locale = useLocale()
  const results = useSuggestions(query, scope, locale)
  const groups: { key: 'models' | 'parts' | 'sellers'; items: Suggestion[] }[] = results.data
    ? [
        { key: 'models', items: results.data.models },
        { key: 'parts', items: results.data.parts },
        { key: 'sellers', items: results.data.sellers },
      ].filter((group) => group.items.length > 0) as {
        key: 'models' | 'parts' | 'sellers'
        items: Suggestion[]
      }[]
    : []

  return (
    <div
      id={id}
      role="region"
      aria-label={t('discovery.home.suggest.label')}
      className="absolute inset-x-0 top-full z-40 mt-2 max-h-[min(420px,60dvh)] overflow-y-auto rounded-xl border border-line bg-surface p-1.5 shadow-lg"
    >
      <button
        type="button"
        onClick={onSearch}
        className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-left text-sm font-medium text-ink hover:bg-surface-2"
      >
        <SearchIcon aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0 text-gray-400" />
        <span className="min-w-0 truncate">
          {scope === 'cars'
            ? t('discovery.home.suggest.searchCars', { query })
            : t('discovery.home.suggest.searchParts', { query })}
        </span>
      </button>
      {results.isPending ? (
        <p className="px-2.5 py-2 text-sm text-ink-3">{t('common.loading')}</p>
      ) : results.isError ? (
        <p className="px-2.5 py-2 text-sm text-ink-3">{t('errors.loadFailed')}</p>
      ) : groups.length === 0 ? (
        <p className="px-2.5 py-2 text-sm text-ink-3">{t('filters.noMatches')}</p>
      ) : (
        groups.map((group) => (
          <div key={group.key} className="mt-1.5 border-t border-line pt-1.5">
            <p className="px-2.5 pt-1 pb-1.5 text-xs font-semibold text-ink-3">
              {t(`discovery.home.suggest.${group.key}`)}
            </p>
            <ul>
              {group.items.map((item) => (
                <li key={`${item.kind}-${item.id}`}>
                  <Link
                    to={item.href}
                    onClick={onPick}
                    className="flex min-h-11 items-center justify-between gap-3 rounded-md px-2.5 py-1.5 hover:bg-surface-2"
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className="flex min-w-0 items-center gap-1.5 text-sm font-medium text-ink">
                        <span className="truncate">{item.label}</span>
                        {item.kind === 'seller' && item.verified ? (
                          <BadgeCheckIcon
                            role="img"
                            aria-label={t('terms.verifiedSeller')}
                            strokeWidth={2}
                            className="size-4 shrink-0 fill-gold-500 text-white"
                          />
                        ) : null}
                      </span>
                      {item.sublabel ? (
                        <span className="truncate font-mono text-xs text-ink-3">
                          {item.sublabel}
                        </span>
                      ) : null}
                    </span>
                    {item.count !== undefined ? (
                      <span className="shrink-0 text-sm text-ink-3 tabular-nums">{item.count}</span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  )
}
