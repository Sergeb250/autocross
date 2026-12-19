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
import { useFormat, useT } from '@/lib/i18n'
import {
  CAR_SELLER_KINDS,
  CAR_SORTS,
  CONDITIONS,
  DEFAULT_CAR_SORT,
  patchCarSearch,
  resetCarFilters,
  type CarUrlState,
} from '@/lib/search-params'
import { BODY_TYPES, DRIVES, FUELS, TRANSMISSIONS } from '@/types'
import { Chip } from './chip'
import {
  countOf,
  ENGINE_STEPS,
  toggleIn,
  MILEAGE_STEPS,
  useCarFilterData,
  yearOptions,
  type CarFilterOverrides,
} from './filter-data'
import { FilterSection } from './filter-section'
import { HistogramRangeSlider } from './histogram-range-slider'
import { RangeSelect } from './range-select'

interface FilterSheetProps {
  state: CarUrlState
  /** called once with the draft when the buyer taps "Show 128 cars" */
  onChange: (next: CarUrlState) => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** element that opens the sheet (e.g. the filter IconCircle) */
  trigger?: React.ReactNode
  overrides?: CarFilterOverrides
}

/**
 * FilterSheet: the phone /cars filters (BRIEF §9, ref 02) in a vaul Drawer, grouped by gray-200
 * rules in the Untitled style: make → model →
 * generation → trim, condition, histogram price (RWF/USD), year, mileage, fuel, transmission,
 * engine, body type, drive, district, seller type, verified only and sort. Changes stay in a
 * draft; the sticky footer has Reset and a live "Show 128 cars" (useCarCount on the draft).
 */
