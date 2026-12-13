/**
 * The 58 car listings as a plan table (who sells what, which year, which status) plus the price
 * model per generation. cars.ts expands each row into a full CarListing with the seeded PRNG.
 *
 * Status counts: 48 published (6 featured), 4 submitted, 2 changes_requested, 2 paused, 1 sold,
 * 1 draft. About 55% Toyota, about 70% dealer stock, about 70% in Kigali. Refs run AX-1001 up in
 * table order.
 */
import type { Fuel, ID, ListingStatus } from '@/types'

export type CarSellerKey =
  | 'kac' // Kacyiru Auto Studio (dealer demo, owner Jean Claude Habimana)
  | 'kim' // Kimironko Car Centre (Jean Claude is manager)
  | 'kih' // Kimihurura Prestige Motors
  | 'mus' // Musanze Highland Motors
  | 'rub' // Rubavu Lakeside Autos
  | 'eric' // individual seller demo
  | 'esp'
  | 'fab'
  | 'pac'
  | 'yvo'

export interface CarPlan {
  seller: CarSellerKey
  /** staff member who created the listing, when it is not the owner */
  by?: 'alexis' | 'clarisse'
  model: ID
  /** variant key inside the model */
  v: string
  year: number
  status?: ListingStatus
  featured?: boolean
  /** explicit asking price in RWF (otherwise from the price model) */
  price?: number
  /** price in US dollars (premium dealer stock) */
  usd?: boolean
  /** [district, sector] when the car is not at the seller's own address */
  where?: [string, string]
  /** brand-new car: condition new, under 50 km */
  fresh?: boolean
  /** days since publication (default: a seeded spread) */
  daysAgo?: number
  /** customs clearance still in progress */
  customsPending?: boolean
  /** scenario tag used by the activity and the docs */
  tag?:
    'expiring' | 'declining' | 'plate_mismatch' | 'odometer_photo' | 'demo_published' | 'demo_draft'
}

/** Asking-price model: price = base x variant multiplier x (1 + g) ^ (year - refYear), in RWF millions. */
export interface PriceModel {
  refYear: number
  baseM: number
  /** yearly price change: newer cars cost more */
  g: number
  /** hard bands for the BRIEF anchors */
  anchors?: { year: number; fuel?: Fuel; minM: number; maxM: number }[]
}

