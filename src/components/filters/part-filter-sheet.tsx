import * as React from 'react'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { Switch } from '@/components/ui/switch'
import { useT } from '@/lib/i18n'
import {
  AVAILABILITIES,
  DEFAULT_PART_SORT,
  PART_CONDITIONS,
  PART_ORIGINS,
  PART_SELLER_KINDS,
  PART_SORTS,
  patchPartSearch,
  type PartUrlState,
} from '@/lib/search-params'
import { CategoryTree } from './category-tree'
import { Chip } from './chip'
import {
  countOf,
  resetPartPanel,
  toggleIn,
  usePartFilterData,
  type PartFilterOverrides,
} from './filter-data'
import { FilterSection } from './filter-section'
import { HistogramRangeSlider } from './histogram-range-slider'

interface PartFilterSheetProps {
  state: PartUrlState
  /** called once with the draft when the buyer taps "Show 42 parts" */
  onChange: (next: PartUrlState) => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: React.ReactNode
  overrides?: PartFilterOverrides
}

/**
 * PartFilterSheet: the phone /parts filters in a vaul Drawer: category tree, brand, condition,
 * origin, price, availability, seller type, verified, district and sort, with Reset and a live
 * "Show 42 parts" (usePartCount on the draft).
 */
function PartFilterSheet({
  state,
  onChange,
  open,
  onOpenChange,
  trigger,
  overrides,
}: PartFilterSheetProps) {
  const [innerOpen, setInnerOpen] = React.useState(false)
  const isOpen = open ?? innerOpen
  const setOpen = (next: boolean) => {
    if (open === undefined) setInnerOpen(next)
    onOpenChange?.(next)
  }

  return (
    <Drawer open={isOpen} onOpenChange={setOpen}>
      {trigger ? <DrawerTrigger asChild>{trigger}</DrawerTrigger> : null}
      <DrawerContent className="h-[92dvh]">
        {isOpen ? (
          <PartFilterSheetBody
            initial={state}
            overrides={overrides}
            onApply={(next) => {
              onChange(next)
              setOpen(false)
            }}
          />
        ) : null}
      </DrawerContent>
    </Drawer>
  )
}

