import { CarFrontIcon, CircleCheckIcon, XIcon } from 'lucide-react'
import * as React from 'react'
import { useSearchNames } from '@/components/filters'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { isSelectionComplete } from '@/lib/fitment'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { useMakes, useModelYears, useModels, useVariants } from '@/services/queries'
import type { VehicleSelection } from '@/types'

interface VehicleSelectorProps {
  value?: VehicleSelection
  onChange: (next: VehicleSelection | undefined) => void
  includeUniversal?: boolean
  onIncludeUniversalChange: (next: boolean) => void
  /** universal-fit parts among the matches without the vehicle filter */
  universalCount?: number
  className?: string
  id?: string
}

/**
 * "Your vehicle" (BRIEF §9 /parts): make → model → year → engine. A model and a year are enough to
 * check fit; the engine narrows it to one variant. The selection lives in the URL.
 */
export function VehicleSelector({
  value,
  onChange,
  includeUniversal = false,
  onIncludeUniversalChange,
  universalCount,
  className,
  id,
}: VehicleSelectorProps) {
  const t = useT()
  const uid = React.useId()
  const names = useSearchNames()
  const makes = useMakes()
  const models = useModels(value?.makeId)
  const years = useModelYears(value?.modelId)
  const variants = useVariants(value?.modelId)
  const complete = isSelectionComplete(value)
  const label = complete ? names.vehicle?.(value) : undefined
  const makeName = makes.data?.find((m) => m.id === value?.makeId)?.name
  const fullLabel = label ? [makeName, label].filter(Boolean).join(' ') : undefined

  const field = (key: string, text: string, select: React.ReactNode): React.ReactNode => (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={`${uid}-${key}`} className="text-small font-semibold text-ink-2">
        {text}
      </Label>
      {select}
    </div>
  )

  return (
    <section
      id={id}
      aria-labelledby={`${uid}-title`}
      className={cn(
        'flex flex-col gap-4 rounded-card border border-line bg-surface p-4 shadow-card md:p-5',
        complete && 'border-gold',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-gold bg-gold-soft text-gold-ink"
        >
          <CarFrontIcon strokeWidth={1.75} className="size-5" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 id={`${uid}-title`} className="text-h3 text-ink">
            {t('parts.vehicle.title')}
          </h2>
          <p className="text-small text-muted">{t('parts.vehicle.hint')}</p>
        </div>
        {value ? (
          <Button variant="text" size="sm" className="shrink-0" onClick={() => onChange(undefined)}>
            <XIcon strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden sm:inline">{t('parts.vehicle.clear')}</span>
            <span className="sr-only sm:hidden">{t('parts.vehicle.clear')}</span>
          </Button>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {field(
          'make',
          t('parts.vehicle.make'),
          <Select value={value?.makeId ?? ''} onValueChange={(makeId) => onChange({ makeId })}>
            <SelectTrigger id={`${uid}-make`} className="w-full">
              <SelectValue placeholder={t('parts.vehicle.chooseMake')} />
            </SelectTrigger>
            <SelectContent>
              {(makes.data ?? []).map((make) => (
                <SelectItem key={make.id} value={make.id}>
                  {make.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>,
        )}
        {field(
          'model',
          t('parts.vehicle.model'),
          <Select
            value={value?.modelId ?? ''}
            disabled={!value?.makeId}
            onValueChange={(modelId) => onChange({ makeId: value?.makeId, modelId })}
          >
            <SelectTrigger id={`${uid}-model`} className="w-full">
              <SelectValue placeholder={t('parts.vehicle.chooseModel')} />
            </SelectTrigger>
            <SelectContent>
              {(models.data ?? []).map((model) => (
                <SelectItem key={model.id} value={model.id}>
                  {model.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>,
        )}
        {field(
          'year',
          t('parts.vehicle.year'),
          <Select
            value={value?.year !== undefined ? String(value.year) : ''}
            disabled={!value?.modelId}
            onValueChange={(year) => onChange({ ...value, year: Number(year) })}
          >
            <SelectTrigger id={`${uid}-year`} className="w-full tabular-nums">
              <SelectValue placeholder={t('parts.vehicle.chooseYear')} />
            </SelectTrigger>
            <SelectContent>
              {(years.data ?? []).map((year) => (
                <SelectItem key={year} value={String(year)} className="tabular-nums">
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>,
        )}
        {field(
          'engine',
          t('parts.vehicle.engine'),
          <Select
            value={value?.variantId ?? 'any'}
            disabled={!value?.modelId}
            onValueChange={(variantId) =>
              onChange({ ...value, variantId: variantId === 'any' ? undefined : variantId })
            }
          >
            <SelectTrigger id={`${uid}-engine`} className="w-full">
              <SelectValue placeholder={t('parts.vehicle.anyEngine')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">{t('parts.vehicle.anyEngine')}</SelectItem>
              {(variants.data ?? []).map((variant) => (
                <SelectItem key={variant.id} value={variant.id}>
                  {variant.engineCode ? `${variant.trim} · ${variant.engineCode}` : variant.trim}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>,
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-line pt-4 md:flex-row md:items-center md:justify-between">
        {complete ? (
          <p className="flex items-start gap-2 text-small font-semibold text-gold-ink">
            <CircleCheckIcon
              aria-hidden="true"
              strokeWidth={1.75}
              className="mt-px size-4 shrink-0"
            />
            {t('parts.vehicle.active', { vehicle: fullLabel ?? '' })}
          </p>
        ) : (
          <p className="text-small text-muted">{t('parts.vehicle.incomplete')}</p>
        )}
        {complete ? (
          <div className="flex items-center gap-3">
            <Switch
              id={`${uid}-universal`}
              checked={includeUniversal}
              onCheckedChange={onIncludeUniversalChange}
            />
            <Label htmlFor={`${uid}-universal`} className="flex flex-col text-small text-ink-2">
              <span className="font-semibold text-ink">{t('parts.vehicle.includeUniversal')}</span>
              {universalCount !== undefined ? (
                <span className="text-muted tabular-nums">
                  {t('parts.vehicle.universalCount', { count: universalCount })}
                </span>
              ) : null}
            </Label>
          </div>
        ) : null}
      </div>
    </section>
  )
}
