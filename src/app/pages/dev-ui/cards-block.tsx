import { CarCard, FeaturedCard, PartCard, SellerCard, WishlistCard } from '@/components/listing'
import { DevBlock, DevGroup, Specimen } from './dev-ui-kit'
import {
  CAR_PRADO,
  CAR_RANGE_ROVER_USD,
  CAR_RAV4,
  CAR_SWIFT_NO_PHOTO,
  PART_BATTERY_STALE,
  PART_FILTER_DISCOUNT,
  PART_OUT_OF_STOCK,
  PART_PADS,
  SELLER_PARTS,
  SELLER_PENDING,
  SELLER_PRIVATE,
  SELLER_VERIFIED,
} from './listing-fixtures'

/** FeaturedCard, CarCard, WishlistCard, PartCard and SellerCard. */
function CardsBlock() {
  return (
    <DevBlock
      id="cards"
      title="Cards"
      description="Listing cards in every variant (ref 02, 03, 05). The title link covers the card; heart, ⋯, seal and contact sit above it."
    >
      <DevGroup
        title="FeaturedCard"
        description="Featured badge, heart, GhostTitle, framed photo on the Podium, ↗ link."
      >
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <FeaturedCard car={CAR_PRADO} priority />
          <FeaturedCard car={CAR_RANGE_ROVER_USD} />
          <FeaturedCard car={CAR_SWIFT_NO_PHOTO} />
        </div>
      </DevGroup>

      <DevGroup
        title="CarCard · grid (desktop)"
        description="Featured: gold tab and 1.5px gold border. Views pill, heart square, Show contacts pill, grey price panel."
      >
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <CarCard car={CAR_PRADO} variant="grid" />
          <CarCard car={CAR_RAV4} variant="grid" />
          <CarCard car={CAR_SWIFT_NO_PHOTO} variant="grid" />
        </div>
      </DevGroup>

      <DevGroup title="CarCard · list (desktop)">
        <div className="flex flex-col gap-4">
          <CarCard car={CAR_RANGE_ROVER_USD} variant="list" />
          <CarCard car={CAR_RAV4} variant="list" />
        </div>
      </DevGroup>

      <DevGroup
        title="CarCard · mobile"
        description="Title and year/trim, mileage and transmission top-right, NEW/USED badge, Show contacts reveals the numbers inline."
      >
        <div className="grid max-w-3xl gap-4 md:grid-cols-2">
          <CarCard car={CAR_RAV4} variant="mobile" />
          <CarCard car={CAR_SWIFT_NO_PHOTO} variant="mobile" />
        </div>
      </DevGroup>

      <DevGroup
        title="WishlistCard"
        description="Favorites (ref 02): NEW/USED badge, heart, rating, price, district."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <WishlistCard item={{ listingType: 'car', listing: CAR_PRADO }} />
          <WishlistCard item={{ listingType: 'car', listing: CAR_SWIFT_NO_PHOTO }} />
          <WishlistCard item={{ listingType: 'part', listing: PART_FILTER_DISCOUNT }} />
        </div>
      </DevGroup>

      <DevGroup title="PartCard · grid">
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <PartCard part={PART_PADS} />
          <PartCard part={PART_FILTER_DISCOUNT} />
          <PartCard part={PART_BATTERY_STALE} />
        </div>
      </DevGroup>

      <DevGroup title="PartCard · list and mobile">
        <div className="flex flex-col gap-4">
          <PartCard part={PART_PADS} variant="list" />
          <div className="grid max-w-3xl gap-4 md:grid-cols-2">
            <PartCard part={PART_FILTER_DISCOUNT} variant="mobile" />
            <PartCard part={PART_OUT_OF_STOCK} variant="mobile" />
          </div>
        </div>
      </DevGroup>

      <DevGroup
        title="SellerCard"
        description="Verified (scope written out), pending, private seller, compact."
      >
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <Specimen label="Dealer · open now" className="w-full">
            <SellerCard
              seller={SELLER_VERIFIED}
              activeListings={12}
              opening={{ openNow: true, today: { open: '08:00', close: '18:00' }, nextOpen: null }}
              className="w-full"
            />
          </Specimen>
          <Specimen label="Pending · closed" className="w-full">
            <SellerCard
              seller={SELLER_PENDING}
              activeListings={4}
              opening={{ openNow: false, today: null, nextOpen: { day: 'mon', open: '08:30' } }}
              className="w-full"
            />
          </Specimen>
          <Specimen label="Private seller" className="w-full">
            <SellerCard seller={SELLER_PRIVATE} activeListings={1} className="w-full" />
          </Specimen>
          <Specimen label="Compact" className="w-full">
            <SellerCard
              seller={SELLER_PARTS}
              activeListings={31}
              variant="compact"
              className="w-full"
            />
          </Specimen>
        </div>
      </DevGroup>
    </DevBlock>
  )
}

export { CardsBlock }
