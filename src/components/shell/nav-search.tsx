import { SearchIcon } from 'lucide-react'
import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export type SearchScope = 'cars' | 'parts'

/** What the suggestions slot receives. Call `close()` after navigating from a suggestion. */
export interface SearchSuggestionsContext {
  query: string
  scope: SearchScope
  close: () => void
}

export type RenderSearchSuggestions = (context: SearchSuggestionsContext) => ReactNode

interface NavSearchProps {
  /**
   * Slot for grouped suggestions (models, parts, sellers) shown under the pill while the visitor
   * types. Return null for no panel. Filled by the discovery wiring; empty until then.
   */
  renderSuggestions?: RenderSearchSuggestions
  /** focus the field on mount (search dialog on tablets) */
  autoFocus?: boolean
  /** called after a submit navigates (closes the search dialog) */
  onSubmitted?: () => void
  /** short example placeholders ("Try “RAV4 2019”") for the narrow top-nav pill */
  compact?: boolean
  className?: string
}

const RESULTS_PATH: Record<SearchScope, string> = { cars: '/cars', parts: '/parts' }

/**
 * Search pill: Cars | Spare parts scope inside, free text, gold-ink submit circle. Submitting
 * opens /cars?q= or /parts?q=. The field starts from the current results page's q, so the top
 * nav keeps showing what was searched (TopNav remounts it on navigation).
 */
function NavSearch({
  renderSuggestions,
  autoFocus,
  onSubmitted,
  compact = false,
  className,
}: NavSearchProps) {
  const t = useT()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const onResults = location.pathname === '/cars' || location.pathname === '/parts'
  const [scope, setScope] = useState<SearchScope>(() =>
    location.pathname.startsWith('/parts') ? 'parts' : 'cars',
  )
  const [query, setQuery] = useState(() => (onResults ? (params.get('q') ?? '') : ''))
  const [panelOpen, setPanelOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const inputId = useId()
  const panelId = useId()

  const close = () => setPanelOpen(false)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const q = query.trim()
    close()
    navigate(q ? `${RESULTS_PATH[scope]}?q=${encodeURIComponent(q)}` : RESULTS_PATH[scope])
    onSubmitted?.()
  }

  const suggestions =
    renderSuggestions && panelOpen && query.trim()
      ? renderSuggestions({ query: query.trim(), scope, close })
      : null

  return (
    <div
      ref={rootRef}
      className={cn('relative w-full', className)}
      onFocus={() => setPanelOpen(true)}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) close()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && panelOpen) {
          event.stopPropagation()
          close()
        }
      }}
    >
      <form
        role="search"
        onSubmit={submit}
        className={cn(
          'flex h-11 w-full items-center gap-1 rounded-lg border border-line-strong bg-surface p-1 shadow-xs',
          'transition-[border-color,box-shadow] duration-100 ease-linear hover:border-gray-400',
          'focus-within:border-focus-ring focus-within:ring-1 focus-within:ring-focus-ring',
          'has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-gold',
        )}
      >
        <Select value={scope} onValueChange={(value) => setScope(value as SearchScope)}>
          <SelectTrigger
            size="sm"
            aria-label={t('shell.search.scope')}
            className="h-8! w-auto shrink-0 gap-1 border-0 bg-surface-2 text-sm font-semibold text-ink-2 shadow-none hover:bg-surface-3 data-[size=sm]:rounded-md data-[size=sm]:px-2.5 data-[state=open]:bg-surface-3 data-[state=open]:ring-0"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="start">
            <SelectItem value="cars">{t('nav.cars')}</SelectItem>
            <SelectItem value="parts">{t('nav.parts')}</SelectItem>
          </SelectContent>
        </Select>
        <label htmlFor={inputId} className="sr-only">
          {t('terms.search')}
        </label>
        <input
          id={inputId}
          type="search"
          name="q"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setPanelOpen(true)
          }}
          autoFocus={autoFocus}
          autoComplete="off"
          enterKeyHint="search"
          aria-controls={suggestions ? panelId : undefined}
          placeholder={
            compact
              ? t('terms.search')
              : t(
                  scope === 'cars'
                    ? 'shell.search.placeholderCars'
                    : 'shell.search.placeholderParts',
                )
          }
          // the ring is drawn around the whole pill (has-[input:focus-visible] above)
          className="h-9 min-w-0 flex-1 bg-transparent px-1 text-sm text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="submit"
          aria-label={t('terms.search')}
          className={cn(
            'relative flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md bg-solid text-white shadow-xs-skeuomorphic',
            'transition-colors duration-100 ease-linear hover:bg-solid-hover',
            'after:absolute after:-inset-0.5',
          )}
        >
          <SearchIcon aria-hidden="true" strokeWidth={2} className="size-4.5" />
        </button>
      </form>
      {suggestions ? (
        <div
          id={panelId}
          role="region"
          aria-label={t('terms.search')}
          className="absolute inset-x-0 top-full z-50 mt-2 max-h-[min(28rem,70dvh)] overflow-y-auto rounded-lg bg-surface p-1.5 shadow-lg ring-1 ring-black/8"
        >
          {suggestions}
        </div>
      ) : null}
    </div>
  )
}

export { NavSearch, type NavSearchProps }
