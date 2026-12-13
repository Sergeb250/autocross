import * as React from 'react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { useT } from '@/lib/i18n'
import {
  AVAILABILITIES,
  countPartFilters,
  PART_CONDITIONS,
  PART_ORIGINS,
  PART_SELLER_KINDS,
  patchPartSearch,
  type PartUrlState,
} from '@/lib/search-params'
import { cn } from '@/lib/utils'
import { CategoryTree } from './category-tree'
import { CheckList } from './check-list'
import { Chip } from './chip'
import { Combobox } from './combobox'
import {
  countOf,
  resetPartPanel,
  toggleIn,
  usePartFilterData,
  type PartFilterOverrides,
} from './filter-data'
import { FilterSection } from './filter-section'
import { HistogramRangeSlider } from './histogram-range-slider'
import { ScopeSwitch } from './scope-switch'

interface PartFilterPanelProps {
  state: PartUrlState
  onChange: (next: PartUrlState) => void
  overrides?: PartFilterOverrides
  className?: string
}

/**
 * PartFilterPanel: the desktop /parts filter column: Cars | Spare parts, category tree, brand,
 * condition, origin, price, availability, seller type, verified sellers and district. Live
 * (every change calls onChange). The vehicle selection is kept on Reset.
 */
function PartFilterPanel({ state, onChange, overrides, className }: PartFilterPanelProps) {
  const t = useT()
  const id = React.useId()
  const data = usePartFilterData(state, overrides)
  const facets = data.facets
  const patch = (next: Partial<PartUrlState>) => onChange(patchPartSearch(state, next))
  const active =
    countPartFilters(state) - (state.vehicle?.modelId ? 1 : 0) - (state.includeUniversal ? 1 : 0)

  return (
    <aside
      aria-labelledby={`${id}-title`}
      data-slot="part-filter-panel"
      className={cn(
        'flex flex-col gap-6 rounded-card border border-line bg-surface p-5 shadow-card',
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <h2 id={`${id}-title`} className="text-h3 text-ink">
          {t('filters.title')}
        </h2>
        <Button
          variant="text"
          size="sm"
          disabled={active <= 0}
          onClick={() => onChange(resetPartPanel(state))}
          className="-mr-3"
        >
          {t('filters.reset')}
        </Button>
      </div>

      <ScopeSwitch current="parts" />

      <FilterSection title={t('filters.parts.category')}>
        <CategoryTree
          categories={facets?.category ?? []}
          category={state.category}
          subcategory={state.subcategory}
          onChange={({ category, subcategory }) => patch({ category, subcategory })}
        />
      </FilterSection>

      <FilterSection title={t('filters.parts.brand')} htmlFor={`${id}-brand`}>
        <Combobox
          id={`${id}-brand`}
          multiple
          label={t('filters.parts.brand')}
          anyLabel={t('filters.parts.anyBrand')}
          searchPlaceholder={t('filters.searchBrands')}
          options={facets?.brand ?? []}
          value={state.brand ?? []}
          summary={(count) => t('filters.parts.brandsSelected', { count })}
          onValueChange={(brand) => patch({ brand })}
        />
      </FilterSection>

      <FilterSection title={t('filters.parts.condition')}>
        <div className="flex flex-wrap gap-2">
          {PART_CONDITIONS.map((value) => (
            <Chip
              key={value}
              size="sm"
              active={state.condition?.includes(value) ?? false}
              count={countOf(facets?.condition, value)}
              onClick={() => patch({ condition: toggleIn(state.condition, value) })}
            >
              {t(`enums.partCondition.${value}`)}
            </Chip>
          ))}
        </div>
      </FilterSection>

      <FilterSection title={t('filters.parts.origin')}>
        <div className="flex flex-wrap gap-2">
          {PART_ORIGINS.map((value) => (
            <Chip
              key={value}
              size="sm"
              active={state.origin?.includes(value) ?? false}
              count={countOf(facets?.origin, value)}
              onClick={() => patch({ origin: toggleIn(state.origin, value) })}
            >
              {t(`enums.partOrigin.${value}`)}
            </Chip>
          ))}
        </div>
      </FilterSection>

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
      />

      <FilterSection title={t('filters.parts.availability')}>
        <CheckList
          label={t('filters.parts.availability')}
          options={AVAILABILITIES.map((value) => ({
            value,
            label: t(`enums.availability.${value}`),
            count: countOf(facets?.availability, value),
          }))}
          value={state.availability ?? []}
          onValueChange={(next) => patch({ availability: next as PartUrlState['availability'] })}
        />
      </FilterSection>

      <FilterSection title={t('filters.sellerType')}>
        <CheckList
          label={t('filters.sellerType')}
          options={PART_SELLER_KINDS.map((value) => ({
            value,
            label: t(`enums.sellerKind.${value}`),
            count: countOf(facets?.sellerType, value),
          }))}
          value={state.sellerType ?? []}
          onValueChange={(next) => patch({ sellerType: next as PartUrlState['sellerType'] })}
        />
      </FilterSection>

      <label className="flex min-h-11 items-center justify-between gap-3">
        <span className="flex flex-col">
          <span className="text-body font-semibold text-ink">{t('filters.verifiedOnly')}</span>
          {facets ? (
            <span className="text-small text-muted tabular-nums">{facets.verified}</span>
          ) : null}
        </span>
        <Switch
          checked={state.verifiedOnly ?? false}
          onCheckedChange={(on) => patch({ verifiedOnly: on || undefined })}
        />
      </label>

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

      <Button
        variant="secondary"
        disabled={active <= 0}
        onClick={() => onChange(resetPartPanel(state))}
        className="w-full"
      >
        {t('filters.resetFilters')}
      </Button>
    </aside>
  )
}

export { PartFilterPanel, type PartFilterPanelProps }
