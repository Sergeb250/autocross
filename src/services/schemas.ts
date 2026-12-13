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
  FITMENT_SOURCES,
  FUELS,
  REPORT_REASONS,
  TRANSMISSIONS,
} from '@/types'
import { normalizeRwandaPhone } from '@/lib/contact'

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

// =============================================================================================
// Account, selling and seller dashboard inputs (services auth, me, listings, dashboard,
// business). The sell wizard and the account forms can reuse these with zodResolver.
//
// Conventions:
// - Field schemas carry NO .default(): zod 4 applies defaults inside .optional()/.partial(), which
//   would overwrite fields in PATCH-style updates. Defaults are applied by the services instead.
// - Optional text fields also accept '' or null ("not set"; in an update: clear the field).
// - Cross-field and database checks (variant exists, year in the model's range, enough photos
//   at submission, …) happen in the services, so these object schemas stay plain and
//   .pick() / .partial() / .extend() work for per-step wizard validation.
// =============================================================================================

/** '' and null mean "not set" (in an update: clear it). */
function blankable<T extends z.ZodType>(schema: T) {
  return z.union([schema, z.literal(''), z.null()]).optional()
}

/** A Rwandan mobile number in any common spelling, normalised to E.164 ("+250788123456"). */
export const rwandaPhoneSchema = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .transform((value, ctx) => {
    const e164 = normalizeRwandaPhone(value)
    if (!e164) {
      ctx.addIssue({ code: 'custom', message: 'Enter a Rwandan mobile number (+250 7X XXX XXXX).' })
      return z.NEVER
    }
    return e164
  })

/** Lower-cased e-mail address. */
export const emailSchema = z.string().trim().toLowerCase().max(160).pipe(z.email())
export const personNameSchema = z.string().trim().min(2).max(80)
export const otpCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'Enter the 6-digit code.')
export const contactChannelsSchema = z
  .array(z.enum(['call', 'whatsapp']))
  .min(1, 'Choose at least one public channel.')
  .max(2)

export const loginEmailSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(200),
})

export const otpRequestSchema = z.object({ phone: rwandaPhoneSchema })

export const otpVerifySchema = z.object({
  phone: rwandaPhoneSchema,
  code: otpCodeSchema,
  /** used only when the phone has no account yet (a buyer account is created) */
  name: personNameSchema.optional(),
  preferredLanguage: localeSchema.optional(),
})

export const registerSchema = z
  .object({
    name: personNameSchema,
    phone: blankable(rwandaPhoneSchema),
    email: blankable(emailSchema),
    preferredLanguage: localeSchema,
    /** consent to the Terms and the Privacy notice */
    consent: z.literal(true, 'You need to accept the Terms and the Privacy notice.'),
    locationId: idSchema.optional(),
  })
  .refine((v) => Boolean(v.phone) || Boolean(v.email), {
    message: 'Enter a phone number or an e-mail address.',
    path: ['phone'],
  })

export const recoverSchema = z.object({ phoneOrEmail: z.string().trim().min(3).max(160) })

export const profileUpdateSchema = z.object({
  name: personNameSchema.optional(),
  email: blankable(emailSchema),
  preferredLanguage: localeSchema.optional(),
  locationId: idSchema.optional(),
})

export const notificationPreferencesPatchSchema = z.object({
  savedSearchAlerts: z.boolean().optional(),
  listingUpdates: z.boolean().optional(),
  enquiries: z.boolean().optional(),
  tips: z.boolean().optional(),
  sms: z.boolean().optional(),
  email: z.boolean().optional(),
})

export const preferencesUpdateSchema = z.object({
  notifications: notificationPreferencesPatchSchema.optional(),
})

// ---- listings (sell wizard) -----------------------------------------------------------------

export const MEDIA_KINDS = [
  'exterior',
  'interior',
  'engine',
  'odometer',
  'cutout',
  'spin',
  'part_number',
  'packaging',
] as const

