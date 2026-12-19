import { InfoIcon } from 'lucide-react'
import * as React from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useFormat, useT } from '@/lib/i18n'
import {
  CAR_SELLER_KINDS,
  countCarFilters,
  patchCarSearch,
  resetCarFilters,
  type CarUrlState,
} from '@/lib/search-params'
import { cn } from '@/lib/utils'
import { BODY_TYPES, COLOUR_FAMILIES, FUELS, TRANSMISSIONS, type Drive } from '@/types'
import { CheckList } from './check-list'
import { Chip } from './chip'
import { COLOUR_FAMILY_HEX, LIGHT_FAMILIES } from './colour-families'
import { ColourSwatches } from './colour-swatches'
import { Combobox } from './combobox'
import {
  countOf,
  ENGINE_STEPS,
  MILEAGE_STEPS,
  useCarFilterData,
  yearOptions,
  type CarFilterOverrides,
} from './filter-data'
import { FilterSection } from './filter-section'
import { HistogramRangeSlider } from './histogram-range-slider'
import { RangeSelect } from './range-select'
import { ScopeSwitch } from './scope-switch'
import { ToggleMoreGroup } from './toggle-more-group'

interface FilterPanelProps {
  /** the URL state; the page owns URL syncing */
  state: CarUrlState
  onChange: (next: CarUrlState) => void
  /** previews and tests: data instead of the queries */
  overrides?: CarFilterOverrides
  className?: string
}

const FOUR_BY_FOUR: Drive[] = ['4x4', 'awd']
/** one group of the panel, separated from the next by a gray-200 rule */
const GROUP = 'flex flex-col gap-5 py-5'

/**
 * FilterPanel: the desktop /cars filter column (BRIEF §9, ref 05) as an Untitled card: header
 * with the active count and Reset, then Cars | Spare parts, verified sellers, make and model
 * comboboxes, negotiable only, histogram price range (RWF/USD), year and mileage from/to,
 * transmission and fuel with a "more" popover, engine capacity, body type, 4×4/AWD, exterior
 * colour, seller type and district. Every change calls onChange at once.
 */
