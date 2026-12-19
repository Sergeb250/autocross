import { carHeading, carHref, partName, partHref } from '@/components/listing'
import { useLocale } from '@/lib/i18n'
import type { ListingView } from '@/services/types'
/** Title and link of a listing view (cars: "Toyota RAV4 2019", parts: the localized name). */
export function useListingLabel() {
  const locale = useLocale()
  return (item: ListingView) =>
    item.listingType === 'car'
      ? {
          title: `${carHeading(item.listing)} ${item.listing.year}`,
          href: carHref(item.listing),
        }
      : { title: partName(item.listing, locale), href: partHref(item.listing) }
}

/** What the buyer pays: a part's discounted price when it has one. */
export function effectivePrice(item: ListingView) {
  return item.listingType === 'part'
    ? (item.listing.discountedPrice ?? item.listing.price)
    : item.listing.price
}