/** Seed photos ("/images/…"), seller uploads ("idb:<key>") or https URLs. */
export const mediaUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(2000)
  .refine((url) => url.startsWith('idb:') || url.startsWith('/') || url.startsWith('https://'), {
    message: 'Unsupported photo address.',
  })

export const mediaSchema = z.object({
  id: idSchema,
  url: mediaUrlSchema,
  kind: z.enum(MEDIA_KINDS),
  alt: z.string().trim().max(200).optional(),
  /** 0 = cover; the services renumber 0…n-1 in this order */
  sortOrder: z.number().int().min(0).max(1000).optional(),
  width: z.number().int().min(0).max(20_000),
  height: z.number().int().min(0).max(20_000),
  creditId: z.string().max(120).optional(),
  srcSet: z.string().max(4000).optional(),
  blurDataUrl: z.string().max(20_000).optional(),
})

export const moneyInputSchema = z.object({
  amountMinor: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
  currency: currencySchema,
})

/** Seller-written text in English and/or Kinyarwanda ('' = not given). */
export const localizedTextSchema = z.object({
  en: z.string().trim().max(5000).optional(),
  rw: z.string().trim().max(5000).optional(),
})

export const colourSchema = z.object({
  name: z.string().trim().min(1).max(60),
  hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a colour like #F4F1EA.'),
  family: z.enum(COLOUR_FAMILIES),
})

/** ISO 3166-1 alpha-2, upper-cased ("JP", "AE"). */
export const countryCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{2}$/, 'Use a two-letter country code.')

/** 17 characters, no I, O or Q (upper-cased). PRIVATE: never public. */
export const vinSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-HJ-NPR-Z0-9]{17}$/, 'A VIN has 17 letters and digits (no I, O or Q).')

/** Rwandan plate, e.g. "RAD 123 A" (upper-cased). PRIVATE: never public. */
export const plateSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9][A-Z0-9 -]{2,11}$/, 'Enter the plate as written, e.g. RAD 123 A.')

export const inspectionSchema = z.object({
  by: z.string().trim().min(2).max(120),
  at: z.iso.datetime({ offset: true }),
  summary: localizedTextSchema,
})

/** Photo rules of the sell wizard (BRIEF §5 Uploads). */
export const LISTING_PHOTO_LIMITS = {
  car: { min: 4, max: 20 },
  part: { min: 1, max: 20 },
} as const

/**
 * Every field the car sell wizard collects. Specs left out (body type, engine, fuel,
 * transmission, drive, hp, cylinders, battery) default to the chosen variant and model.
 * createCar validates this whole object; updateCar takes carFieldsSchema.partial().
 */