export const PRICE_MODELS: Readonly<Record<ID, PriceModel>> = {
  'toyota-rav4-xa40': { refYear: 2015, baseM: 21, g: 0.07 },
  'toyota-rav4-xa50': {
    refYear: 2019,
    baseM: 28.5,
    g: 0.07,
    anchors: [{ year: 2019, minM: 24, maxM: 33 }],
  },
  'toyota-land-cruiser-prado-j150': {
    refYear: 2019,
    baseM: 68,
    g: 0.06,
    anchors: [{ year: 2019, fuel: 'diesel', minM: 62, maxM: 78 }],
  },
  'toyota-land-cruiser-300-j300': { refYear: 2022, baseM: 215, g: 0.05 },
  'toyota-hilux-an120': {
    refYear: 2020,
    baseM: 44,
    g: 0.065,
    anchors: [{ year: 2020, minM: 38, maxM: 52 }],
  },
  'toyota-fortuner-an160': { refYear: 2018, baseM: 50, g: 0.06 },
  'toyota-rush-f800': { refYear: 2019, baseM: 23, g: 0.06 },
  'toyota-corolla-e170': {
    refYear: 2018,
    baseM: 16.8,
    g: 0.065,
    anchors: [{ year: 2018, minM: 14, maxM: 19 }],
  },
  'toyota-corolla-e210': {
    refYear: 2018,
    baseM: 16.8,
    g: 0.065,
    anchors: [{ year: 2018, minM: 14, maxM: 19 }],
  },
  'toyota-vitz-xp130': {
    refYear: 2014,
    baseM: 10.8,
    g: 0.06,
    anchors: [{ year: 2014, minM: 9, maxM: 12 }],
  },
  'toyota-harrier-xu60': { refYear: 2016, baseM: 22, g: 0.065 },
  'toyota-harrier-xu80': { refYear: 2021, baseM: 55, g: 0.06 },
  'toyota-prius-xw50': { refYear: 2017, baseM: 17.5, g: 0.06 },
  'lexus-rx-al20': { refYear: 2018, baseM: 62, g: 0.06 },
  'suzuki-swift-a2l': { refYear: 2019, baseM: 12.5, g: 0.055 },
  'hyundai-tucson-tl': { refYear: 2017, baseM: 25, g: 0.06 },
  'hyundai-tucson-nx4': { refYear: 2021, baseM: 42, g: 0.06 },
  'hyundai-santa-fe-tm': { refYear: 2019, baseM: 40, g: 0.06 },
  'kia-sportage-ql': { refYear: 2017, baseM: 24, g: 0.06 },
  'kia-sportage-nq5': { refYear: 2022, baseM: 46, g: 0.06 },
  'volkswagen-polo-aw': { refYear: 2019, baseM: 19, g: 0.055 },
  'volkswagen-t-roc-a1': { refYear: 2021, baseM: 38, g: 0.06 },
  'volkswagen-amarok-2h': { refYear: 2018, baseM: 42, g: 0.06 },
  'mercedes-benz-c-class-w205': { refYear: 2018, baseM: 36, g: 0.06 },
  'mercedes-benz-gle-w167': { refYear: 2020, baseM: 123, g: 0.06 },
  'land-rover-range-rover-sport-l494': {
    refYear: 2019,
    baseM: 108,
    g: 0.06,
    anchors: [{ year: 2019, minM: 95, maxM: 125 }],
  },
  'nissan-x-trail-t32': { refYear: 2016, baseM: 25, g: 0.06 },
  'nissan-patrol-y62': { refYear: 2018, baseM: 118, g: 0.05 },
  'mitsubishi-pajero-v80': { refYear: 2015, baseM: 34, g: 0.05 },
  'subaru-forester-sj': { refYear: 2015, baseM: 21, g: 0.06 },
  'subaru-forester-sk': { refYear: 2019, baseM: 36, g: 0.06 },
  'isuzu-d-max-rg': { refYear: 2021, baseM: 40, g: 0.06 },
  'byd-atto-3': { refYear: 2025, baseM: 36, g: 0.05 },
}

const PRADO = 'toyota-land-cruiser-prado-j150'
const LC300 = 'toyota-land-cruiser-300-j300'
const HILUX = 'toyota-hilux-an120'
const FORT = 'toyota-fortuner-an160'
const RUSH = 'toyota-rush-f800'
const RAV4A = 'toyota-rav4-xa40'
const RAV4B = 'toyota-rav4-xa50'
const E170 = 'toyota-corolla-e170'
const E210 = 'toyota-corolla-e210'
const VITZ = 'toyota-vitz-xp130'
const HARRIER60 = 'toyota-harrier-xu60'
const HARRIER80 = 'toyota-harrier-xu80'
const PRIUS = 'toyota-prius-xw50'
const RRS = 'land-rover-range-rover-sport-l494'
const GLE = 'mercedes-benz-gle-w167'
const XTRAIL = 'nissan-x-trail-t32'
const SWIFT = 'suzuki-swift-a2l'
const POLO = 'volkswagen-polo-aw'
const PAJERO = 'mitsubishi-pajero-v80'
const FORESTER_SJ = 'subaru-forester-sj'

