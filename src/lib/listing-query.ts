/**
 * Filtering, sorting, pagination, facets and price histograms for /cars and /parts (BRIEF §5, §9).
 * Pure functions over plain arrays: the services pass the merged seed + overlay data and a
 * context with lookups, the demo exchange rate and the demo clock.
 *
 * - Only `published` listings are public; every function here starts from those.
 * - Prices in search params are MAJOR units of `currency` (RWF by default). RWF and USD prices are
 *   compared through toRwfMinor() with the admin setting `fxRwfPerUsd` (D-014).
 * - 24 results per page; `meta` is { page, pageSize, total }. A page past the end is clamped to
 *   the last page.
 * - Fit is matched on fitment records only (lib/fitment), never on the part name.
 *
 * The code lives in ./listing-query/{shared,cars,parts}.ts; import from this module.
 */
export {
  boundToRwfMinor,
  buildPriceHistogram,
  carSellerKind,
  compareNewest,
  isFeaturedAt,
  isPublicListing,
  isPublicStatus,
  isVerifiedSeller,
  paginate,
  partSellerKind,
  priceInCurrency,
  type ListingQueryContext,
  type PageResult,
} from './listing-query/shared'
export {
  carFacets,
  carPriceHistogram,
  countCars,
  filterCars,
  searchCars,
  sortCars,
} from './listing-query/cars'
export {
  categoryTree,
  countParts,
  countPartsByCategory,
  filterParts,
  partAvailability,
  partFacets,
  partNumbers,
  partPriceHistogram,
  partRelevance,
  searchParts,
  sortParts,
  type PartRelevance,
} from './listing-query/parts'