function PartFilterSheetBody({
  initial,
  overrides,
  onApply,
}: {
  initial: PartUrlState
  overrides?: PartFilterOverrides
  onApply: (next: PartUrlState) => void
}) {
  const t = useT()
  const [draft, setDraft] = React.useState<PartUrlState>(initial)
  const data = usePartFilterData(draft, overrides)
  const facets = data.facets
  const patch = (next: Partial<PartUrlState>) =>
    setDraft((current) => patchPartSearch(current, next))
  const sort = draft.sort ?? DEFAULT_PART_SORT

  const chips = <T extends string>(
    values: readonly T[],
    selected: readonly T[] | undefined,
    label: (value: T) => string,
    facet: readonly { value: T; count: number }[] | undefined,
    onToggle: (value: T) => void,
  ) => (
    <div className="flex flex-wrap gap-2">
      {values.map((value) => (
        <Chip
          key={value}
          size="sm"
          active={selected?.includes(value) ?? false}
          count={countOf(facet, value)}
          onClick={() => onToggle(value)}
        >
          {label(value)}
        </Chip>
      ))}
    </div>
  )

  return (
    <>
      <DrawerHeader>
        <DrawerTitle>{t('filters.sheetTitle')}</DrawerTitle>
        <DrawerDescription className="sr-only">{t('filters.title')}</DrawerDescription>
      </DrawerHeader>
      <DrawerBody className="flex flex-col divide-y divide-line pb-6 *:py-5 *:first:pt-1">
        <FilterSection title={t('filters.parts.category')}>
          <CategoryTree
            categories={facets?.category ?? []}
            category={draft.category}
            subcategory={draft.subcategory}
            onChange={({ category, subcategory }) => patch({ category, subcategory })}
          />
        </FilterSection>

        {(facets?.brand.length ?? 0) > 0 ? (
          <FilterSection title={t('filters.parts.brand')}>
            <div className="flex flex-wrap gap-2">
              {facets!.brand.map((brand) => {
                const on = draft.brand?.includes(brand.value) ?? false
                return (
                  <Chip
                    key={brand.value}
                    size="sm"
                    active={on}
                    count={brand.count}
                    onClick={() => patch({ brand: toggleIn(draft.brand, brand.value) })}
                  >
                    {brand.label}
                  </Chip>
                )
              })}
            </div>
          </FilterSection>
        ) : null}

        <FilterSection title={t('filters.parts.condition')}>
          {chips(
            PART_CONDITIONS,
            draft.condition,
            (v) => t(`enums.partCondition.${v}`),
            facets?.condition,
            (v) => patch({ condition: toggleIn(draft.condition, v) }),
          )}
        </FilterSection>

        <FilterSection title={t('filters.parts.origin')}>
          {chips(
            PART_ORIGINS,
            draft.origin,
            (v) => t(`enums.partOrigin.${v}`),
            facets?.origin,
            (v) => patch({ origin: toggleIn(draft.origin, v) }),
          )}
        </FilterSection>

        <HistogramRangeSlider
          histogram={data.histogram}
          loading={data.histogramLoading}
          currency={draft.currency ?? 'RWF'}
          min={draft.priceMin}
          max={draft.priceMax}
          onValueCommit={({ min, max }) => patch({ priceMin: min, priceMax: max })}
          onCurrencyChange={(currency) =>
            patch({ currency, priceMin: undefined, priceMax: undefined })
          }
        />

        <FilterSection title={t('filters.parts.availability')}>
          {chips(
            AVAILABILITIES,
            draft.availability,
            (v) => t(`enums.availability.${v}`),
            facets?.availability,
            (v) => patch({ availability: toggleIn(draft.availability, v) }),
          )}
        </FilterSection>

        <FilterSection title={t('filters.sellerType')}>
          {chips(
            PART_SELLER_KINDS,
            draft.sellerType,
            (v) => t(`enums.sellerKind.${v}`),
            facets?.sellerType,
            (v) => patch({ sellerType: toggleIn(draft.sellerType, v) }),
          )}
        </FilterSection>

        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
          <span className="text-sm font-semibold text-ink-2">{t('filters.verifiedOnly')}</span>
          <Switch
            checked={draft.verifiedOnly ?? false}
            onCheckedChange={(on) => patch({ verifiedOnly: on || undefined })}
          />
        </label>

        {(facets?.district.length ?? 0) > 0 ? (
          <FilterSection title={t('filters.district')}>
            <div className="flex flex-wrap gap-2">
              {facets!.district.map((district) => (
                <Chip
                  key={district.value}
                  size="sm"
                  active={draft.district?.includes(district.value) ?? false}
                  count={district.count}
                  onClick={() => patch({ district: toggleIn(draft.district, district.value) })}
                >
                  {district.label}
                </Chip>
              ))}
            </div>
          </FilterSection>
        ) : null}

        <FilterSection title={t('filters.sort')}>
          <div className="flex flex-wrap gap-2">
            {PART_SORTS.map((value) => (
              <Chip
                key={value}
                size="sm"
                active={sort === value}
                onClick={() => setDraft((current) => ({ ...current, sort: value }))}
              >
                {t(`enums.partSort.${value}`)}
              </Chip>
            ))}
          </div>
        </FilterSection>
      </DrawerBody>
      <DrawerFooter className="flex-row gap-3 bg-surface pb-[calc(16px+env(safe-area-inset-bottom))]">
        <Button variant="secondary" size="lg" onClick={() => setDraft(resetPartPanel(draft))}>
          {t('filters.reset')}
        </Button>
        <Button
          size="lg"
          className="min-w-0 flex-1"
          loading={data.countLoading && data.count === undefined}
          onClick={() => onApply(draft)}
        >
          <span className="truncate tabular-nums">
            {data.count !== undefined
              ? t('filters.showParts', { count: data.count })
              : t('filters.showResults')}
          </span>
        </Button>
      </DrawerFooter>
    </>
  )
}

export { PartFilterSheet, type PartFilterSheetProps }