/** Row n has the ref AX-(1000 + n). */
export const CAR_PLAN: readonly CarPlan[] = [
  // ---- Kacyiru Auto Studio (11): the dealer demo business
  {
    seller: 'kac',
    model: PRADO,
    v: '28-tx-l',
    year: 2019,
    featured: true,
    price: 68_500_000,
    daysAgo: 18,
    tag: 'demo_published',
  },
  {
    seller: 'kac',
    model: LC300,
    v: '33-vx',
    year: 2025,
    featured: true,
    usd: true,
    fresh: true,
    daysAgo: 9,
  },
  { seller: 'kac', by: 'alexis', model: HILUX, v: '28-legend', year: 2020, daysAgo: 2.6 },
  { seller: 'kac', model: RAV4B, v: '25-xle', year: 2020, daysAgo: 11 },
  { seller: 'kac', model: FORT, v: '28-4x4', year: 2018, daysAgo: 54.3, tag: 'expiring' },
  {
    seller: 'kac',
    model: E210,
    v: '16-xli',
    year: 2019,
    status: 'changes_requested',
    tag: 'odometer_photo',
  },
  { seller: 'kac', model: RAV4A, v: '25-limited', year: 2016, status: 'paused', daysAgo: 38 },
  { seller: 'kac', model: PRADO, v: '28-vx', year: 2017, status: 'submitted' },
  {
    seller: 'kac',
    by: 'alexis',
    model: RUSH,
    v: '15-g',
    year: 2019,
    daysAgo: 49,
    tag: 'declining',
  },
  {
    seller: 'kac',
    model: HARRIER60,
    v: '20-premium-4wd',
    year: 2016,
    daysAgo: 56.1,
    tag: 'expiring',
  },
  { seller: 'kac', model: VITZ, v: '10-f', year: 2015, status: 'sold', daysAgo: 46 },
  // ---- Kimironko Car Centre (6): Jean Claude is a manager here
  { seller: 'kim', model: RAV4B, v: '25-adventure', year: 2019, featured: true, daysAgo: 21 },
  { seller: 'kim', by: 'clarisse', model: VITZ, v: '13-f', year: 2014, daysAgo: 0.7 },
  { seller: 'kim', by: 'clarisse', model: VITZ, v: '13-jewela', year: 2016, daysAgo: 7.5 },
  { seller: 'kim', model: E170, v: '18-altis', year: 2018, daysAgo: 14 },
  { seller: 'kim', model: PRIUS, v: '18-s', year: 2017, daysAgo: 30 },
  { seller: 'kim', model: RUSH, v: '15-s', year: 2018, customsPending: true, daysAgo: 1.9 },
  // ---- Kimihurura Prestige Motors (12)
  {
    seller: 'kih',
    model: RRS,
    v: '30-sdv6-hse',
    year: 2019,
    featured: true,
    usd: true,
    daysAgo: 23,
  },
  {
    seller: 'kih',
    model: GLE,
    v: '300d-4matic',
    year: 2020,
    featured: true,
    usd: true,
    daysAgo: 13,
  },
  { seller: 'kih', model: 'nissan-patrol-y62', v: '56-se', year: 2018, usd: true, daysAgo: 33 },
  {
    seller: 'kih',
    model: 'mercedes-benz-c-class-w205',
    v: 'c200',
    year: 2018,
    status: 'submitted',
  },
  { seller: 'kih', model: RRS, v: '50-v8-sc-autobiography', year: 2017, usd: true, daysAgo: 40 },
  { seller: 'kih', model: 'lexus-rx-al20', v: '350', year: 2018, daysAgo: 3.4 },
  { seller: 'kih', model: GLE, v: '450-4matic', year: 2022, usd: true, daysAgo: 5.3 },
  { seller: 'kih', model: 'byd-atto-3', v: 'extended-range', year: 2026, fresh: true, daysAgo: 16 },
  { seller: 'kih', model: PRADO, v: '28-vx', year: 2019, daysAgo: 20 },
  { seller: 'kih', model: 'volkswagen-t-roc-a1', v: '20-tsi-r-line', year: 2021, daysAgo: 8.2 },
  { seller: 'kih', model: 'hyundai-santa-fe-tm', v: '22-crdi', year: 2019, daysAgo: 36 },
  { seller: 'kih', model: PAJERO, v: '32-did-gls', year: 2015, daysAgo: 29 },
  // ---- Musanze Highland Motors (5)
  {
    seller: 'mus',
    model: HILUX,
    v: '28-legend',
    year: 2025,
    featured: true,
    fresh: true,
    daysAgo: 6,
  },
  { seller: 'mus', model: HILUX, v: '24-raider', year: 2018, daysAgo: 24 },
  { seller: 'mus', model: FORT, v: '24-raised', year: 2019, daysAgo: 17 },
  { seller: 'mus', model: 'isuzu-d-max-rg', v: '19-ddi-lse', year: 2021, daysAgo: 12 },
  { seller: 'mus', model: RAV4A, v: '20-gx', year: 2014, daysAgo: 41 },
  // ---- Rubavu Lakeside Autos (6), two of them at the Kamembe yard in Rusizi
  { seller: 'rub', model: PRADO, v: '27-tx', year: 2016, daysAgo: 32 },
  { seller: 'rub', model: HILUX, v: '24-sr', year: 2017, daysAgo: 55.8, tag: 'expiring' },
  { seller: 'rub', model: RUSH, v: '15-s', year: 2019, where: ['Rusizi', 'Kamembe'], daysAgo: 15 },
  {
    seller: 'rub',
    model: HARRIER80,
    v: '25-hybrid-z',
    year: 2021,
    customsPending: true,
    daysAgo: 4.1,
  },
  {
    seller: 'rub',
    model: 'hyundai-tucson-tl',
    v: '20-crdi',
    year: 2017,
    where: ['Rusizi', 'Kamembe'],
    daysAgo: 26,
  },
  { seller: 'rub', model: XTRAIL, v: '25-sl', year: 2016, daysAgo: 44 },
  // ---- Eric Niyonzima (5): 2 published, changes requested, submitted, draft
  { seller: 'eric', model: RAV4A, v: '20-gx', year: 2015, daysAgo: 19, tag: 'demo_published' },
  {
    seller: 'eric',
    model: E170,
    v: '16-xli',
    year: 2017,
    status: 'changes_requested',
    tag: 'plate_mismatch',
  },
  { seller: 'eric', model: SWIFT, v: '12-gl', year: 2018, status: 'draft', tag: 'demo_draft' },
  { seller: 'eric', model: XTRAIL, v: '20-xe', year: 2015, status: 'submitted' },
  { seller: 'eric', model: PRIUS, v: '18-a-premium', year: 2018, daysAgo: 22 },
  // ---- Esperance Nyirahabimana (3)
  { seller: 'esp', model: 'hyundai-tucson-nx4', v: '20-premium', year: 2021, daysAgo: 10 },
  {
    seller: 'esp',
    model: 'kia-sportage-ql',
    v: '20-ex',
    year: 2017,
    where: ['Gasabo', 'Gisozi'],
    daysAgo: 35,
  },
  {
    seller: 'esp',
    model: POLO,
    v: '10-tsi-comfortline',
    year: 2019,
    status: 'paused',
    daysAgo: 42,
  },
  // ---- Fabrice Kamanzi (3): a new, unverified seller
  { seller: 'fab', model: VITZ, v: '13-f', year: 2010, status: 'submitted' },
  {
    seller: 'fab',
    model: SWIFT,
    v: '12-glx',
    year: 2020,
    where: ['Nyarugenge', 'Kimisagara'],
    daysAgo: 0.4,
  },
  { seller: 'fab', model: FORESTER_SJ, v: '20i', year: 2014, daysAgo: 28 },
  // ---- Pacifique Habineza (3): Huye and Muhanga
  { seller: 'pac', model: E170, v: '18-altis', year: 2016, daysAgo: 57.2, tag: 'expiring' },
  { seller: 'pac', model: 'subaru-forester-sk', v: '25i-premium', year: 2019, daysAgo: 25 },
  {
    seller: 'pac',
    model: POLO,
    v: '10-tsi-highline',
    year: 2021,
    where: ['Muhanga', 'Nyamabuye'],
    daysAgo: 9.4,
  },
  // ---- Yvonne Mukeshimana (4): Rwamagana and Nyagatare
  {
    seller: 'yvo',
    model: HILUX,
    v: '24-sr',
    year: 2016,
    where: ['Nyagatare', 'Nyagatare'],
    daysAgo: 31,
  },
  { seller: 'yvo', model: 'kia-sportage-nq5', v: '20-lx', year: 2022, daysAgo: 13.5 },
  {
    seller: 'yvo',
    model: 'volkswagen-amarok-2h',
    v: '20-bitdi-highline',
    year: 2018,
    where: ['Nyagatare', 'Nyagatare'],
    daysAgo: 37,
  },
  { seller: 'yvo', model: PAJERO, v: '38-v6-gls', year: 2013, daysAgo: 47 },
]