function FilterSheet({
  state,
  onChange,
  open,
  onOpenChange,
  trigger,
  overrides,
}: FilterSheetProps) {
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
          <FilterSheetBody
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

function ChipRow({ children, scroll = false }: { children: React.ReactNode; scroll?: boolean }) {
  return scroll ? (
    <div className="-mx-4 no-scrollbar flex gap-2 overflow-x-auto px-4 py-1 md:-mx-6 md:px-6">
      {children}
    </div>
  ) : (
    <div className="flex flex-wrap gap-2">{children}</div>
  )
}

function FilterSheetBody({
  initial,
  overrides,
  onApply,
}: {
  initial: CarUrlState
  overrides?: CarFilterOverrides
  onApply: (next: CarUrlState) => void
}) {
  const t = useT()
  const format = useFormat()
  const [draft, setDraft] = React.useState<CarUrlState>(initial)
  const data = useCarFilterData(draft, overrides)
  const facets = data.facets
  const patch = (next: Partial<CarUrlState>) => setDraft((current) => patchCarSearch(current, next))
  const sort = draft.sort ?? DEFAULT_CAR_SORT

  return (
    <>
      <DrawerHeader>
        <DrawerTitle>{t('filters.sheetTitle')}</DrawerTitle>
        <DrawerDescription className="sr-only">{t('filters.title')}</DrawerDescription>
      </DrawerHeader>
      <DrawerBody className="flex flex-col divide-y divide-line pb-6 *:py-5 *:first:pt-1">
        <FilterSection title={t('filters.make')}>
          <ChipRow scroll>
            <Chip
              active={!draft.make}
              onClick={() =>
                patch({
                  make: undefined,
                  model: undefined,
                  generation: undefined,
                  variant: undefined,
                })
              }
            >
              {t('common.all')}
            </Chip>
            {(facets?.make ?? []).map((make) => (
              <Chip
                key={make.value}
                active={draft.make === make.value}
                count={make.count}
                onClick={() =>
                  patch({
                    make: draft.make === make.value ? undefined : make.value,
                    model: undefined,
                    generation: undefined,
                    variant: undefined,
                  })
                }
              >
                {make.label}
              </Chip>
            ))}
          </ChipRow>
        </FilterSection>

        {draft.make ? (
          <FilterSection title={t('filters.model')}>
            <ChipRow>
              {(facets?.model ?? [])
                .filter((m) => m.makeSlug === draft.make)
                .map((model) => (
                  <Chip
                    key={model.value}
                    size="sm"
                    active={draft.model === model.value}
                    count={model.count}
                    onClick={() =>
                      patch({
                        model: draft.model === model.value ? undefined : model.value,
                        generation: undefined,
                        variant: undefined,
                      })
                    }
                  >
                    {model.label}
                  </Chip>
                ))}
            </ChipRow>
          </FilterSection>
        ) : null}

        {draft.model && (facets?.generation.length ?? 0) > 0 ? (
          <FilterSection title={t('filters.generation')}>
            <ChipRow>
              {facets!.generation.map((gen) => (
                <Chip
                  key={gen.value}
                  size="sm"
                  active={draft.generation === gen.value}
                  count={gen.count}
                  onClick={() =>
                    patch({
                      generation: draft.generation === gen.value ? undefined : gen.value,
                      variant: undefined,
                    })
                  }
                >
                  {gen.label}
                </Chip>
              ))}
            </ChipRow>
          </FilterSection>
        ) : null}

        {draft.generation && (facets?.variant.length ?? 0) > 0 ? (
          <FilterSection title={t('filters.trim')}>
            <ChipRow>
              {facets!.variant.map((variant) => (
                <Chip
                  key={variant.value}
                  size="sm"
                  active={draft.variant === variant.value}
                  count={variant.count}
                  onClick={() =>
                    patch({ variant: draft.variant === variant.value ? undefined : variant.value })
                  }
                >
                  {variant.label}
                </Chip>
              ))}
            </ChipRow>
          </FilterSection>
        ) : null}

        <FilterSection title={t('filters.condition')}>
          <ChipRow>
            <Chip active={!draft.condition} onClick={() => patch({ condition: undefined })}>
              {t('common.all')}
            </Chip>
            {CONDITIONS.map((condition) => (
              <Chip
                key={condition}
                active={draft.condition === condition}
                onClick={() =>
                  patch({ condition: draft.condition === condition ? undefined : condition })
                }
              >
                {t(`enums.condition.${condition}`)}
              </Chip>
            ))}
          </ChipRow>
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

        <FilterSection title={t('filters.year')}>
          <RangeSelect
            options={yearOptions(facets?.year)}
            format={String}
            descending
            size="lg"
            min={draft.yearMin}
            max={draft.yearMax}
            fromLabel={t('filters.yearFrom')}
            toLabel={t('filters.yearTo')}
            onChange={({ min, max }) => patch({ yearMin: min, yearMax: max })}
          />
        </FilterSection>

        <FilterSection title={t('filters.mileage')}>
          <RangeSelect
            options={MILEAGE_STEPS}
            format={format.km}
            size="lg"
            min={draft.mileageMin}
            max={draft.mileageMax}
            fromLabel={t('filters.mileageFrom')}
            toLabel={t('filters.mileageTo')}
            onChange={({ min, max }) => patch({ mileageMin: min, mileageMax: max })}
          />
        </FilterSection>

        <FilterSection title={t('filters.fuel')}>
          <ChipRow>
            {FUELS.map((fuel) => (
              <Chip
                key={fuel}
                size="sm"
                active={draft.fuel?.includes(fuel) ?? false}
                count={countOf(facets?.fuel, fuel)}
                onClick={() => patch({ fuel: toggleIn(draft.fuel, fuel) })}
              >
                {t(`enums.fuel.${fuel}`)}
              </Chip>
            ))}
          </ChipRow>
        </FilterSection>

        <FilterSection title={t('filters.transmission')}>
          <ChipRow>
            {TRANSMISSIONS.map((tx) => (
              <Chip
                key={tx}
                size="sm"
                active={draft.transmission?.includes(tx) ?? false}
                count={countOf(facets?.transmission, tx)}
                onClick={() => patch({ transmission: toggleIn(draft.transmission, tx) })}
              >
                {t(`enums.transmission.${tx}`)}
              </Chip>
            ))}
          </ChipRow>
        </FilterSection>

        <FilterSection title={t('filters.engine')}>
          <RangeSelect
            options={ENGINE_STEPS}
            format={format.cc}
            size="lg"
            min={draft.engineMin}
            max={draft.engineMax}
            fromLabel={t('filters.engineFrom')}
            toLabel={t('filters.engineTo')}
            onChange={({ min, max }) => patch({ engineMin: min, engineMax: max })}
          />
        </FilterSection>

        <FilterSection title={t('filters.body')}>
          <ChipRow>
            {BODY_TYPES.map((body) => (
              <Chip
                key={body}
                size="sm"
                active={draft.body?.includes(body) ?? false}
                count={countOf(facets?.body, body)}
                onClick={() => patch({ body: toggleIn(draft.body, body) })}
              >
                {t(`enums.body.${body}`)}
              </Chip>
            ))}
          </ChipRow>
        </FilterSection>

        <FilterSection title={t('filters.drive')}>
          <ChipRow>
            {DRIVES.map((drive) => (
              <Chip
                key={drive}
                size="sm"
                active={draft.drive?.includes(drive) ?? false}
                count={countOf(facets?.drive, drive)}
                onClick={() => patch({ drive: toggleIn(draft.drive, drive) })}
              >
                {t(`enums.drive.${drive}`)}
              </Chip>
            ))}
          </ChipRow>
        </FilterSection>

        {(facets?.district.length ?? 0) > 0 ? (
          <FilterSection title={t('filters.district')}>
            <ChipRow>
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
            </ChipRow>
          </FilterSection>
        ) : null}

        <FilterSection title={t('filters.sellerType')}>
          <ChipRow>
            {CAR_SELLER_KINDS.map((kind) => (
              <Chip
                key={kind}
                size="sm"
                active={draft.sellerType?.includes(kind) ?? false}
                count={countOf(facets?.sellerType, kind)}
                onClick={() => patch({ sellerType: toggleIn(draft.sellerType, kind) })}
              >
                {t(`enums.sellerKind.${kind}`)}
              </Chip>
            ))}
          </ChipRow>
        </FilterSection>

        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
          <span className="text-sm font-semibold text-ink-2">{t('filters.verifiedOnly')}</span>
          <Switch
            checked={draft.verifiedOnly ?? false}
            onCheckedChange={(on) => patch({ verifiedOnly: on || undefined })}
          />
        </label>

        <FilterSection title={t('filters.sort')}>
          <ChipRow>
            {CAR_SORTS.map((value) => (
              <Chip
                key={value}
                size="sm"
                active={sort === value}
                onClick={() => setDraft((current) => ({ ...current, sort: value }))}
              >
                {t(`enums.carSort.${value}`)}
              </Chip>
            ))}
          </ChipRow>
        </FilterSection>
      </DrawerBody>
      <DrawerFooter className="flex-row gap-3 bg-surface pb-[calc(16px+env(safe-area-inset-bottom))]">
        <Button variant="secondary" size="lg" onClick={() => setDraft(resetCarFilters(draft))}>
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
              ? t('filters.showCars', { count: data.count })
              : t('filters.showResults')}
          </span>
        </Button>
      </DrawerFooter>
    </>
  )
}

export { FilterSheet, type FilterSheetProps }
