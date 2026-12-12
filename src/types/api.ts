import type { Currency, ID } from './common'
import type { ColourFamily, Condition, PartCondition, PartOrigin } from './listing'
import type { BusinessType } from './user'
import type { BodyType, Drive, Fuel, Transmission } from './vehicle'

/** Pagination meta, mirrors the future REST API. 24 results per page by default. */
export interface ApiMeta {
  page: number
  pageSize: number
  total: number
}

/** Every mock service resolves to this envelope, e.g. cars.search() → GET /api/v1/cars */
export interface ApiResponse<T> {
  data: T
  meta?: ApiMeta
}

export type Paginated<T> = Required<ApiResponse<T[]>>

export const API_ERROR_CODES = [
  'bad_request',
  'validation_error',
  'unauthorized',
  'forbidden',
  'not_found',
  'conflict',
  'rate_limited',
  'internal',
] as const
export type ApiErrorCode = (typeof API_ERROR_CODES)[number]

/** Error body: { code, message, details } */
export interface ApiErrorBody {
  code: ApiErrorCode
  message: string
  details?: unknown
}

export const PAGE_SIZE = 24

export type CarSort = 'newest' | 'price_asc' | 'price_desc' | 'mileage_asc'
export type CarSellerKind = 'dealer' | 'individual'

/**
 * Car search filters. Lives in the URL (see lib/search-params) so results are shareable
 * and the back button works. Price bounds are in MAJOR units of `currency` (RWF or USD).
 */
export interface CarSearchParams {
  q?: string
  /** make slug, e.g. "toyota" */
  make?: string
  /** nameplate slug shared by all generations, e.g. "rav4" */
  model?: string
  /** VehicleModel id (one generation) */
  generation?: ID
  /** VehicleVariant id (trim) */
  variant?: ID
  condition?: Condition
  priceMin?: number
  priceMax?: number
  /** currency of priceMin/priceMax; RWF by default */
  currency?: Currency
  yearMin?: number
  yearMax?: number
  mileageMin?: number
  mileageMax?: number
  fuel?: Fuel[]
  transmission?: Transmission[]
  /** engine capacity in cc */
  engineMin?: number
  engineMax?: number
  body?: BodyType[]
  drive?: Drive[]
  colour?: ColourFamily[]
  /** district slugs, e.g. ["gasabo", "kicukiro"] */
  district?: string[]
  sellerType?: CarSellerKind[]
  verifiedOnly?: boolean
  negotiableOnly?: boolean
  featuredOnly?: boolean
  /** seller page: business id or individual seller user id */
  sellerId?: ID
  sort?: CarSort
  page?: number
  pageSize?: number
}

export type PartSort = 'relevance' | 'newest' | 'price_asc'
export type PartAvailability = 'in_stock' | 'to_order'
export type PartSellerKind = Extract<BusinessType, 'parts_shop' | 'wholesaler' | 'dealer'>

/** The buyer's selected vehicle on /parts (also saved to the garage). */
export interface VehicleSelection {
  makeId?: ID
  /** VehicleModel id (generation) */
  modelId?: ID
  year?: number
  /** VehicleVariant id (engine) */
  variantId?: ID
}

export interface PartSearchParams {
  q?: string
  /** top-level category slug */
  category?: string
  /** subcategory slug */
  subcategory?: string
  brand?: string[]
  condition?: PartCondition[]
  origin?: PartOrigin[]
  priceMin?: number
  priceMax?: number
  currency?: Currency
  availability?: PartAvailability[]
  sellerType?: PartSellerKind[]
  verifiedOnly?: boolean
  district?: string[]
  /** vehicle-first search: only parts with a matching fitment record (plus universal-fit items when includeUniversal) */
  vehicle?: VehicleSelection
  includeUniversal?: boolean
  sellerId?: ID
  sort?: PartSort
  page?: number
  pageSize?: number
}

/** Histogram for the price range slider (computed from the current filters, excluding price). */
export interface PriceHistogram {
  currency: Currency
  min: number
  max: number
  /** equal-width bins between min and max (major units) */
  bins: { from: number; to: number; count: number }[]
}

export interface FacetCount {
  value: string
  label: string
  count: number
}

/** Facet option for an enum filter. The UI labels it with t(`enums.<group>.<value>`). */
export interface EnumFacet<T extends string = string> {
  value: T
  count: number
}

/** Model facet option: `value` is the nameplate slug ("rav4"), `makeSlug` its make ("toyota"). */
export interface ModelFacet extends FacetCount {
  makeSlug: string
}

/** Smallest and largest value among the matching listings. */
export interface RangeFacet {
  min: number
  max: number
}

/**
 * Filter counts for /cars. Each dimension is counted over the listings that match every OTHER
 * active filter, so options stay visible while they are selected.
 */
export interface CarFacets {
  /** listings matching every filter */
  total: number
  /** value: make slug, label: make name */
  make: FacetCount[]
  /** value: nameplate slug; limited to the selected make when one is set */
  model: ModelFacet[]
  /** value: VehicleModel id, label: "XA50 (2018–)"; only when a model is selected */
  generation: FacetCount[]
  /** value: VehicleVariant id, label: trim; only when a generation is selected */
  variant: FacetCount[]
  condition: EnumFacet<Condition>[]
  body: EnumFacet<BodyType>[]
  fuel: EnumFacet<Fuel>[]
  transmission: EnumFacet<Transmission>[]
  drive: EnumFacet<Drive>[]
  colour: EnumFacet<ColourFamily>[]
  /** value: district slug, label: district name */
  district: FacetCount[]
  sellerType: EnumFacet<CarSellerKind>[]
  year: RangeFacet | null
  /** km */
  mileage: RangeFacet | null
  /** cc; battery-electric cars are left out */
  engine: RangeFacet | null
  /** matching listings from verified sellers */
  verified: number
  negotiable: number
  featured: number
}

/** One node of the part category tree with the number of matching parts. */
export interface CategoryFacet {
  id: ID
  slug: string
  name: { en: string; rw: string }
  icon?: string
  count: number
  children: CategoryFacet[]
}

/** Filter counts for /parts (same counting rule as CarFacets). */
export interface PartFacets {
  total: number
  category: CategoryFacet[]
  /** value and label: brand as written by the seller */
  brand: FacetCount[]
  condition: EnumFacet<PartCondition>[]
  origin: EnumFacet<PartOrigin>[]
  availability: EnumFacet<PartAvailability>[]
  sellerType: EnumFacet<PartSellerKind>[]
  /** value: district slug, label: district name */
  district: FacetCount[]
  verified: number
  /** universal-fit parts among the matches when the vehicle filter is ignored */
  universal: number
}
