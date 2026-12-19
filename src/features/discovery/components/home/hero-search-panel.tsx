import { ArrowRightIcon } from 'lucide-react'
import * as React from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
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
 * The cars quick filters behind the Home filter button: make, model, body type and a price
 * ceiling, with a live "Show 58 cars" count from the same query the results page will run.
 */
export function HeroSearchPanel({
  className,
  initialQuery,
}: {
  className?: string
  initialQuery?: string
}) {
  const t = useT()
  const format = useFormat()
  const navigate = useNavigate()
  const id = React.useId()
  const [state, setState] = React.useState<CarUrlState>({ q: initialQuery })
  const query = carQueryOf(state)
  const facets = useCarFacets(query)
  const count = useCarCount(query)

  const patch = (next: Partial<CarUrlState>) => setState((s) => ({ ...s, ...next }))
  const makes = facets.data?.make ?? []
  const models = (facets.data?.model ?? []).filter((m) => !state.make || m.makeSlug === state.make)
  const bodies = facets.data?.body ?? []
  const total = count.data

  const field = (key: string, label: string, control: React.ReactNode) => (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={`${id}-${key}`} className="text-sm font-medium text-ink-2">
        {label}
      </Label>
      {control}
    </div>
  )

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        navigate(`/cars${carSearchString(state)}`)
      }}
      aria-label={t('discovery.home.panel.label')}
      className={cn('flex flex-col gap-5', className)}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {field(
          'make',
          t('filters.make'),
          <Select
            value={state.make ?? ANY}
            onValueChange={(v) => patch({ make: v === ANY ? undefined : v, model: undefined })}
          >
            <SelectTrigger id={`${id}-make`} className="h-11">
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
          </Select>,
        )}
        {field(
          'model',
          t('filters.model'),
          <Select
            value={state.model ?? ANY}
            onValueChange={(v) => patch({ model: v === ANY ? undefined : v })}
            disabled={!state.make}
          >
            <SelectTrigger id={`${id}-model`} className="h-11">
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
          </Select>,
        )}
        {field(
          'body',
          t('filters.body'),
          <Select
            value={state.body?.[0] ?? ANY}
            onValueChange={(v) => patch({ body: v === ANY ? undefined : [v as BodyType] })}
          >
            <SelectTrigger id={`${id}-body`} className="h-11">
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
          </Select>,
        )}
        {field(
          'price',
          t('discovery.home.panel.maxPrice'),
          <Select
            value={state.priceMax ? String(state.priceMax) : ANY}
            onValueChange={(v) => patch({ priceMax: v === ANY ? undefined : Number(v) })}
          >
            <SelectTrigger id={`${id}-price`} className="h-11">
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
          </Select>,
        )}
      </div>

      <Button type="submit" size="xl" className="w-full" disabled={total === 0}>
        <span className="truncate tabular-nums" aria-live="polite">
          {total === undefined ? t('filters.showResults') : t('filters.showCars', { count: total })}
        </span>
        <ArrowRightIcon aria-hidden="true" strokeWidth={2} />
      </Button>
    </form>
  )
}
