import { z } from 'zod'
import {
  AVAILABILITIES,
  CAR_SELLER_KINDS,
  CAR_SORTS,
  CONDITIONS,
  PART_CONDITIONS,
  PART_ORIGINS,
  PART_SELLER_KINDS,
  PART_SORTS,
} from '@/lib/search-params'
import {
  BODY_TYPES,
  COLOUR_FAMILIES,
  CURRENCIES,
  DRIVES,
  FUELS,
  REPORT_REASONS,
  TRANSMISSIONS,
} from '@/types'

/**
 * Input schemas shared by the services. Search params are validated for type here and then
 * cleaned by lib/search-params (normalize*), which drops out-of-range values.
 */

export const idSchema = z.string().trim().min(1).max(120)
export const slugSchema = z.string().trim().min(1).max(160)
export const listingTypeSchema = z.enum(['car', 'part'])
export const listingRefSchema = z.object({ listingType: listingTypeSchema, listingId: idSchema })
export const currencySchema = z.enum(CURRENCIES)
export const limitSchema = z.number().int().min(1).max(60)

const num = z.number().finite()
const int = z.number().int()
const text = z.string().max(200)

export const carSearchSchema = z.object({
  q: text.optional(),
  make: text.optional(),
  model: text.optional(),
  generation: text.optional(),
  variant: text.optional(),
  condition: z.enum(CONDITIONS).optional(),
  priceMin: num.min(0).optional(),
  priceMax: num.min(0).optional(),
  currency: currencySchema.optional(),
  yearMin: int.optional(),
  yearMax: int.optional(),
  mileageMin: int.min(0).optional(),
  mileageMax: int.min(0).optional(),
  fuel: z.array(z.enum(FUELS)).optional(),
  transmission: z.array(z.enum(TRANSMISSIONS)).optional(),
  engineMin: int.min(0).optional(),
  engineMax: int.min(0).optional(),
  body: z.array(z.enum(BODY_TYPES)).optional(),
  drive: z.array(z.enum(DRIVES)).optional(),
  colour: z.array(z.enum(COLOUR_FAMILIES)).optional(),
  district: z.array(text).optional(),
  sellerType: z.array(z.enum(CAR_SELLER_KINDS)).optional(),
  verifiedOnly: z.boolean().optional(),
  negotiableOnly: z.boolean().optional(),
  featuredOnly: z.boolean().optional(),
  sellerId: text.optional(),
  sort: z.enum(CAR_SORTS).optional(),
  page: int.min(1).optional(),
  pageSize: int.min(1).max(60).optional(),
})

export const vehicleSelectionSchema = z.object({
  makeId: text.optional(),
  modelId: text.optional(),
  year: int.optional(),
  variantId: text.optional(),
})

export const partSearchSchema = z.object({
  q: text.optional(),
  category: text.optional(),
  subcategory: text.optional(),
  brand: z.array(text).optional(),
  condition: z.array(z.enum(PART_CONDITIONS)).optional(),
  origin: z.array(z.enum(PART_ORIGINS)).optional(),
  priceMin: num.min(0).optional(),
  priceMax: num.min(0).optional(),
  currency: currencySchema.optional(),
  availability: z.array(z.enum(AVAILABILITIES)).optional(),
  sellerType: z.array(z.enum(PART_SELLER_KINDS)).optional(),
  verifiedOnly: z.boolean().optional(),
  district: z.array(text).optional(),
  vehicle: vehicleSelectionSchema.optional(),
  includeUniversal: z.boolean().optional(),
  sellerId: text.optional(),
  sort: z.enum(PART_SORTS).optional(),
  page: int.min(1).optional(),
  pageSize: int.min(1).max(60).optional(),
})

export const reportReasonSchema = z.enum(REPORT_REASONS)
export const enquiryChannelSchema = z.enum(['call', 'whatsapp', 'show_contacts'])
export const localeSchema = z.enum(['en', 'rw'])
export const roleSchema = z.enum([
  'visitor',
  'buyer',
  'individual_seller',
  'dealer',
  'parts_shop',
  'moderator',
  'admin',
])
