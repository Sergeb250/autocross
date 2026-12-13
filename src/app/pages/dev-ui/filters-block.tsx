import { SlidersHorizontalIcon } from 'lucide-react'
import * as React from 'react'
import { IconCircle } from '@/components/brand/icon-circle'
import {
  ActiveFilterChips,
  Chip,
  COLOUR_FAMILY_HEX,
  ColourSwatches,
  FilterPanel,
  FilterSheet,
  HistogramRangeSlider,
  LIGHT_FAMILIES,
  PartFilterPanel,
  PartFilterSheet,
  ScopeSwitch,
  SortSelect,
  ToggleMoreGroup,
  ViewToggle,
} from '@/components/filters'
import { Button } from '@/components/ui/button'
import {
  carFilterChips,
  countCarFilters,
  removeCarFilter,
  resetCarFilters,
  type CarUrlState,
  type PartUrlState,
  type ResultsView,
} from '@/lib/search-params'
import { COLOUR_FAMILIES, type CarSort, type Currency } from '@/types'
import { DevBlock, DevGroup, SIMULATED_FOCUS, Specimen, SpecimenGrid } from './dev-ui-kit'
import { CAR_FACETS, HISTOGRAM, PART_FACETS, PART_HISTOGRAM } from './listing-fixtures'

const NAMES = {
  make: (slug: string) => CAR_FACETS.make.find((m) => m.value === slug)?.label,
  model: (slug: string) => CAR_FACETS.model.find((m) => m.value === slug)?.label,
  district: (slug: string) => CAR_FACETS.district.find((d) => d.value === slug)?.label,
}

