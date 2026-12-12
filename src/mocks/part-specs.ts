// Demo OEM and part numbers in the manufacturer's format. Replace with licensed catalogue data before launch.
/**
 * The 64 spare-part listings as a spec table. parts.ts turns each row into a PartListing (prices
 * in RWF, ids, statuses, history, stock dates, media). Fitments reference real variant ids; years
 * stay inside the model's production years. Rows that give `cat` copy brand, number and name from
 * the reference catalogue in part-catalog.ts; the others carry their own.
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

const MC: FitmentSource = 'manufacturer_catalogue'
const VS: FitmentSource = 'verified_supplier'
const SP: FitmentSource = 'seller_provided'

const M = {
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
function f(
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

const HILUX_ALL = ['24-sr', '24-raider', '28-raider', '28-legend']
const HILUX_28 = ['28-raider', '28-legend']
const FORT_ALL = ['24-raised', '28-4x4']
const E_BOTH = ['16-xli', '18-altis']
const VITZ_13 = ['13-f', '13-jewela']
const PRADO_28 = ['28-tx-l', '28-vx']

export const PART_SPECS: PartSpec[] = [
  // ------------------------------------------------------------------ Gikondo Brake & Clutch Centre
  {
    seller: 'gikondo',
    cat: 'toyota-pads-42180',
    alt: ['04465-42181'],
    warranty: 6,
    ret: 'return_14_days_unused',
    price: 58_000,
    qty: 14,
    fit: [
      ...f(M.rav4b, ['25-xle', '25-adventure'], 2019, 2025, MC, 'Front axle only'),
      ...f(M.rav4a, ['25-limited'], 2013, 2018, VS, 'Front axle only'),
    ],
    desc: 'Genuine Toyota front pads for the 2.5 RAV4, supplied with the wear sensor and shims. We check the number against your vehicle before sale.',
    rw: true,
  },
  {
    seller: 'gikondo',
    cat: 'toyota-pads-0k290',
    warranty: 6,
    ret: 'return_14_days_unused',
    price: 62_000,
    qty: 9,
    fit: [
      ...f(M.hilux, HILUX_ALL, 2016, 2025, MC, 'Front axle only'),
      ...f(M.fortuner, FORT_ALL, 2016, 2025, MC, 'Front axle only'),
    ],
    desc: 'Genuine front pad set for Hilux and Fortuner. One set covers both front wheels.',
  },
  {
    seller: 'gikondo',
    cat: 'brembo-pads-p83110',
    alt: ['04465-60320'],
    warranty: 12,
    ret: 'return_14_days_unused',
    price: 64_000,
    qty: 6,
    fit: f(M.prado, PRADO_28, 2015, 2023, VS, 'Front axle only'),
    desc: 'Brembo front pads for the 2.8 diesel Prado J150, low dust and quiet. Fitting is free if you book a slot at the shop.',
  },
  {
    seller: 'gikondo',
    cat: 'bosch-pads-494105',
    warranty: 6,
    ret: 'return_14_days_unused',
    price: 28_000,
    qty: 18,
    fit: [
      ...f(M.vitz, VITZ_13, 2011, 2019, SP, 'Front axle only'),
      ...f(M.e170, E_BOTH, 2014, 2019, SP, 'Front axle only'),
      ...f(M.e210, E_BOTH, 2018, 2019, SP, 'Front axle only'),
    ],
    desc: 'Bosch front pads for Vitz 1.3 and Corolla 1.6 and 1.8. A popular fit for city cars in Kigali.',
    rw: true,
  },
  {
    seller: 'gikondo',
    cat: 'brembo-disc-a72711',
    warranty: 12,
    ret: 'return_14_days_unused',
    price: 48_000,
    qty: 3,
    fit: [
      ...f(M.e210, E_BOTH, 2018, 2025, VS, 'Front axle, vented disc, price per disc'),
      ...f(M.e170, E_BOTH, 2018, 2019, VS, 'Front axle, vented disc, price per disc'),
    ],
    desc: 'Brembo vented front disc. Sold per disc; replace both sides together.',
  },
  {
    seller: 'gikondo',
    cat: 'toyota-caliper-0k060',
    cond: 'reconditioned',
    warranty: 3,
    ret: 'exchange_7_days',
    price: 165_000,
    qty: 2,
    fit: f(M.hilux, ['24-raider', '28-raider', '28-legend'], 2016, 2022, SP, 'Right front only'),
    desc: 'Genuine caliper reconditioned in our workshop with a new piston, seals and slide pins, then pressure tested.',
    wear: 'Reconditioned unit with new seals and piston; light cosmetic marks on the body.',
  },
  {
    seller: 'gikondo',
    by: 'kevin',
    cat: 'luk-clutch-623325409',
    warranty: 12,
    ret: 'exchange_7_days',
    price: 345_000,
    qty: 4,
    fit: [
      ...f(M.hilux, ['24-sr'], 2016, 2022, SP, 'Manual gearbox only'),
      ...f(M.fortuner, ['24-raised'], 2016, 2022, SP, 'Manual gearbox only'),
    ],
    desc: 'LuK clutch kit with disc, cover and release bearing for the 2.4 manual Hilux and Fortuner. Fitting available on request.',
  },
  {
    seller: 'gikondo',
    cat: 'valeo-clutch-826317',
    warranty: 6,
    ret: 'exchange_7_days',
    price: 210_000,
    qty: 3,
    stale: 21,
    fit: f(M.e170, ['16-xli'], 2013, 2018, VS, 'Manual gearbox only'),
    desc: 'Valeo three-piece clutch kit for the 1.6 manual Corolla. Confirm availability before you travel, the shelf count is not recent.',
  },
  {
    seller: 'gikondo',
    cat: 'toyota-clutch-master-0k040',
    warranty: 6,
    ret: 'exchange_7_days',
    price: 78_000,
    qty: 5,
    stale: 15,
    fit: f(M.hilux, ['24-sr'], 2016, 2022, MC, 'Manual gearbox only'),
    desc: 'Genuine clutch master cylinder for the 2.4 manual Hilux. Bleed the system after fitting.',
  },
  {
    seller: 'gikondo',
    cat: 'toyota-cv-0k010',
    warranty: 6,
    ret: 'exchange_7_days',
    price: 135_000,
    qty: 6,
    fit: f(M.prado, ['27-tx', ...PRADO_28], 2015, 2023, SP, 'Front outer joint, left or right'),
    desc: 'Genuine outer CV joint with boot and clips for the Prado J150. Replaces a clicking joint on tight turns.',
  },
  {
    seller: 'gikondo',
    by: 'kevin',
    top: 'brakes',
    sub: 'brake-shoes-drums',
    en: 'Rear brake shoe set',
    brand: 'Toyota Genuine',
    oem: '04495-52050',
    warranty: 6,
    ret: 'return_14_days_unused',
    price: 32_000,
    qty: 12,
    fit: f(M.vitz, ['10-f', ...VITZ_13], 2011, 2019, MC, 'Rear drum brakes'),
    desc: 'Genuine rear shoes for Vitz models with drum brakes. Sold as a set for one axle.',
  },
  {
    seller: 'gikondo',
    by: 'kevin',
    top: 'brakes',
    sub: 'brake-pads',
    en: 'Front brake pad set',
    brand: 'Toyota Genuine',
    oem: '04465-26410',
    warranty: 6,
    ret: 'return_14_days_unused',
    price: 52_000,
    qty: 7,
    fit: f(M.hiace, ['25-d4d', '27-vvti'], 2010, 2025, MC, 'Front axle only'),
    desc: 'Genuine front pads for the Hiace H200, suited to taxi and minibus duty cycles.',
  },
  {
    seller: 'gikondo',
    top: 'brakes',
    sub: 'brake-discs',
    en: 'Front brake disc',
    brand: 'Toyota Genuine',
    oem: '43512-60160',
    warranty: 12,
    ret: 'return_14_days_unused',
    price: 118_000,
    qty: 4,
    stale: 12,
    fit: f(M.prado, ['27-tx', ...PRADO_28], 2015, 2023, MC, 'Front axle, price per disc'),
    desc: 'Genuine vented front disc for the Prado J150. Sold per disc.',
  },
  // ------------------------------------------------------------------ Nyamirambo Auto Spares
  {
    seller: 'nyamirambo',
    cat: 'toyota-oil-yzze1',
    alt: ['90915-10003'],
    warranty: 0,
    ret: 'exchange_7_days',
    price: 9_500,
    qty: 60,
    fit: [
      ...f(M.hilux, HILUX_ALL, 2016, 2025, MC),
      ...f(M.fortuner, FORT_ALL, 2016, 2025, MC),
      ...f(M.prado, PRADO_28, 2015, 2023, MC),
    ],
    desc: 'Genuine Toyota spin-on oil filter for the 2.4 and 2.8 diesel engines. Always in stock.',
    rw: true,
  },
  {
    seller: 'nyamirambo',
    cat: 'sakura-oil-c1809',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 6_500,
    qty: 85,
    fit: [
      ...f(M.vitz, VITZ_13, 2011, 2019, SP, '1.3 engines only'),
      ...f(M.e170, E_BOTH, 2014, 2019, SP),
    ],
    desc: 'Sakura oil filter, a good-value choice for routine servicing of Vitz and Corolla.',
  },
  {
    seller: 'nyamirambo',
    cat: 'toyota-air-0h050',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 17_500,
    qty: 22,
    fit: f(M.rav4a, ['20-gx', '25-limited'], 2013, 2018, SP),
    desc: 'Genuine air filter element for the RAV4 XA40. Replace every 20,000 km on dusty roads.',
  },
  {
    seller: 'nyamirambo',
    cat: 'mann-cabin-cu2433',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 11_000,
    qty: 40,
    stale: 9,
    fit: [
      ...f(M.e210, E_BOTH, 2018, 2025, VS),
      ...f(M.e170, E_BOTH, 2014, 2019, VS),
      ...f(M.rush, ['15-s', '15-g'], 2018, 2025, SP),
    ],
    desc: 'MANN cabin filter that fits behind the glove box on Corolla and Rush. Confirm the count with the shop before travelling.',
  },
  {
    seller: 'nyamirambo',
    cat: 'toyota-mirror-0k430',
    warranty: 3,
    ret: 'exchange_7_days',
    price: 145_000,
    qty: 4,
    fit: f(M.hilux, HILUX_ALL, 2016, 2020, MC, 'Power-folding mirror, right-hand side'),
    desc: 'Genuine right side mirror with indicator and power folding for Hilux double cab.',
  },
  {
    seller: 'nyamirambo',
    cat: 'toyota-headlamp-0k860',
    cond: 'used',
    warranty: 0,
    ret: 'none',
    price: 175_000,
    qty: 1,
    fit: f(M.hilux, HILUX_28, 2018, 2020, SP, 'Halogen type'),
    desc: 'Used genuine headlamp taken from a Hilux that was written off. All mounting tabs and the adjuster are intact.',
    wear: 'Light scratches on the lens; no cracks, clean reflector, adjuster works.',
  },
  {
    seller: 'nyamirambo',
    cat: 'toyota-arm-0k060',
    warranty: 6,
    ret: 'exchange_7_days',
    price: 118_000,
    qty: 6,
    fit: [
      ...f(M.hilux, HILUX_ALL, 2016, 2025, MC, 'Front lower arm'),
      ...f(M.fortuner, FORT_ALL, 2016, 2025, MC, 'Front lower arm'),
    ],
    desc: 'Genuine front lower control arm with bush and ball joint fitted.',
  },
  {
    seller: 'nyamirambo',
    cat: 'toyota-bumper-42983',
    cond: 'used',
    warranty: 0,
    ret: 'none',
    price: 235_000,
    qty: 1,
    stale: 33,
    fit: f(M.rav4a, ['20-gx', '25-limited'], 2013, 2015, SP, 'Before the 2016 facelift'),
    desc: 'Used genuine front bumper cover for the early RAV4 XA40. Painted white pearl.',
    wear: 'Two small scuffs near the left corner, otherwise straight. Clips are complete.',
  },
  {
    seller: 'nyamirambo',
    cat: 'denso-radiator-drm50086',
    cond: 'reconditioned',
    warranty: 3,
    ret: 'exchange_7_days',
    price: 185_000,
    qty: 2,
    fit: [
      ...f(M.hilux, ['24-sr', '24-raider'], 2016, 2022, SP),
      ...f(M.fortuner, ['24-raised'], 2016, 2022, SP),
    ],
    desc: 'Denso radiator cleaned, re-cored and pressure tested in our workshop before sale.',
    wear: 'Re-cored and pressure tested; tank has minor discolouration that does not affect use.',
  },
  {
    seller: 'nyamirambo',
    cat: 'bosch-wiper-7297',
    warranty: 0,
    ret: 'return_7_days_unused',
    price: 22_000,
    qty: 30,
    fit: 'universal',
    desc: 'Bosch Aerotwin front wiper blades with the standard hook connector. Check the blade length for your car before buying.',
  },
  {
    seller: 'nyamirambo',
    cat: 'toyota-grille-0k020',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 98_000,
    qty: 0,
    fit: f(M.hilux, ['24-raider', ...HILUX_28], 2016, 2020, MC),
    desc: 'Genuine radiator grille for Hilux double cab. Out of stock, order from the shop for about a week.',
  },
  // ------------------------------------------------------------------ Niboye Filter & Oil Depot
  {
    seller: 'niboye',
    cat: 'mann-oil-w71275',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 9_000,
    qty: 70,
    fit: [
      ...f(M.e170, E_BOTH, 2014, 2019, SP),
      ...f(M.e210, E_BOTH, 2018, 2025, SP),
    ],
    desc: 'MANN-FILTER oil filter for Corolla. We keep engine oil in 4 and 5 litre cans for the same service.',
    rw: true,
  },
  {
    seller: 'niboye',
    cat: 'sakura-air-a1021',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 12_000,
    qty: 40,
    fit: [
      ...f(M.e170, E_BOTH, 2013, 2019, VS),
      ...f(M.vitz, VITZ_13, 2011, 2019, SP),
    ],
    desc: 'Sakura air filter for Corolla and Vitz. Pleated paper element in a rigid frame.',
  },
  {
    seller: 'niboye',
    cat: 'mann-air-c25114',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 18_500,
    qty: 25,
    fit: f(M.rav4b, ['20-x', '25-xle'], 2019, 2025, VS),
    desc: 'MANN-FILTER air filter for the RAV4 XA50 petrol.',
  },
  {
    seller: 'niboye',
    cat: 'toyota-oil-yzza1',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 11_000,
    qty: 48,
    fit: f(M.rav4a, ['25-limited'], 2013, 2018, MC, 'Cartridge element, new O-rings included'),
    desc: 'Genuine oil filter element for the 2.5 RAV4. Comes with the O-rings; the housing is reused.',
  },
  {
    seller: 'niboye',
    cat: 'toyota-fuel-0l041',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 38_000,
    qty: 15,
    stale: 11,
    fit: [
      ...f(M.hilux, HILUX_ALL, 2016, 2022, MC),
      ...f(M.fortuner, FORT_ALL, 2016, 2022, MC),
    ],
    desc: 'Genuine diesel fuel filter for Hilux and Fortuner. Replace every 20,000 km if your fuel is not from a major station.',
  },
  {
    seller: 'niboye',
    cat: 'ngk-bkr6e11',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 8_500,
    qty: 120,
    fit: f(M.e170, ['16-xli'], 2013, 2018, SP, 'Per plug, 4 needed'),
    desc: 'NGK standard spark plug, sold per plug. A set of four for the 1.6 Corolla.',
  },
  {
    seller: 'niboye',
    cat: 'denso-sk16r11',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 21_000,
    qty: 64,
    fit: [
      ...f(M.e170, ['18-altis'], 2014, 2019, VS, 'Per plug, 4 needed'),
      ...f(M.e210, ['18-altis'], 2018, 2025, VS, 'Per plug, 4 needed'),
    ],
    desc: 'Denso iridium spark plug for the 1.8 Corolla, sold per plug. Long service life.',
  },
  {
    seller: 'niboye',
    cat: 'bosch-wiper-7297',
    warranty: 0,
    ret: 'return_7_days_unused',
    price: 21_000,
    qty: 26,
    fit: 'universal',
    desc: 'Bosch Aerotwin wiper blades. Bring the old blade or tell us the car and we will match the length.',
  },
  // ------------------------------------------------------------------ Butare Tyre & Battery Centre (Huye)
  {
    seller: 'butare',
    cat: 'michelin-225-65-17',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 215_000,
    qty: 16,
    fit: [
      ...f(M.rav4b, ['20-x', '25-xle'], 2019, 2025, SP, 'Original equipment size'),
      ...f(M.harrier, ['20-elegance'], 2014, 2020, SP, 'Original equipment size'),
    ],
    desc: 'Michelin Primacy SUV tyre with the production date on the sidewall. Balancing and fitting at the shop.',
  },
  {
    seller: 'butare',
    cat: 'bridgestone-265-65-17',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 255_000,
    qty: 8,
    fit: [
      ...f(M.hilux, HILUX_28, 2018, 2025, SP, 'Original equipment size on 4x4'),
      ...f(M.fortuner, ['28-4x4'], 2016, 2025, SP, 'Original equipment size'),
      ...f(M.prado, ['27-tx'], 2010, 2023, SP, 'Original equipment size'),
    ],
    desc: 'Bridgestone Dueler H/T for highway and gravel roads. Good for the Huye to Kigali run.',
  },
  {
    seller: 'butare',
    cat: 'bridgestone-165-70-14',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 88_000,
    qty: 24,
    fit: f(M.vitz, ['10-f', ...VITZ_13], 2011, 2019, SP, 'Original equipment size'),
    desc: 'Bridgestone Ecopia tyre in the standard Vitz size. Low rolling resistance.',
    rw: true,
  },
  {
    seller: 'butare',
    cat: 'exide-eb620',
    warranty: 12,
    ret: 'exchange_7_days',
    price: 98_000,
    qty: 20,
    fit: 'universal',
    desc: 'Exide 62 Ah battery, tested before it leaves the shop. Check the terminal side and case size against your old battery.',
  },
  {
    seller: 'butare',
    cat: 'exide-eb740',
    warranty: 12,
    ret: 'exchange_7_days',
    price: 128_000,
    qty: 12,
    fit: 'universal',
    desc: 'Exide 74 Ah battery for larger petrol and small diesel engines. Old battery exchange gives a discount.',
  },
  {
    seller: 'butare',
    cat: 'yuasa-ns70',
    warranty: 12,
    ret: 'exchange_7_days',
    price: 135_000,
    qty: 9,
    fit: 'universal',
    desc: 'Yuasa NS70 sealed battery in the Japanese case size used by most imported pickups and SUVs.',
  },
  {
    seller: 'butare',
    cat: 'exide-ea770',
    warranty: 12,
    ret: 'exchange_7_days',
    price: 168_000,
    qty: 6,
    status: 'changes_requested',
    fit: 'universal',
    desc: 'Exide Premium 77 Ah battery with high cold-cranking current.',
  },
  // ------------------------------------------------------------------ Remera Lights & Auto Electrics
  {
    seller: 'remera',
    cat: 'hella-headlamp-1ej',
    warranty: 6,
    ret: 'exchange_7_days',
    price: 420_000,
    qty: 2,
    status: 'archived',
    fit: f(M.polo, ['10-tsi-comfortline', '10-tsi-highline'], 2018, 2021, VS, 'Halogen reflector type'),
    desc: 'Left headlamp for the Polo AW with the adjuster motor.',
  },
  {
    seller: 'remera',
    top: 'electrical-lighting',
    sub: 'headlamps',
    en: 'Headlamp, right',
    brand: 'TYC',
    oem: '20-9686-05-9',
    warranty: 3,
    ret: 'exchange_7_days',
    price: 285_000,
    qty: 3,
    fit: f(M.hilux, ['24-raider', ...HILUX_28], 2016, 2020, SP, 'Original bulbs are reused'),
    desc: 'New aftermarket headlamp housing for Hilux double cab. Ask us to show the fit on your car before you pay.',
  },
  {
    seller: 'remera',
    cat: 'tyc-tail-lamp',
    warranty: 3,
    ret: 'exchange_7_days',
    price: 98_000,
    qty: 6,
    fit: f(M.rav4a, ['20-gx', '25-limited'], 2013, 2015, SP, 'Before the 2016 facelift, left side'),
    desc: 'New aftermarket tail lamp for the early RAV4 XA40, complete with bulb holders.',
  },
  {
    seller: 'remera',
    cat: 'denso-alt-1042105470',
    cond: 'refurbished',
    warranty: 3,
    ret: 'exchange_7_days',
    price: 185_000,
    qty: 3,
    stale: 14,
    fit: [
      ...f(M.hilux, ['24-sr', '24-raider'], 2016, 2022, SP),
      ...f(M.fortuner, ['24-raised'], 2016, 2022, SP),
    ],
    desc: 'Denso alternator rebuilt with new brushes, regulator and bearings, then bench tested. Check stock before you collect.',
    wear: 'Rebuilt unit with new brushes, regulator and bearings; the case shows normal wear.',
  },
  {
    seller: 'remera',
    cat: 'denso-starter-4280000730',
    cond: 'refurbished',
    warranty: 3,
    ret: 'exchange_7_days',
    price: 148_000,
    qty: 4,
    fit: [
      ...f(M.e170, E_BOTH, 2013, 2019, SP),
      ...f(M.vitz, VITZ_13, 2011, 2019, SP),
    ],
    desc: 'Denso starter motor rebuilt with a new solenoid and brushes, bench tested.',
    wear: 'Rebuilt unit with a new solenoid and brushes; case is cleaned and repainted.',
  },
  {
    seller: 'remera',
    top: 'electrical-lighting',
    sub: 'tail-lamps',
    en: 'Tail lamp, right',
    brand: 'Toyota Genuine',
    oem: '81550-60B40',
    cond: 'used',
    warranty: 0,
    ret: 'none',
    price: 165_000,
    qty: 1,
    status: 'submitted',
    fit: f(M.prado, PRADO_28, 2015, 2017, SP, 'Before the 2018 facelift'),
    desc: 'Used genuine right tail lamp from a Prado J150, with its bulb holder.',
    wear: 'Lens is clear with a few fine scratches; no moisture inside.',
  },
  {
    seller: 'remera',
    top: 'batteries',
    sub: 'battery-terminals',
    en: 'Battery terminal clamp set',
    brand: 'Bosch',
    oem: '1 987 531 002',
    warranty: 0,
    ret: 'return_7_days_unused',
    price: 7_500,
    qty: 40,
    fit: 'universal',
    desc: 'Pair of lead terminal clamps with bolts. Fits standard post batteries.',
  },
  // ------------------------------------------------------------------ Muhima Auto Parts Wholesale
  {
    seller: 'muhima',
    cat: 'bosch-pads-494105',
    warranty: 6,
    ret: 'exchange_7_days',
    price: 28_500,
    wholesale: 22_500,
    moq: 10,
    qty: 120,
    fit: [
      ...f(M.vitz, VITZ_13, 2011, 2019, SP, 'Front axle only'),
      ...f(M.e170, E_BOTH, 2014, 2019, SP, 'Front axle only'),
      ...f(M.e210, E_BOTH, 2018, 2019, SP, 'Front axle only'),
    ],
    desc: 'Bosch front pads by the carton of 10 sets. Garages and shops in Kigali and the provinces buy from here.',
    rw: true,
  },
  {
    seller: 'muhima',
    cat: 'kyb-334383',
    warranty: 12,
    ret: 'exchange_7_days',
    price: 165_000,
    wholesale: 140_000,
    moq: 4,
    qty: 24,
    fit: f(M.rav4a, ['20-gx', '25-limited'], 2013, 2018, VS, 'Front axle, price per shock'),
    desc: 'KYB Excel-G gas shock for the RAV4 XA40 front axle. Retail price per piece; wholesale from 4 pieces.',
  },
  {
    seller: 'muhima',
    cat: 'kyb-341469',
    warranty: 12,
    ret: 'exchange_7_days',
    price: 128_000,
    wholesale: 108_000,
    moq: 4,
    qty: 0,
    stale: 18,
    fit: f(M.rav4a, ['20-gx', '25-limited'], 2013, 2018, VS, 'Rear axle, price per shock'),
    desc: 'KYB Excel-G gas shock for the RAV4 XA40 rear axle. Next shipment expected, ask for the date.',
  },
  {
    seller: 'muhima',
    cat: 'gates-6pk1750',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 26_000,
    wholesale: 20_000,
    moq: 10,
    qty: 60,
    fit: [
      ...f(M.e170, ['18-altis'], 2014, 2019, SP),
      ...f(M.vitz, ['13-f'], 2011, 2019, SP),
    ],
    desc: 'Gates multi-rib drive belt sold in boxes of 10 for the wholesale price.',
  },
  {
    seller: 'muhima',
    cat: 'sakura-oil-c1809',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 6_200,
    wholesale: 4_400,
    moq: 20,
    qty: 120,
    fit: [
      ...f(M.vitz, VITZ_13, 2011, 2019, SP, '1.3 engines only'),
      ...f(M.e170, E_BOTH, 2014, 2019, SP),
    ],
    desc: 'Sakura oil filters by the carton of 20. Fast-moving item, restocked every week.',
  },
  {
    seller: 'muhima',
    cat: 'mann-oil-w71275',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 9_500,
    wholesale: 7_200,
    moq: 12,
    qty: 96,
    fit: [
      ...f(M.e170, E_BOTH, 2014, 2019, SP),
      ...f(M.e210, E_BOTH, 2018, 2025, SP),
    ],
    desc: 'MANN-FILTER oil filters by the carton of 12. Quotes for larger orders on WhatsApp.',
  },
  {
    seller: 'muhima',
    cat: 'ctr-clt27',
    warranty: 6,
    ret: 'exchange_7_days',
    price: 22_000,
    wholesale: 16_000,
    moq: 10,
    qty: 80,
    fit: [
      ...f(M.hilux, ['24-raider', ...HILUX_28], 2016, 2022, SP, 'Front stabiliser link'),
      ...f(M.fortuner, FORT_ALL, 2016, 2022, SP, 'Front stabiliser link'),
    ],
    desc: 'CTR stabiliser links, a common wear item on Hilux and Fortuner. Sold in boxes of 10 at the wholesale price.',
  },
  {
    seller: 'muhima',
    cat: 'aisin-pump-wpt190',
    warranty: 6,
    ret: 'exchange_7_days',
    price: 62_000,
    wholesale: 51_000,
    moq: 6,
    qty: 30,
    fit: [
      ...f(M.e170, E_BOTH, 2013, 2019, SP),
      ...f(M.vitz, ['13-f'], 2011, 2019, SP),
    ],
    desc: 'Aisin water pump with gasket. Wholesale price from 6 pieces.',
  },
  // ------------------------------------------------------------------ Gatenga Tyre & Battery Wholesale
  {
    seller: 'gatenga',
    cat: 'bridgestone-165-70-14',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 92_000,
    wholesale: 80_000,
    moq: 4,
    qty: 60,
    fit: f(M.vitz, ['10-f', ...VITZ_13], 2011, 2019, SP, 'Original equipment size'),
    desc: 'Bridgestone Ecopia 165/70 R14, wholesale from 4 tyres. Delivered to garages in Kigali.',
  },
  {
    seller: 'gatenga',
    cat: 'michelin-225-65-17',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 225_000,
    wholesale: 198_000,
    moq: 4,
    qty: 0,
    fit: [
      ...f(M.rav4b, ['20-x', '25-xle'], 2019, 2025, SP, 'Original equipment size'),
      ...f(M.harrier, ['20-elegance'], 2014, 2020, SP, 'Original equipment size'),
    ],
    desc: 'Michelin Primacy SUV 225/65 R17. Out of stock until the next monthly shipment.',
  },
  {
    seller: 'gatenga',
    cat: 'exide-eb620',
    warranty: 12,
    ret: 'exchange_7_days',
    price: 102_000,
    wholesale: 86_000,
    moq: 5,
    qty: 48,
    fit: 'universal',
    desc: 'Exide 62 Ah batteries sold by the carton of 5 for garages and fleet owners.',
  },
  {
    seller: 'gatenga',
    cat: 'exide-eb740',
    warranty: 12,
    ret: 'exchange_7_days',
    price: 135_000,
    wholesale: 114_000,
    moq: 5,
    qty: 36,
    fit: 'universal',
    desc: 'Exide 74 Ah batteries by the carton of 5. Old battery exchange lowers the price further.',
  },
  {
    seller: 'gatenga',
    top: 'batteries',
    sub: 'battery-chargers',
    en: 'Battery charger 12 V, 7 A',
    brand: 'Bosch',
    oem: '0 189 999 07M',
    warranty: 12,
    ret: 'exchange_7_days',
    price: 118_000,
    wholesale: 96_000,
    moq: 3,
    qty: 10,
    fit: 'universal',
    desc: 'Automatic 12 V charger for car batteries up to 120 Ah, with reverse polarity protection.',
  },
  // ------------------------------------------------------------------ dealers
  {
    seller: 'kacyiru',
    cat: 'toyota-oil-yzze1',
    warranty: 0,
    ret: 'exchange_7_days',
    price: 11_500,
    qty: 30,
    fit: [
      ...f(M.prado, PRADO_28, 2015, 2023, MC),
      ...f(M.hilux, HILUX_ALL, 2016, 2025, MC),
    ],
    desc: 'Genuine oil filter from the same stock we use to service our own Prado and Hilux vehicles.',
  },
  {
    seller: 'kacyiru',
    top: 'electrical-lighting',
    sub: 'headlamps',
    en: 'Headlamp, left',
    brand: 'Toyota Genuine',
    oem: '81170-60C70',
    cond: 'used',
    warranty: 0,
    ret: 'none',
    price: 320_000,
    qty: 1,
    fit: f(M.prado, PRADO_28, 2015, 2017, SP, 'Before the 2018 facelift'),
    desc: 'Used genuine left headlamp taken off a Prado J150 during a trade-in upgrade. Tested before removal.',
    wear: 'Lens is clear with light polishing marks; housing and mounting tabs are intact.',
  },
  {
    seller: 'musanze',
    cat: 'toyota-mount-12361',
    warranty: 6,
    ret: 'exchange_7_days',
    price: 68_000,
    qty: 3,
    fit: f(M.hilux, HILUX_ALL, 2016, 2025, MC, 'Front engine mount'),
    desc: 'Genuine front engine mount for Hilux, in stock at our yard in Muhoza. Collect in Musanze or ask us to send it by bus.',
  },
  // ------------------------------------------------------------------ individual seller
  {
    seller: 'eric',
    top: 'body-mirrors',
    sub: 'side-mirrors',
    en: 'Side mirror, left',
    brand: 'Toyota Genuine',
    oem: '87940-0R050',
    cond: 'used',
    warranty: 0,
    ret: 'none',
    price: 95_000,
    qty: 1,
    fit: f(M.rav4a, ['20-gx', '25-limited'], 2013, 2015, SP, 'Power folding, with indicator'),
    desc: 'I replaced this mirror on my own RAV4 after a parking knock to the housing. The glass and motor work.',
    wear: 'Cracked lower cover, mirror glass and folding motor work. Wiring plug is complete.',
  },
  {
    seller: 'eric',
    top: 'tyres-wheels',
    sub: 'alloy-wheels',
    en: 'Alloy wheel set 16 inch (4)',
    brand: 'Toyota Genuine',
    oem: '42611-02B30',
    cond: 'used',
    warranty: 0,
    ret: 'none',
    price: 480_000,
    qty: 1,
    status: 'submitted',
    fit: f(M.e170, ['18-altis'], 2014, 2019, SP, '16 inch factory wheels, 5 x 114.3 mm'),
    desc: 'Four factory alloy wheels from my Corolla 1.8 that I replaced with steel wheels. No tyres included.',
    wear: 'Light kerb marks on two rims, no bends, no cracks. Balanced and straight.',
  },
]

export const PART_SPEC_COUNT = PART_SPECS.length
