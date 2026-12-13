import { CogIcon, GaugeIcon, Settings2Icon, ZapIcon } from 'lucide-react'
import {
  ConditionBadge,
  FeaturedBadge,
  FitBadge,
  OemNumber,
  PriceTag,
  Rating,
  SpecTile,
  StatusChip,
  StockLabel,
  VerifiedBadge,
} from '@/components/listing'
import { LISTING_STATUSES } from '@/types'
import { DevBlock, DevGroup, Specimen, SpecimenGrid } from './dev-ui-kit'
import {
  PART_BATTERY_STALE,
  PART_FILTER_DISCOUNT,
  PART_OUT_OF_STOCK,
  PART_PADS,
  SELLER_VERIFIED,
} from './listing-fixtures'

/** Prices, badges, labels and spec tiles. */
function LabelsBlock() {
  return (
    <DevBlock
      id="labels"
      title="Prices, badges and labels"
      description="Small listing pieces (src/components/listing). Status colours carry meaning only; their labels are darkened for AA."
    >
      <DevGroup title="PriceTag">
        <SpecimenGrid min="12rem">
          <Specimen label="Full RWF · lg">
            <PriceTag price={{ amountMinor: 32_500_000, currency: 'RWF' }} size="lg" />
          </Specimen>
          <Specimen label="Compact">
            <PriceTag price={{ amountMinor: 32_500_000, currency: 'RWF' }} compact />
          </Specimen>
          <Specimen label="USD · negotiable">
            <PriceTag price={{ amountMinor: 2_490_000, currency: 'USD' }} negotiable size="lg" />
          </Specimen>
          <Specimen label="Part discount">
            <PriceTag
              price={PART_FILTER_DISCOUNT.price}
              discountedPrice={PART_FILTER_DISCOUNT.discountedPrice}
              discountPct={PART_FILTER_DISCOUNT.discountPct}
            />
          </Specimen>
          <Specimen label="Detail · xl">
            <PriceTag price={{ amountMinor: 68_500_000, currency: 'RWF' }} size="xl" />
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup
        title="VerifiedBadge and Rating"
        description="Tap the seal: the popover states exactly what was checked and that nothing was inspected."
      >
        <SpecimenGrid min="12rem">
          <Specimen label="Label">
            <VerifiedBadge verification={SELLER_VERIFIED.verification} />
          </Specimen>
          <Specimen label="Pill">
            <VerifiedBadge verification={SELLER_VERIFIED.verification} variant="pill" />
          </Specimen>
          <Specimen label="Icon">
            <VerifiedBadge verification={SELLER_VERIFIED.verification} variant="icon" />
          </Specimen>
          <Specimen label="Pending → nothing">
            <span className="text-small text-muted">
              <VerifiedBadge verification={{ status: 'pending' }} />—
            </span>
          </Specimen>
          <Specimen label="Rating · sm">
            <Rating rating={{ avg: 4.6, count: 23 }} />
          </Specimen>
          <Specimen label="Rating · md">
            <Rating rating={{ avg: 3.4, count: 7 }} size="md" />
          </Specimen>
          <Specimen label="Not rated">
            <Rating />
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup
        title="FitBadge and StockLabel"
        description="A fit is shown only for a matching fitment record and always names its source."
      >
        <SpecimenGrid min="16rem">
          <Specimen label="Manufacturer catalogue">
            <FitBadge fit={PART_PADS.fit} showNotes />
          </Specimen>
          <Specimen label="Seller-provided">
            <FitBadge fit={PART_FILTER_DISCOUNT.fit} />
          </Specimen>
          <Specimen label="Universal fit">
            <FitBadge universal />
          </Specimen>
          <Specimen label="In stock · updated">
            <StockLabel stock={PART_PADS.stock} showUpdated />
          </Specimen>
          <Specimen label="Low stock">
            <StockLabel stock={PART_FILTER_DISCOUNT.stock} />
          </Specimen>
          <Specimen label="To order">
            <StockLabel
              stock={{
                ...PART_PADS.stock,
                state: 'to_order',
                labelKey: 'enums.availability.to_order',
                tone: 'warning',
                count: 0,
              }}
            />
          </Specimen>
          <Specimen label="Stale → confirm">
            <StockLabel stock={PART_BATTERY_STALE.stock} showUpdated />
          </Specimen>
          <Specimen label="Out of stock">
            <StockLabel stock={PART_OUT_OF_STOCK.stock} />
          </Specimen>
        </SpecimenGrid>
      </DevGroup>

      <DevGroup title="StatusChip" description="Every listing status.">
        <div className="flex flex-wrap gap-3">
          {LISTING_STATUSES.map((status) => (
            <StatusChip key={status} status={status} />
          ))}
        </div>
      </DevGroup>

      <DevGroup title="Badges and part number">
        <div className="flex flex-wrap items-center gap-4">
          <ConditionBadge condition="new" />
          <ConditionBadge condition="used" />
          <ConditionBadge condition="refurbished" />
          <FeaturedBadge />
          <FeaturedBadge year={2019} />
          <FeaturedBadge variant="tab" />
          <OemNumber number="04465-42180" />
        </div>
      </DevGroup>

      <DevGroup
        title="SpecTile"
        description="2×2 tiles on the detail page; bare stats in the Showroom row."
      >
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="grid grid-cols-2 gap-3">
            <SpecTile icon={Settings2Icon} value="2,755" unit="cc" label="Engine" />
            <SpecTile icon={GaugeIcon} value="61,500" unit="km" label="Mileage" />
            <SpecTile icon={CogIcon} value="Automatic" label="Transmission" />
            <SpecTile icon={ZapIcon} value="4×4" label="Drive" />
          </div>
          <div className="grid grid-cols-3 divide-x divide-line self-start">
            <SpecTile variant="stat" value="2.8" unit="L" label="Engine" className="pr-4" />
            <SpecTile variant="stat" value="61,500" unit="km" label="Mileage" className="px-4" />
            <SpecTile variant="stat" value="2019" label="Year" className="pl-4" />
          </div>
        </div>
      </DevGroup>
    </DevBlock>
  )
}

export { LabelsBlock }