export const carFieldsSchema = z.object({
  /** list under this business (an active membership); omitted: the seller's main business, if any */
  businessId: idSchema.optional(),
  // vehicle
  variantId: idSchema,
  year: z.number().int().min(1950).max(2100),
  condition: z.enum(['new', 'used']),
  // specs
  mileageKm: z.number().int().min(0).max(2_000_000),
  bodyType: z.enum(BODY_TYPES).optional(),
  doors: z.number().int().min(2).max(6),
  seats: z.number().int().min(1).max(60),
  exteriorColour: colourSchema,
  interiorColour: colourSchema,
  steering: z.enum(['left', 'right']).optional(),
  engineCc: z.number().int().min(0).max(10_000).nullable().optional(),
  batteryKwh: z.number().min(0).max(300).nullable().optional(),
  cylinders: z.number().int().min(0).max(16).nullable().optional(),
  fuel: z.enum(FUELS).optional(),
  transmission: z.enum(TRANSMISSIONS).optional(),
  drive: z.enum(DRIVES).optional(),
  hp: z.number().int().min(1).max(2000).nullable().optional(),
  // price
  price: moneyInputSchema,
  negotiable: z.boolean().optional(),
  financeAvailable: z.boolean().optional(),
  tradeInAccepted: z.boolean().optional(),
  vatInfo: blankable(z.enum(['included', 'excluded', 'not_applicable'])),
  // history (VIN and plate are private)
  originCountry: countryCodeSchema,
  importStatus: z.enum(['locally_used', 'imported_used', 'new_import']),
  customsCleared: z.boolean(),
  accidentHistory: z.enum(['none_reported', 'minor_repaired', 'major_repaired', 'unknown']),
  serviceHistory: z.enum(['full_dealer', 'full_independent', 'partial', 'none']),
  previousOwners: z.number().int().min(0).max(30),
  inspection: inspectionSchema.nullable().optional(),
  knownIssues: localizedTextSchema.optional(),
  vinPrivate: blankable(vinSchema),
  plateNumberPrivate: blankable(plateSchema),
  description: localizedTextSchema,
  // photos
  media: z.array(mediaSchema).max(LISTING_PHOTO_LIMITS.car.max).optional(),
  videoUrl: blankable(z.url({ protocol: /^https$/ }).max(500)),
  // location
  locationId: idSchema,
  viewingLocation: z.string().trim().min(2).max(160),
})
export type CarFieldsInput = z.input<typeof carFieldsSchema>

export const carPatchSchema = carFieldsSchema.partial()
export type CarPatchInput = z.input<typeof carPatchSchema>

export const fitmentInputSchema = z
  .object({
    variantId: idSchema,
    yearFrom: z.number().int().min(1950).max(2100),
    yearTo: z.number().int().min(1950).max(2100),
    notes: z.string().trim().max(200).optional(),
    /** seller_provided by default; verified_supplier needs a verified business */
    source: z.enum(FITMENT_SOURCES).optional(),
  })
  .refine((f) => f.yearFrom <= f.yearTo, {
    message: 'The first year must not be after the last year.',
    path: ['yearTo'],
  })

/**
 * Every field the part sell wizard collects. createPart validates this whole object;
 * updatePart takes partFieldsSchema.partial().
 */
export const partFieldsSchema = z.object({
  /** list under this business (an active membership); omitted: the seller's main business, if any */
  businessId: idSchema.optional(),
  // identity
  catalogPartId: blankable(idSchema),
  categoryId: idSchema,
  subcategoryId: blankable(idSchema),
  name: z.object({
    en: z.string().trim().min(2).max(120),
    rw: z.string().trim().max(120).optional(),
  }),
  brand: z.string().trim().min(1).max(60),
  oemNumber: z.string().trim().min(1).max(40),
  altNumbers: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  barcode: blankable(
    z
      .string()
      .trim()
      .regex(/^\d{8,14}$/, 'A barcode has 8 to 14 digits.'),
  ),
  description: localizedTextSchema.optional(),
  // fitment
  universalFit: z.boolean().optional(),
  fitments: z.array(fitmentInputSchema).max(60).optional(),
  // condition and authenticity
  condition: z.enum(['new', 'used', 'refurbished', 'reconditioned']),
  origin: z.enum(['oem', 'aftermarket']),
  authenticity: z.enum(['genuine', 'aftermarket', 'unverified']),
  countryOfManufacture: countryCodeSchema,
  warrantyMonths: z.number().int().min(0).max(60).optional(),
  returnPolicy: z
    .enum(['none', 'exchange_7_days', 'return_7_days_unused', 'return_14_days_unused'])
    .optional(),
  wearNotes: localizedTextSchema.nullable().optional(),
  // price and stock
  price: moneyInputSchema,
  wholesalePrice: moneyInputSchema.nullable().optional(),
  minOrderQty: z.number().int().min(1).max(100_000).optional(),
  quantity: z.number().int().min(0).max(1_000_000),
  sku: blankable(z.string().trim().min(1).max(40)),
  discountPct: z.number().int().min(1).max(90).nullable().optional(),
  bulkAvailable: z.boolean().optional(),
  // photos
  media: z.array(mediaSchema).max(LISTING_PHOTO_LIMITS.part.max).optional(),
  // pickup and delivery
  pickupLocationId: idSchema,
  delivery: z
    .object({
      available: z.boolean(),
      fee: moneyInputSchema.nullable().optional(),
      etaHours: z.number().int().min(1).max(720).nullable().optional(),
    })
    .optional(),
})
export type PartFieldsInput = z.input<typeof partFieldsSchema>

