import { ChevronRightIcon, SearchIcon } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useFormat, useT } from '@/lib/i18n'
import { carQueryOf, carSearchString, type CarUrlState } from '@/lib/search-params'
import { cn } from '@/lib/utils'
import { useCarCount, useCarFacets } from '@/services/queries'
import type { BodyType } from '@/types'

const ANY = '__any'
/** Price ceilings in RWF (major units). */
const PRICE_STEPS = [10_000_000, 20_000_000, 30_000_000, 50_000_000, 80_000_000] as const

/**
 * Desktop split-hero search (BRIEF §9): make, model, body type and a price ceiling with a live
 * "Show 58 cars" count from the same query the results page will run.
 */
export function HeroSearchPanel({ className }: { className?: string }) {
  const t = useT()
  const format = useFormat()
  const navigate = useNavigate()
  const qId = useId()
  const [state, setState] = useState<CarUrlState>({})
  const query = carQueryOf(state)
  const facets = useCarFacets(query)
  const count = useCarCount(query)

  const patch = (next: Partial<CarUrlState>) => setState((s) => ({ ...s, ...next }))
  const makes = facets.data?.make ?? []
  const models = (facets.data?.model ?? []).filter((m) => !state.make || m.makeSlug === state.make)
  const bodies = facets.data?.body ?? []

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    navigate(`/cars${carSearchString(state)}`)
  }

  const total = count.data
  const field = 'flex min-w-0 flex-col gap-1.5'
  const label = 'text-small font-semibold text-ink-2'

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      aria-label={t('discovery.home.panel.label')}
      className={cn('rounded-sheet border border-line bg-surface p-5 shadow-card', className)}
    >
      <div className="flex h-12 items-center gap-3 rounded-tile border border-line bg-surface-2 px-4 transition-colors focus-within:border-gold">
        <SearchIcon aria-hidden className="size-4.5 shrink-0 text-muted" strokeWidth={1.75} />
        <label htmlFor={qId} className="sr-only">
          {t('discovery.home.searchLabel')}
        </label>
        <input
          id={qId}
          type="search"
          value={state.q ?? ''}
          onChange={(e) => patch({ q: e.target.value || undefined })}
          placeholder={t('discovery.home.searchCars')}
          autoComplete="off"
          className="h-full min-w-0 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-muted"
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className={field}>
          <span className={label}>{t('filters.make')}</span>
          <Select
            value={state.make ?? ANY}
            onValueChange={(v) => patch({ make: v === ANY ? undefined : v, model: undefined })}
          >
            <SelectTrigger aria-label={t('filters.make')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>{t('filters.anyMake')}</SelectItem>
              {makes.map((m) => (
                <SelectItem key={m.value} value={m.value}>
                  {t('discovery.home.panel.optionCount', { label: m.label, count: m.count })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className={field}>
          <span className={label}>{t('filters.model')}</span>
          <Select
            value={state.model ?? ANY}
            onValueChange={(v) => patch({ model: v === ANY ? undefined : v })}
            disabled={!state.make}
          >
            <SelectTrigger aria-label={t('filters.model')}>
              <SelectValue placeholder={t('filters.chooseMakeFirst')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>
                {state.make ? t('filters.anyModel') : t('filters.chooseMakeFirst')}
              </SelectItem>
              {models.map((m) => (
                <SelectItem key={m.value} value={m.value}>
                  {t('discovery.home.panel.optionCount', { label: m.label, count: m.count })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className={field}>
          <span className={label}>{t('filters.body')}</span>
          <Select
            value={state.body?.[0] ?? ANY}
            onValueChange={(v) => patch({ body: v === ANY ? undefined : [v as BodyType] })}
          >
            <SelectTrigger aria-label={t('filters.body')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>{t('filters.any')}</SelectItem>
              {bodies.map((b) => (
                <SelectItem key={b.value} value={b.value}>
                  {t('discovery.home.panel.optionCount', {
                    label: t(`enums.body.${b.value}`),
                    count: b.count,
                  })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className={field}>
          <span className={label}>{t('discovery.home.panel.maxPrice')}</span>
          <Select
            value={state.priceMax ? String(state.priceMax) : ANY}
            onValueChange={(v) => patch({ priceMax: v === ANY ? undefined : Number(v) })}
          >
            <SelectTrigger aria-label={t('discovery.home.panel.maxPrice')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>{t('filters.any')}</SelectItem>
              {PRICE_STEPS.map((p) => (
                <SelectItem key={p} value={String(p)}>
                  {t('filters.chips.upTo', {
                    value: format.money({ amountMinor: p, currency: 'RWF' }, { compact: true }),
                  })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button type="submit" size="lg" className="mt-5 w-full" disabled={total === 0}>
        <span className="tabular-nums" aria-live="polite">
          {total === undefined ? t('filters.showResults') : t('filters.showCars', { count: total })}
        </span>
        <ChevronRightIcon aria-hidden strokeWidth={1.75} />
      </Button>
    </form>
  )
}