function FilterPanel({ state, onChange, overrides, className }: FilterPanelProps) {
  const t = useT()
  const format = useFormat()
  const id = React.useId()
  const data = useCarFilterData(state, overrides)
  const facets = data.facets
  const patch = (next: Partial<CarUrlState>) => onChange(patchCarSearch(state, next))
  const active = countCarFilters(state)
  const drive = state.drive ?? []
  const fourByFour = FOUR_BY_FOUR.some((d) => drive.includes(d))
  const reset = () => onChange(resetCarFilters(state))

  return (
    <aside
      aria-labelledby={`${id}-title`}
      data-slot="filter-panel"
      className={cn(
        'flex min-w-0 flex-col rounded-card border border-line bg-surface shadow-xs',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-2">
          <h2 id={`${id}-title`} className="text-lg font-semibold text-ink">
            {t('filters.title')}
          </h2>
          {active > 0 ? (
            <Badge variant="gray" size="sm" className="tabular-nums">
              {active}
            </Badge>
          ) : null}
        </div>
        <Button variant="link-gray" size="sm" disabled={active === 0} onClick={reset}>
          {t('filters.reset')}
        </Button>
      </div>

      <div className="flex flex-col divide-y divide-line px-5">
        <div className={GROUP}>
          <ScopeSwitch current="cars" />
          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
            <span className="flex min-w-0 flex-col">
              <span className="text-sm font-semibold text-ink-2">{t('filters.verifiedOnly')}</span>
              {facets ? (
                <span className="text-sm text-ink-3 tabular-nums">
                  {t('discovery.home.carsCount', { count: facets.verified })}
                </span>
              ) : null}
            </span>
            <Switch
              checked={state.verifiedOnly ?? false}
              onCheckedChange={(on) => patch({ verifiedOnly: on || undefined })}
            />
          </label>
        </div>

        <div className={GROUP}>
          <FilterSection title={t('filters.make')} htmlFor={`${id}-make`}>
            <Combobox
              id={`${id}-make`}
              label={t('filters.make')}
              anyLabel={t('filters.anyMake')}
              searchPlaceholder={t('filters.searchMakes')}
              options={facets?.make ?? []}
              value={state.make}
              onValueChange={(make) =>
                patch({ make, model: undefined, generation: undefined, variant: undefined })
              }
            />
          </FilterSection>
          <FilterSection title={t('filters.model')} htmlFor={`${id}-model`}>
            <Combobox
              id={`${id}-model`}
              label={t('filters.model')}
              anyLabel={t('filters.anyModel')}
              searchPlaceholder={t('filters.searchModels')}
              disabled={!state.make}
              disabledLabel={t('filters.chooseMakeFirst')}
              options={(facets?.model ?? []).filter((m) => m.makeSlug === state.make)}
              value={state.model}
              onValueChange={(model) => patch({ model, generation: undefined, variant: undefined })}
            />
          </FilterSection>
          <div className="flex min-h-11 items-center gap-2">
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-sm font-medium text-ink-2">
              <Checkbox
                checked={state.negotiableOnly ?? false}
                onCheckedChange={(on) => patch({ negotiableOnly: on === true || undefined })}
              />
              {t('filters.negotiableOnly')}
            </label>
            <Tooltip>
              <TooltipTrigger
                aria-label={t('filters.negotiableHint')}
                className="relative flex size-8 cursor-pointer items-center justify-center rounded-md text-gray-400 after:absolute after:-inset-1.5 hover:text-gray-500"
              >
                <InfoIcon aria-hidden="true" strokeWidth={1.75} className="size-4" />
              </TooltipTrigger>
              <TooltipContent className="max-w-60">{t('filters.negotiableHint')}</TooltipContent>
            </Tooltip>
          </div>
        </div>

        <div className={GROUP}>
          <HistogramRangeSlider
            histogram={data.histogram}
            loading={data.histogramLoading}
            currency={state.currency ?? 'RWF'}
            min={state.priceMin}
            max={state.priceMax}
            onValueCommit={({ min, max }) => patch({ priceMin: min, priceMax: max })}
            onCurrencyChange={(currency) =>
              patch({ currency, priceMin: undefined, priceMax: undefined })
            }
            label={t('filters.price.label')}
          />
        </div>

        <div className={GROUP}>
          <FilterSection title={t('filters.year')}>
            <RangeSelect
              options={yearOptions(facets?.year)}
              format={String}
              descending
              min={state.yearMin}
              max={state.yearMax}
              fromLabel={t('filters.yearFrom')}
              toLabel={t('filters.yearTo')}
              onChange={({ min, max }) => patch({ yearMin: min, yearMax: max })}
            />
          </FilterSection>
          <FilterSection title={t('filters.mileage')}>
            <RangeSelect
              options={MILEAGE_STEPS}
              format={format.km}
              min={state.mileageMin}
              max={state.mileageMax}
              fromLabel={t('filters.mileageFrom')}
              toLabel={t('filters.mileageTo')}
              onChange={({ min, max }) => patch({ mileageMin: min, mileageMax: max })}
            />
          </FilterSection>
        </div>

        <div className={GROUP}>
          <FilterSection title={t('filters.transmission')}>
            <ToggleMoreGroup
              label={t('filters.transmission')}
              options={[...TRANSMISSIONS]
                .sort((a, b) => (a === 'manual' ? -1 : b === 'manual' ? 1 : 0))
                .map((value) => ({
                  value,
                  label: t(`enums.transmission.${value}`),
                  count: countOf(facets?.transmission, value),
                }))}
              value={state.transmission ?? []}
              onValueChange={(next) =>
                patch({ transmission: next as CarUrlState['transmission'] })
              }
            />
          </FilterSection>
          <FilterSection title={t('filters.fuel')}>
            <ToggleMoreGroup
              label={t('filters.fuel')}
              options={FUELS.map((value) => ({
                value,
                label: t(`enums.fuel.${value}`),
                count: countOf(facets?.fuel, value),
              }))}
              value={state.fuel ?? []}
              onValueChange={(next) => patch({ fuel: next as CarUrlState['fuel'] })}
            />
          </FilterSection>
          <FilterSection title={t('filters.engine')}>
            <RangeSelect
              options={ENGINE_STEPS}
              format={format.cc}
              min={state.engineMin}
              max={state.engineMax}
              fromLabel={t('filters.engineFrom')}
              toLabel={t('filters.engineTo')}
              onChange={({ min, max }) => patch({ engineMin: min, engineMax: max })}
            />
          </FilterSection>
        </div>

        <div className={GROUP}>
          <FilterSection title={t('filters.body')}>
            <div className="flex flex-wrap gap-2">
              {BODY_TYPES.map((body) => {
                const on = state.body?.includes(body) ?? false
                return (
                  <Chip
                    key={body}
                    size="sm"
                    active={on}
                    count={countOf(facets?.body, body)}
                    onClick={() =>
                      patch({
                        body: on
                          ? state.body?.filter((b) => b !== body)
                          : [...(state.body ?? []), body],
                      })
                    }
                  >
                    {t(`enums.body.${body}`)}
                  </Chip>
                )
              })}
            </div>
          </FilterSection>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium text-ink-2">
            <Checkbox
              checked={fourByFour}
              onCheckedChange={(on) =>
                patch({
                  drive:
                    on === true
                      ? [...drive.filter((d) => !FOUR_BY_FOUR.includes(d)), ...FOUR_BY_FOUR]
                      : drive.filter((d) => !FOUR_BY_FOUR.includes(d)),
                })
              }
            />
            {t('filters.fourByFour')}
          </label>
        </div>

        <div className={GROUP}>
          <FilterSection title={t('filters.colour')}>
            <ColourSwatches
              label={t('filters.colour')}
              options={COLOUR_FAMILIES.map((value) => ({
                value,
                label: t(`enums.colourFamily.${value}`),
                hex: COLOUR_FAMILY_HEX[value],
                light: LIGHT_FAMILIES.has(value),
                count: countOf(facets?.colour, value),
              }))}
              value={state.colour ?? []}
              onValueChange={(next) => patch({ colour: next as CarUrlState['colour'] })}
              className="-mx-1.5 gap-0.5"
            />
          </FilterSection>
        </div>

        <div className={GROUP}>
          <FilterSection title={t('filters.sellerType')}>
            <CheckList
              label={t('filters.sellerType')}
              options={CAR_SELLER_KINDS.map((value) => ({
                value,
                label: t(`enums.sellerKind.${value}`),
                count: countOf(facets?.sellerType, value),
              }))}
              value={state.sellerType ?? []}
              onValueChange={(next) => patch({ sellerType: next as CarUrlState['sellerType'] })}
            />
          </FilterSection>
          <FilterSection title={t('filters.district')} htmlFor={`${id}-district`}>
            <Combobox
              id={`${id}-district`}
              multiple
              label={t('filters.district')}
              anyLabel={t('nav.allRwanda')}
              searchPlaceholder={t('filters.searchDistricts')}
              options={facets?.district ?? []}
              value={state.district ?? []}
              summary={(count) => t('filters.districtsSelected', { count })}
              onValueChange={(district) => patch({ district })}
            />
          </FilterSection>
        </div>
      </div>

      <div className="border-t border-line px-5 py-4">
        <Button variant="secondary" disabled={active === 0} onClick={reset} className="w-full">
          {t('filters.resetFilters')}
        </Button>
      </div>
    </aside>
  )
}

export { FilterPanel, type FilterPanelProps }