export const partPatchSchema = partFieldsSchema.partial()
export type PartPatchInput = z.input<typeof partPatchSchema>

export const draftSaveSchema = z.object({
  id: idSchema.optional(),
  listingType: listingTypeSchema,
  /** set in edit mode: the listing this draft edits */
  listingId: idSchema.optional(),
  step: z.number().int().min(0).max(30),
  values: z.record(z.string(), z.unknown()),
})

export const listingStatusSchema = z.enum([
  'draft',
  'submitted',
  'changes_requested',
  'published',
  'rejected',
  'paused',
  'sold',
  'out_of_stock',
  'expired',
  'archived',
])

/** Statuses a seller sets from the inventory (resume = 'published'). */
export const SELLER_STATUS_TARGETS = [
  'paused',
  'published',
  'sold',
  'archived',
  'out_of_stock',
] as const
export const sellerStatusTargetSchema = z.enum(SELLER_STATUS_TARGETS)

export const myListingsSchema = z.object({
  listingType: listingTypeSchema,
  status: z.union([listingStatusSchema, z.array(listingStatusSchema).max(10)]).optional(),
  businessId: idSchema.optional(),
})

export const stockUpdateSchema = z
  .object({
    quantity: z.number().int().min(0).max(1_000_000).optional(),
    inStock: z.boolean().optional(),
  })
  .refine((v) => v.quantity !== undefined || v.inStock !== undefined, {
    message: 'Give a quantity or the stock switch.',
  })

// ---- seller dashboard and business ----------------------------------------------------------

export const enquiryStatusSchema = z.enum(['new', 'contacted', 'closed'])

export const sellerEnquiriesSchema = z.object({
  businessId: idSchema.optional(),
  status: enquiryStatusSchema.optional(),
  channel: enquiryChannelSchema.optional(),
  limit: z.number().int().min(1).max(500).optional(),
})

export const promotionRequestSchema = z.object({
  days: z.number().int().min(1).max(60),
})

const clockSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$|^24:00$/, 'Use HH:MM.')

export const openingHoursSchema = z.object({
  day: z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']),
  open: clockSchema,
  close: clockSchema,
})

export const businessPatchSchema = z.object({
  description: localizedTextSchema.optional(),
  address: z.string().trim().min(3).max(160).optional(),
  locationId: idSchema.optional(),
  hours: z
    .array(openingHoursSchema)
    .max(7)
    .refine((rows) => new Set(rows.map((r) => r.day)).size === rows.length, {
      message: 'Each day can appear once.',
    })
    .optional(),
  publicChannels: contactChannelsSchema.optional(),
  /** Rwanda Revenue Authority TIN, 9 digits ('' or null clears it) */
  tin: blankable(
    z
      .string()
      .trim()
      .regex(/^\d{9}$/, 'A TIN has 9 digits.'),
  ),
})

export const memberRoleSchema = z.enum(['manager', 'staff'])

export const inviteMemberSchema = z.object({
  phone: rwandaPhoneSchema,
  role: memberRoleSchema,
})

export const verificationSubmitSchema = z.object({
  subjectType: z.enum(['business', 'user']),
  subjectId: idSchema,
  documents: z
    .array(
      z.object({
        label: z.string().trim().min(2).max(80),
        fileName: z.string().trim().min(1).max(160),
      }),
    )
    .min(1, 'Add at least one document.')
    .max(10),
})
