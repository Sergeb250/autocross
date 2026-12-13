// Demo OEM and part numbers in the manufacturer's format. Replace with licensed catalogue data before launch.
/**
 * Types and fitment helpers shared by the spare-part spec tables (part-specs-shops.ts and
 * part-specs-more.ts). parts.ts turns each row into a PartListing (prices in RWF, ids, statuses,
 * history, stock dates, media). Fitments reference real variant ids; years stay inside the model's
 * production years. Rows that give `cat` copy brand, number and name from the reference
 * catalogue in part-catalog.ts; the others carry their own.
 *
 * Seller keys map to the demo businesses (see PART_SELLERS in parts.ts).
 * Kinyarwanda text is generated from templates in parts.ts and needs a native review.
 */
import type {
  Authenticity,
  Fitment,
  FitmentSource,
  ID,
  PartCondition,
  PartOrigin,
  ReturnPolicy,
} from '@/types'
import type { UsrKey } from './ids'
import type { TopCategorySlug } from './part-categories'
import { variantId } from './vehicles'

export type PartSellerKey =
  | 'gikondo'
  | 'nyamirambo'
  | 'niboye'
  | 'butare'
  | 'remera'
  | 'muhima'
  | 'gatenga'
  | 'kacyiru'
  | 'musanze'
  | 'eric'

export interface PartSpec {
  seller: PartSellerKey
  /** listing user when it is not the business owner (staff) */
  by?: UsrKey
  /** key in the reference catalogue; when set, brand, number and name come from there */
  cat?: string
  top?: TopCategorySlug
  sub?: string
  en?: string
  brand?: string
  oem?: string
  alt?: string[]
  cond?: PartCondition
  origin?: PartOrigin
  auth?: Authenticity
  country?: string
  warranty: number
  ret: ReturnPolicy
  /** retail price in RWF */
  price: number
  qty: number
  fit: Fitment[] | 'universal'
  desc: string
  /** generate a Kinyarwanda description from the template */
  rw?: boolean
  wear?: string
  disc?: number
  /** days since the stock figure was last updated (more than 7 = stale); fresh when omitted */
  stale?: number
  status?: 'submitted' | 'changes_requested' | 'archived'
  /** wholesale price in RWF and minimum order quantity (wholesalers) */
  wholesale?: number
  moq?: number
  bulk?: boolean
  /** days since publication, when the default spread is not wanted */
  daysAgo?: number
}

export const MC: FitmentSource = 'manufacturer_catalogue'
export const VS: FitmentSource = 'verified_supplier'
export const SP: FitmentSource = 'seller_provided'

export const M = {
  rav4a: 'toyota-rav4-xa40',
  rav4b: 'toyota-rav4-xa50',
  prado: 'toyota-land-cruiser-prado-j150',
  hilux: 'toyota-hilux-an120',
  fortuner: 'toyota-fortuner-an160',
  rush: 'toyota-rush-f800',
  e170: 'toyota-corolla-e170',
  e210: 'toyota-corolla-e210',
  vitz: 'toyota-vitz-xp130',
  harrier: 'toyota-harrier-xu60',
  hiace: 'toyota-hiace-h200',
  polo: 'volkswagen-polo-aw',
} as const

/** Fitment rows for several variant keys of one model. */
export function f(
  model: ID,
  keys: string[],
  yearFrom: number,
  yearTo: number,
  source: FitmentSource,
  notes?: string,
): Fitment[] {
  return keys.map((key) => {
    const row: Fitment = { variantId: variantId(model, key), yearFrom, yearTo, source }
    if (notes) row.notes = notes
    return row
  })
}

export const HILUX_ALL = ['24-sr', '24-raider', '28-raider', '28-legend']
export const HILUX_28 = ['28-raider', '28-legend']
export const FORT_ALL = ['24-raised', '28-4x4']
export const E_BOTH = ['16-xli', '18-altis']
export const VITZ_13 = ['13-f', '13-jewela']
export const PRADO_28 = ['28-tx-l', '28-vx']