/** Chips, swatches, histogram slider, active chips, the filter panels and sheets. */
function FiltersBlock() {
  const [state, setState] = React.useState<CarUrlState>({
    make: 'toyota',
    model: 'rav4',
    yearMin: 2018,
    transmission: ['automatic', 'cvt'],
    fuel: ['petrol'],
    priceMin: 18_000_000,
    priceMax: 48_000_000,
    body: ['suv'],
    colour: ['white', 'silver'],
    district: ['gasabo', 'kicukiro'],
    verifiedOnly: true,
  })
  const [partState, setPartState] = React.useState<PartUrlState>({
    category: 'brakes',
    condition: ['new'],
  })
  const [swatches, setSwatches] = React.useState<string[]>(['red'])
  const [range, setRange] = React.useState<{ min?: number; max?: number }>({
    min: 24_000_000,
    max: 66_000_000,
  })
  const [currency, setCurrency] = React.useState<Currency>('RWF')
  const [sort, setSort] = React.useState<CarSort>('newest')
  const [view, setView] = React.useState<ResultsView>('grid')
  const [tx, setTx] = React.useState<string[]>(['automatic', 'dct'])
  const carOverrides = { facets: CAR_FACETS, histogram: HISTOGRAM, count: 128 }
  const partOverrides = { facets: PART_FACETS, histogram: PART_HISTOGRAM, count: 42 }
  const active = countCarFilters(state)

  return (
    <DevBlock
      id="filters"
      title="Filters"
      description="Controlled components: state + onChange(next); the page owns URL syncing. Panels apply live; sheets keep a draft until “Show 128 cars”. Counts here come from fixtures."
    >
      <DevGroup
        title="Chip"
        description="40px pill; 32px dense. Hover gold border, pressed gold-soft."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Chip active={false}>SUV</Chip>
          <Chip active={false} className="border-gold text-ink">
            Hover
          </Chip>
          <Chip active>Active</Chip>
          <Chip active={false} count={64}>
            Toyota
          </Chip>
          <Chip active={false} className={SIMULATED_FOCUS}>
            Focus
          </Chip>
          <Chip active={false} disabled>
            Disabled
          </Chip>
          <Chip onRemove={() => undefined}>Automatic</Chip>
          <Chip size="sm" active>
            Dense active
          </Chip>
          <Chip size="sm" onRemove={() => undefined}>
            Gasabo
          </Chip>
        </div>
      </DevGroup>

      <DevGroup title="ColourSwatches, ToggleMoreGroup, ScopeSwitch, sort and view">
        <SpecimenGrid min="18rem">
          <Specimen label="Swatches · multiple" className="w-full">
            <ColourSwatches
              label="Exterior colour"
              options={COLOUR_FAMILIES.map((value) => ({
                value,
                label: value,
                hex: COLOUR_FAMILY_HEX[value],
                light: LIGHT_FAMILIES.has(value),
              }))}
              value={swatches}
              onValueChange={setSwatches}
            />
          </Specimen>
          <Specimen label="Segmented + more (hidden option on: gold dot)" className="w-full">
            <ToggleMoreGroup
              label="Transmission"
              options={[
                { value: 'manual', label: 'Manual' },
                { value: 'automatic', label: 'Automatic' },
                { value: 'cvt', label: 'CVT' },
                { value: 'dct', label: 'Dual-clutch' },
              ]}
              value={tx}
              onValueChange={setTx}
              className="w-full"
            />
          </Specimen>
          <Specimen label="Cars | Spare parts" className="w-full">
            <ScopeSwitch current="cars" className="w-full" />
          </Specimen>
          <Specimen label="Sort and view">
            <div className="flex items-center gap-3">
              <SortSelect kind="car" value={sort} onValueChange={setSort} />
              <ViewToggle value={view} onValueChange={setView} />
            </div>
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup
        title="HistogramRangeSlider"
        description="Bars inside the range in gold-ink, outside in the line colour."
      >
        <SpecimenGrid min="18rem">
          <Specimen label="With data · RWF/USD toggle" className="w-full">
            <HistogramRangeSlider
              histogram={HISTOGRAM}
              currency={currency}
              onCurrencyChange={setCurrency}
              min={range.min}
              max={range.max}
              onValueCommit={setRange}
              className="w-full"
            />
          </Specimen>
          <Specimen label="Loading" className="w-full">
            <HistogramRangeSlider
              histogram={null}
              loading
              currency="RWF"
              onValueCommit={() => undefined}
              className="w-full"
            />
          </Specimen>
          <Specimen label="No data" className="w-full">
            <HistogramRangeSlider
              histogram={{ currency: 'RWF', min: 0, max: 0, bins: [] }}
              currency="RWF"
              onValueCommit={() => undefined}
              className="w-full"
            />
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup
        title="ActiveFilterChips"
        description="From carFilterChips(state); remove one or Clear all. Linked to the panel below."
      >
        <ActiveFilterChips
          chips={carFilterChips(state, NAMES)}
          onRemove={(chip) => setState(removeCarFilter(state, chip))}
          onClearAll={() => setState(resetCarFilters(state))}
        />
      </DevGroup>

      <DevGroup
        title="FilterPanel and PartFilterPanel (desktop, 296px)"
        description="The sheets open from the filter buttons (phone and tablet)."
      >
        <div className="flex flex-wrap items-start gap-8">
          <FilterPanel
            state={state}
            onChange={setState}
            overrides={carOverrides}
            className="w-74 shrink-0"
          />
          <PartFilterPanel
            state={partState}
            onChange={setPartState}
            overrides={partOverrides}
            className="w-74 shrink-0"
          />
          <div className="flex flex-col gap-4">
            <Specimen label="FilterSheet trigger">
              <FilterSheet
                state={state}
                onChange={setState}
                overrides={carOverrides}
                trigger={
                  <IconCircle
                    label={`Filters, ${active} active`}
                    data-testid="open-dev-filters"
                    dot={active > 0}
                  >
                    <SlidersHorizontalIcon strokeWidth={1.75} />
                  </IconCircle>
                }
              />
            </Specimen>
            <Specimen label="PartFilterSheet trigger">
              <PartFilterSheet
                state={partState}
                onChange={setPartState}
                overrides={partOverrides}
                trigger={<Button variant="secondary">Filter parts</Button>}
              />
            </Specimen>
          </div>
        </div>
      </DevGroup>
    </DevBlock>
  )
}

export { FiltersBlock }
