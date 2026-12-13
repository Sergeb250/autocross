// Demo OEM and part numbers in the manufacturer's format. Replace with licensed catalogue data before launch.
/**
 * The 64 spare-part listings as spec tables: part-specs-shops.ts (Gikondo, Nyamirambo, Niboye) and
 * part-specs-more.ts (the other shops, wholesalers, dealers and the individual seller).
 */
import { MORE_SPECS } from './part-specs-more'
import { SHOP_SPECS } from './part-specs-shops'
import type { PartSpec } from './part-specs-shared'

export type { PartSellerKey, PartSpec } from './part-specs-shared'

export const PART_SPECS: PartSpec[] = [...SHOP_SPECS, ...MORE_SPECS]
