/**
 * Vehicle catalogue: 16 makes, 45 model generations (33 with photos, 12 catalogue-only for part
 * fitments and the sell wizard) and about 85 variants.
 *
 * Model ids are exactly the keys of scripts/image-targets.json. Engine codes appear ONLY where
 * the manufacturer's code is certain (see ENGINE_CODES at the bottom); every other variant leaves
 * engineCode undefined. hp is given only where the figure is the same for every model year.
 */
import { slugify } from '@/lib/utils'
import type {
  BodyType,
  Drive,
  Fuel,
  ID,
  Transmission,
  VehicleMake,
  VehicleModel,
  VehicleVariant,
} from '@/types'

export const MAKE_NAMES = [
  'Toyota',
  'Lexus',
  'Nissan',
  'Mitsubishi',
  'Suzuki',
  'Subaru',
  'Mazda',
  'Honda',
  'Hyundai',
  'Kia',
  'Volkswagen',
  'Mercedes-Benz',
  'BMW',
  'Land Rover',
  'Isuzu',
  'BYD',
] as const

export function makeId(name: string): ID {
  return `make-${slugify(name)}`
}

/** Variant fields plus what the car generator needs (price multiplier and model-year window). */
export interface VariantSpec {
  /** unique inside the model; the variant id is `var-<modelId>-<key>` */
  key: string
  trim: string
  cc: number | null
  fuel: Fuel
  transmission: Transmission
  drive: Drive
  engineCode?: string
  hp?: number
  cylinders?: number
  batteryKwh?: number
  /** price multiplier against the model's price band (1 = the anchor trim) */
  pm?: number
  /** first and last model year this variant was sold */
  from?: number
  to?: number
}

export interface ModelSpec {
  /** VehicleModel id; for photographed models it equals the image-targets key */
  id: ID
  make: (typeof MAKE_NAMES)[number]
  name: string
  /** nameplate slug shared by every generation */
  slug: string
  generation: string
  startYear: number
  endYear: number | null
  bodyType: BodyType
  /** true when the model has no photo target; used for part fitments and the sell wizard only */
  catalogueOnly?: boolean
  variants: VariantSpec[]
}

type V = Omit<VariantSpec, 'key' | 'trim' | 'cc' | 'fuel' | 'transmission' | 'drive'>

function v(
  key: string,
  trim: string,
  cc: number | null,
  fuel: Fuel,
  transmission: Transmission,
  drive: Drive,
  extra: V = {},
): VariantSpec {
  return { key, trim, cc, fuel, transmission, drive, ...extra }
}

export const MODEL_SPECS: readonly ModelSpec[] = [
  // ---- Toyota, photographed generations ----
  {
    id: 'toyota-rav4-xa40',
    make: 'Toyota',
    name: 'RAV4',
    slug: 'rav4',
    generation: 'XA40',
    startYear: 2012,
    endYear: 2018,
    bodyType: 'suv',
    variants: [
      v('20-gx', '2.0 GX', 1987, 'petrol', 'cvt', '4x2', { cylinders: 4, pm: 0.85 }),
      v('25-limited', '2.5 Limited', 2494, 'petrol', 'automatic', 'awd', {
        engineCode: '2AR-FE',
        cylinders: 4,
        pm: 1,
      }),
    ],
  },
  {
    id: 'toyota-rav4-xa50',
    make: 'Toyota',
    name: 'RAV4',
    slug: 'rav4',
    generation: 'XA50',
    startYear: 2018,
    endYear: null,
    bodyType: 'suv',
    variants: [
      v('20-x', '2.0 X', 1986, 'petrol', 'cvt', '4x2', { cylinders: 4, pm: 0.88 }),
      v('25-xle', '2.5 XLE', 2487, 'petrol', 'automatic', 'awd', {
        engineCode: 'A25A-FKS',
        cylinders: 4,
        pm: 1,
      }),
      v('25-adventure', '2.5 Adventure', 2487, 'petrol', 'automatic', 'awd', {
        engineCode: 'A25A-FKS',
        cylinders: 4,
        pm: 1.1,
      }),
    ],
  },
  {
    id: 'toyota-land-cruiser-prado-j150',
    make: 'Toyota',
    name: 'Land Cruiser Prado',
    slug: 'land-cruiser-prado',
    generation: 'J150',
    startYear: 2009,
    endYear: 2023,
    bodyType: 'suv',
    variants: [
      v('27-tx', '2.7 TX', 2694, 'petrol', 'automatic', '4x4', { cylinders: 4, pm: 0.88 }),
      v('28-tx-l', '2.8 TX-L', 2755, 'diesel', 'automatic', '4x4', {
        engineCode: '1GD-FTV',
        hp: 174,
        cylinders: 4,
        pm: 1,
        from: 2015,
      }),
      v('28-vx', '2.8 VX', 2755, 'diesel', 'automatic', '4x4', {
        engineCode: '1GD-FTV',
        hp: 174,
        cylinders: 4,
        pm: 1.1,
        from: 2015,
      }),
      v('40-vx', '4.0 VX', 3956, 'petrol', 'automatic', '4x4', { cylinders: 6, pm: 1.04 }),
    ],
  },
  {
    id: 'toyota-land-cruiser-300-j300',
    make: 'Toyota',
    name: 'Land Cruiser 300',
    slug: 'land-cruiser-300',
    generation: 'J300',
    startYear: 2021,
    endYear: null,
    bodyType: 'suv',
    variants: [
      v('33-vx', '3.3 VX', 3346, 'diesel', 'automatic', '4x4', {
        engineCode: 'F33A-FTV',
        hp: 227,
        cylinders: 6,
        pm: 1,
      }),
      v('35-vx', '3.5 VX', 3444, 'petrol', 'automatic', '4x4', {
        engineCode: 'V35A-FTS',
        hp: 409,
        cylinders: 6,
        pm: 1.06,
      }),
    ],
  },
  {
    id: 'toyota-hilux-an120',
    make: 'Toyota',
    name: 'Hilux',
    slug: 'hilux',
    generation: 'AN120',
    startYear: 2015,
    endYear: null,
    bodyType: 'pickup',
    variants: [
      v('24-sr', '2.4 GD-6 SR', 2393, 'diesel', 'manual', '4x2', {
        engineCode: '2GD-FTV',
        hp: 148,
        cylinders: 4,
        pm: 0.82,
      }),
      v('24-raider', '2.4 GD-6 Raider', 2393, 'diesel', 'automatic', '4x4', {
        engineCode: '2GD-FTV',
        hp: 148,
        cylinders: 4,
        pm: 0.95,
      }),
      v('28-raider', '2.8 GD-6 Raider', 2755, 'diesel', 'automatic', '4x4', {
        engineCode: '1GD-FTV',
        cylinders: 4,
        pm: 1.05,
        from: 2016,
      }),
      v('28-legend', '2.8 GD-6 Legend', 2755, 'diesel', 'automatic', '4x4', {
        engineCode: '1GD-FTV',
        cylinders: 4,
        pm: 1.15,
        from: 2018,
      }),
    ],
  },
  {
    id: 'toyota-fortuner-an160',
    make: 'Toyota',
    name: 'Fortuner',
    slug: 'fortuner',
    generation: 'AN160',
    startYear: 2015,
    endYear: null,
    bodyType: 'suv',
    variants: [
      v('24-raised', '2.4 GD-6 Raised Body', 2393, 'diesel', 'manual', '4x2', {
        engineCode: '2GD-FTV',
        hp: 148,
        cylinders: 4,
        pm: 0.88,
      }),
      v('28-4x4', '2.8 GD-6 4x4', 2755, 'diesel', 'automatic', '4x4', {
        engineCode: '1GD-FTV',
        cylinders: 4,
        pm: 1.08,
        from: 2016,
      }),
    ],
  },
  {
    id: 'toyota-rush-f800',
    make: 'Toyota',
    name: 'Rush',
    slug: 'rush',
    generation: 'F800',
    startYear: 2017,
    endYear: null,
    bodyType: 'suv',
    variants: [
      v('15-s', '1.5 S', 1496, 'petrol', 'manual', '4x2', {
        engineCode: '2NR-VE',
        hp: 103,
        cylinders: 4,
        pm: 0.92,
      }),
      v('15-g', '1.5 G', 1496, 'petrol', 'automatic', '4x2', {
        engineCode: '2NR-VE',
        hp: 103,
        cylinders: 4,
        pm: 1,
      }),
    ],
  },
  {
    id: 'toyota-corolla-e170',
    make: 'Toyota',
    name: 'Corolla',
    slug: 'corolla',
    generation: 'E170',
    startYear: 2013,
    endYear: 2019,
    bodyType: 'sedan',
    variants: [
      v('16-xli', '1.6 XLi', 1598, 'petrol', 'manual', '4x2', { cylinders: 4, pm: 0.9 }),
      v('18-altis', '1.8 Altis', 1798, 'petrol', 'cvt', '4x2', { cylinders: 4, pm: 1.05 }),
    ],
  },
  {
    id: 'toyota-corolla-e210',
    make: 'Toyota',
    name: 'Corolla',
    slug: 'corolla',
    generation: 'E210',
    startYear: 2018,
    endYear: null,
    bodyType: 'sedan',
    variants: [
      v('16-xli', '1.6 XLi', 1598, 'petrol', 'cvt', '4x2', { cylinders: 4, pm: 0.9 }),
      v('18-altis', '1.8 Altis', 1798, 'petrol', 'cvt', '4x2', { cylinders: 4, pm: 1 }),
    ],
  },
  {
    id: 'toyota-vitz-xp130',
    make: 'Toyota',
    name: 'Vitz',
    slug: 'vitz',
    generation: 'XP130',
    startYear: 2010,
    endYear: 2019,
    bodyType: 'hatchback',
    variants: [
      v('10-f', '1.0 F', 996, 'petrol', 'cvt', '4x2', {
        engineCode: '1KR-FE',
        cylinders: 3,
        pm: 0.9,
      }),
      v('13-f', '1.3 F', 1329, 'petrol', 'cvt', '4x2', {
        engineCode: '1NR-FE',
        cylinders: 4,
        pm: 1,
      }),
      v('13-jewela', '1.3 Jewela', 1329, 'petrol', 'cvt', '4x2', {
        engineCode: '1NR-FE',
        cylinders: 4,
        pm: 1.08,
      }),
    ],
  },
  {
    id: 'toyota-harrier-xu60',
    make: 'Toyota',
    name: 'Harrier',
    slug: 'harrier',
    generation: 'XU60',
    startYear: 2013,
    endYear: 2020,
    bodyType: 'suv',
    variants: [
      v('20-elegance', '2.0 Elegance', 1986, 'petrol', 'cvt', '4x2', { cylinders: 4, pm: 0.95 }),
      v('20-premium-4wd', '2.0 Premium 4WD', 1986, 'petrol', 'cvt', 'awd', {
        cylinders: 4,
        pm: 1.05,
      }),
    ],
  },
  {
    id: 'toyota-harrier-xu80',
    make: 'Toyota',
    name: 'Harrier',
    slug: 'harrier',
    generation: 'XU80',
    startYear: 2020,
    endYear: null,
    bodyType: 'suv',
    variants: [
      v('20-g', '2.0 G', 1986, 'petrol', 'cvt', '4x2', { cylinders: 4, pm: 0.95 }),
      v('25-hybrid-z', '2.5 Hybrid Z', 2487, 'hybrid', 'cvt', 'awd', { cylinders: 4, pm: 1.12 }),
    ],
  },
  {
    id: 'toyota-prius-xw50',
    make: 'Toyota',
    name: 'Prius',
    slug: 'prius',
    generation: 'XW50',
    startYear: 2015,
    endYear: 2022,
    bodyType: 'hatchback',
    variants: [
      v('18-s', '1.8 S', 1797, 'hybrid', 'cvt', '4x2', {
        engineCode: '2ZR-FXE',
        hp: 122,
        cylinders: 4,
        pm: 0.95,
      }),
      v('18-a-premium', '1.8 A Premium', 1797, 'hybrid', 'cvt', '4x2', {
        engineCode: '2ZR-FXE',
        hp: 122,
        cylinders: 4,
        pm: 1.05,
      }),
    ],
  },
  // ---- other makes, photographed generations ----
  {
    id: 'lexus-rx-al20',
    make: 'Lexus',
    name: 'RX',
    slug: 'rx',
    generation: 'AL20',
    startYear: 2015,
    endYear: 2022,
    bodyType: 'suv',
    variants: [
      v('200t', 'RX 200t', 1998, 'petrol', 'automatic', 'awd', { cylinders: 4, pm: 0.85 }),
      v('350', 'RX 350', 3456, 'petrol', 'automatic', 'awd', { cylinders: 6, pm: 1 }),
    ],
  },
  {
    id: 'suzuki-swift-a2l',
    make: 'Suzuki',
    name: 'Swift',
    slug: 'swift',
    generation: 'A2L',
    startYear: 2017,
    endYear: 2023,
    bodyType: 'hatchback',
    variants: [
      v('12-gl', '1.2 GL', 1197, 'petrol', 'manual', '4x2', { cylinders: 4, pm: 0.9 }),
      v('12-glx', '1.2 GLX', 1197, 'petrol', 'cvt', '4x2', { cylinders: 4, pm: 1 }),
    ],
  },
  {
    id: 'hyundai-tucson-tl',
    make: 'Hyundai',
    name: 'Tucson',
    slug: 'tucson',
    generation: 'TL',
    startYear: 2015,
    endYear: 2020,
    bodyType: 'suv',
    variants: [
      v('20-gl', '2.0 GL', 1999, 'petrol', 'automatic', '4x2', { cylinders: 4, pm: 0.9 }),
      v('20-crdi', '2.0 CRDi', 1995, 'diesel', 'automatic', 'awd', { cylinders: 4, pm: 1.1 }),
    ],
  },
  {
    id: 'hyundai-tucson-nx4',
    make: 'Hyundai',
    name: 'Tucson',
    slug: 'tucson',
    generation: 'NX4',
    startYear: 2020,
    endYear: null,
    bodyType: 'suv',
    variants: [
      v('20-premium', '2.0 Premium', 1999, 'petrol', 'automatic', '4x2', {
        cylinders: 4,
        pm: 0.95,
      }),
      v('16-tgdi-elite', '1.6 T-GDi Elite', 1598, 'petrol', 'dct', 'awd', {
        cylinders: 4,
        pm: 1.12,
      }),
    ],
  },
  {
    id: 'hyundai-santa-fe-tm',
    make: 'Hyundai',
    name: 'Santa Fe',
    slug: 'santa-fe',
    generation: 'TM',
    startYear: 2018,
    endYear: 2023,
    bodyType: 'suv',
    variants: [
      v('22-crdi', '2.2 CRDi Executive', 2199, 'diesel', 'automatic', 'awd', {
        cylinders: 4,
        pm: 1.1,
      }),
      v('24-gdi', '2.4 GDi Elite', 2359, 'petrol', 'automatic', '4x2', { cylinders: 4, pm: 0.95 }),
    ],
  },
  {
    id: 'kia-sportage-ql',
    make: 'Kia',
    name: 'Sportage',
    slug: 'sportage',
    generation: 'QL',
    startYear: 2015,
    endYear: 2021,
    bodyType: 'suv',
    variants: [
      v('20-ex', '2.0 EX', 1999, 'petrol', 'automatic', '4x2', { cylinders: 4, pm: 0.92 }),
      v('20-crdi', '2.0 CRDi', 1995, 'diesel', 'automatic', 'awd', { cylinders: 4, pm: 1.08 }),
    ],
  },
  {
    id: 'kia-sportage-nq5',
    make: 'Kia',
    name: 'Sportage',
    slug: 'sportage',
    generation: 'NQ5',
    startYear: 2021,
    endYear: null,
    bodyType: 'suv',
    variants: [
      v('20-lx', '2.0 LX', 1999, 'petrol', 'automatic', '4x2', { cylinders: 4, pm: 0.95 }),
      v('16-tgdi-gt-line', '1.6 T-GDi GT-Line', 1598, 'petrol', 'dct', 'awd', {
        cylinders: 4,
        pm: 1.12,
      }),
    ],
  },
  {
    id: 'volkswagen-polo-aw',
    make: 'Volkswagen',
    name: 'Polo',
    slug: 'polo',
    generation: 'AW',
    startYear: 2017,
    endYear: null,
    bodyType: 'hatchback',
    variants: [
      v('10-tsi-comfortline', '1.0 TSI Comfortline', 999, 'petrol', 'manual', '4x2', {
        cylinders: 3,
        pm: 0.95,
      }),
      v('10-tsi-highline', '1.0 TSI Highline', 999, 'petrol', 'dct', '4x2', {
        cylinders: 3,
        pm: 1.08,
      }),
    ],
  },
  {
    id: 'volkswagen-t-roc-a1',
    make: 'Volkswagen',
    name: 'T-Roc',
    slug: 't-roc',
    generation: 'A1',
    startYear: 2017,
    endYear: null,
    bodyType: 'suv',
    variants: [
      v('14-tsi-design', '1.4 TSI Design', 1395, 'petrol', 'dct', '4x2', { cylinders: 4, pm: 1 }),
      v('20-tsi-r-line', '2.0 TSI R-Line 4Motion', 1984, 'petrol', 'dct', 'awd', {
        cylinders: 4,
        pm: 1.2,
      }),
    ],
  },
  {
    id: 'volkswagen-amarok-2h',
    make: 'Volkswagen',
    name: 'Amarok',
    slug: 'amarok',
    generation: '2H',
    startYear: 2010,
    endYear: 2022,
    bodyType: 'pickup',
    variants: [
      v('20-tdi-trendline', '2.0 TDI Trendline', 1968, 'diesel', 'manual', '4x4', {
        cylinders: 4,
        pm: 0.88,
      }),
      v('20-bitdi-highline', '2.0 BiTDI Highline', 1968, 'diesel', 'automatic', '4x4', {
        cylinders: 4,
        pm: 1.05,
        from: 2011,
      }),
    ],
  },
  {
    id: 'mercedes-benz-c-class-w205',
    make: 'Mercedes-Benz',
    name: 'C-Class',
    slug: 'c-class',
    generation: 'W205',
    startYear: 2014,
    endYear: 2021,
    bodyType: 'sedan',
    variants: [
      v('c200', 'C 200', 1991, 'petrol', 'automatic', '4x2', { cylinders: 4, pm: 1 }),
      v('c220d', 'C 220 d', 2143, 'diesel', 'automatic', '4x2', { cylinders: 4, pm: 1.06 }),
    ],
  },
  {
    id: 'mercedes-benz-gle-w167',
    make: 'Mercedes-Benz',
    name: 'GLE',
    slug: 'gle',
    generation: 'W167',
    startYear: 2019,
    endYear: null,
    bodyType: 'suv',
    variants: [
      v('300d-4matic', 'GLE 300 d 4MATIC', 1950, 'diesel', 'automatic', 'awd', {
        cylinders: 4,
        pm: 1,
      }),
      v('450-4matic', 'GLE 450 4MATIC', 2999, 'petrol', 'automatic', 'awd', {
        cylinders: 6,
        pm: 1.18,
      }),
    ],
  },
  {
    id: 'land-rover-range-rover-sport-l494',
    make: 'Land Rover',
    name: 'Range Rover Sport',
    slug: 'range-rover-sport',
    generation: 'L494',
    startYear: 2013,
    endYear: 2022,
    bodyType: 'suv',
    variants: [
      v('30-sdv6-hse', '3.0 SDV6 HSE', 2993, 'diesel', 'automatic', '4x4', {
        cylinders: 6,
        pm: 1,
      }),
      v(
        '50-v8-sc-autobiography',
        '5.0 V8 Supercharged Autobiography',
        4999,
        'petrol',
        'automatic',
        '4x4',
        {
          cylinders: 8,
          pm: 1.25,
        },
      ),
    ],
  },
  {
    id: 'nissan-x-trail-t32',
    make: 'Nissan',
    name: 'X-Trail',
    slug: 'x-trail',
    generation: 'T32',
    startYear: 2013,
    endYear: 2022,
    bodyType: 'suv',
    variants: [
      v('20-xe', '2.0 XE', 1997, 'petrol', 'cvt', '4x2', { cylinders: 4, pm: 0.92 }),
      v('25-sl', '2.5 SL', 2488, 'petrol', 'cvt', 'awd', { cylinders: 4, pm: 1.08 }),
    ],
  },
  {
    id: 'nissan-patrol-y62',
    make: 'Nissan',
    name: 'Patrol',
    slug: 'patrol',
    generation: 'Y62',
    startYear: 2010,
    endYear: null,
    bodyType: 'suv',
    variants: [
      v('40-xe', '4.0 XE', 3954, 'petrol', 'automatic', '4x4', { cylinders: 6, pm: 0.82 }),
      v('56-se', '5.6 SE', 5552, 'petrol', 'automatic', '4x4', { cylinders: 8, pm: 1 }),
    ],
  },
  {
    id: 'mitsubishi-pajero-v80',
    make: 'Mitsubishi',
    name: 'Pajero',
    slug: 'pajero',
    generation: 'V80',
    startYear: 2006,
    endYear: 2021,
    bodyType: 'suv',
    variants: [
      v('32-did-gls', '3.2 DI-D GLS', 3200, 'diesel', 'automatic', '4x4', {
        cylinders: 4,
        pm: 1.05,
      }),
      v('38-v6-gls', '3.8 V6 GLS', 3828, 'petrol', 'automatic', '4x4', { cylinders: 6, pm: 1 }),
    ],
  },
  {
    id: 'subaru-forester-sj',
    make: 'Subaru',
    name: 'Forester',
    slug: 'forester',
    generation: 'SJ',
    startYear: 2012,
    endYear: 2018,
    bodyType: 'suv',
    variants: [
      v('20i', '2.0i', 1995, 'petrol', 'cvt', 'awd', { cylinders: 4, pm: 0.95 }),
      v('25i-s', '2.5i-S', 2498, 'petrol', 'cvt', 'awd', { cylinders: 4, pm: 1.02 }),
    ],
  },
  {
    id: 'subaru-forester-sk',
    make: 'Subaru',
    name: 'Forester',
    slug: 'forester',
    generation: 'SK',
    startYear: 2018,
    endYear: null,
    bodyType: 'suv',
    variants: [
      v('20i-l', '2.0i-L EyeSight', 1995, 'petrol', 'cvt', 'awd', { cylinders: 4, pm: 0.95 }),
      v('25i-premium', '2.5i Premium', 2498, 'petrol', 'cvt', 'awd', { cylinders: 4, pm: 1.1 }),
    ],
  },
  {
    id: 'isuzu-d-max-rg',
    make: 'Isuzu',
    name: 'D-Max',
    slug: 'd-max',
    generation: 'RG',
    startYear: 2020,
    endYear: null,
    bodyType: 'pickup',
    variants: [
      v('19-ddi-ls', '1.9 Ddi LS', 1898, 'diesel', 'manual', '4x2', { cylinders: 4, pm: 0.85 }),
      v('19-ddi-lse', '1.9 Ddi LSE', 1898, 'diesel', 'automatic', '4x4', {
        cylinders: 4,
        pm: 1,
      }),
    ],
  },
  {
    id: 'byd-atto-3',
    make: 'BYD',
    name: 'Atto 3',
    slug: 'atto-3',
    generation: 'Yuan Plus',
    startYear: 2022,
    endYear: null,
    bodyType: 'suv',
    variants: [
      v('standard-range', 'Standard Range', null, 'electric', 'automatic', '4x2', {
        batteryKwh: 49.9,
        hp: 201,
        pm: 0.92,
      }),
      v('extended-range', 'Extended Range', null, 'electric', 'automatic', '4x2', {
        batteryKwh: 60.5,
        hp: 201,
        pm: 1,
      }),
    ],
  },
  // ---- catalogue-only generations (part fitments and the sell wizard) ----
  {
    id: 'toyota-land-cruiser-200-j200',
    make: 'Toyota',
    name: 'Land Cruiser 200',
    slug: 'land-cruiser-200',
    generation: 'J200',
    startYear: 2007,
    endYear: 2021,
    bodyType: 'suv',
    catalogueOnly: true,
    variants: [
      v('46-vx-r', '4.6 VX-R', 4608, 'petrol', 'automatic', '4x4', { cylinders: 8 }),
      v('45-v8-diesel', '4.5 V8 Diesel VX', 4461, 'diesel', 'automatic', '4x4', { cylinders: 8 }),
    ],
  },
  {
    id: 'toyota-hiace-h200',
    make: 'Toyota',
    name: 'Hiace',
    slug: 'hiace',
    generation: 'H200',
    startYear: 2004,
    endYear: null,
    bodyType: 'minibus',
    catalogueOnly: true,
    variants: [
      v('25-d4d', '2.5 D-4D', 2494, 'diesel', 'manual', '4x2', { cylinders: 4 }),
      v('27-vvti', '2.7 VVT-i', 2694, 'petrol', 'manual', '4x2', { cylinders: 4 }),
    ],
  },
  {
    id: 'toyota-land-cruiser-70-j70',
    make: 'Toyota',
    name: 'Land Cruiser 70',
    slug: 'land-cruiser-70',
    generation: 'J70',
    startYear: 1984,
    endYear: null,
    bodyType: 'pickup',
    catalogueOnly: true,
    variants: [
      v('45-v8-lx', '4.5 V8 Diesel LX', 4461, 'diesel', 'manual', '4x4', { cylinders: 8 }),
    ],
  },
  {
    id: 'honda-fit-gk',
    make: 'Honda',
    name: 'Fit',
    slug: 'fit',
    generation: 'GK',
    startYear: 2013,
    endYear: 2020,
    bodyType: 'hatchback',
    catalogueOnly: true,
    variants: [v('13g-f', '1.3 13G F Package', 1317, 'petrol', 'cvt', '4x2', { cylinders: 4 })],
  },
  {
    id: 'honda-cr-v-rw',
    make: 'Honda',
    name: 'CR-V',
    slug: 'cr-v',
    generation: 'RW',
    startYear: 2016,
    endYear: 2022,
    bodyType: 'suv',
    catalogueOnly: true,
    variants: [
      v('15-turbo-ex', '1.5 VTEC Turbo EX', 1498, 'petrol', 'cvt', 'awd', { cylinders: 4 }),
    ],
  },
  {
    id: 'mazda-cx-5-kf',
    make: 'Mazda',
    name: 'CX-5',
    slug: 'cx-5',
    generation: 'KF',
    startYear: 2017,
    endYear: null,
    bodyType: 'suv',
    catalogueOnly: true,
    variants: [v('25-akera', '2.5 Akera', 2488, 'petrol', 'automatic', 'awd', { cylinders: 4 })],
  },
  {
    id: 'mazda-demio-dj',
    make: 'Mazda',
    name: 'Demio',
    slug: 'demio',
    generation: 'DJ',
    startYear: 2014,
    endYear: 2019,
    bodyType: 'hatchback',
    catalogueOnly: true,
    variants: [v('13s', '1.3 13S', 1298, 'petrol', 'automatic', '4x2', { cylinders: 4 })],
  },
  {
    id: 'bmw-x5-g05',
    make: 'BMW',
    name: 'X5',
    slug: 'x5',
    generation: 'G05',
    startYear: 2018,
    endYear: null,
    bodyType: 'suv',
    catalogueOnly: true,
    variants: [v('xdrive30d', 'xDrive30d', 2993, 'diesel', 'automatic', 'awd', { cylinders: 6 })],
  },
  {
    id: 'bmw-3-series-g20',
    make: 'BMW',
    name: '3 Series',
    slug: '3-series',
    generation: 'G20',
    startYear: 2018,
    endYear: null,
    bodyType: 'sedan',
    catalogueOnly: true,
    variants: [v('320i', '320i', 1998, 'petrol', 'automatic', '4x2', { cylinders: 4 })],
  },
  {
    id: 'nissan-note-e12',
    make: 'Nissan',
    name: 'Note',
    slug: 'note',
    generation: 'E12',
    startYear: 2012,
    endYear: 2020,
    bodyType: 'hatchback',
    catalogueOnly: true,
    variants: [v('12-x', '1.2 X', 1198, 'petrol', 'cvt', '4x2', { cylinders: 3 })],
  },
  {
    id: 'mitsubishi-l200-kl',
    make: 'Mitsubishi',
    name: 'L200',
    slug: 'l200',
    generation: 'KL',
    startYear: 2015,
    endYear: null,
    bodyType: 'pickup',
    catalogueOnly: true,
    variants: [
      v('24-did-sportero', '2.4 DI-D Sportero', 2442, 'diesel', 'automatic', '4x4', {
        cylinders: 4,
      }),
    ],
  },
  {
    id: 'suzuki-vitara-ly',
    make: 'Suzuki',
    name: 'Vitara',
    slug: 'vitara',
    generation: 'LY',
    startYear: 2015,
    endYear: null,
    bodyType: 'suv',
    catalogueOnly: true,
    variants: [
      v('16-glx-allgrip', '1.6 GLX AllGrip', 1586, 'petrol', 'automatic', 'awd', { cylinders: 4 }),
    ],
  },
]

export function variantId(modelId: ID, key: string): ID {
  return `var-${modelId}-${key}`
}

export interface VehicleCatalogueSeed {
  makes: VehicleMake[]
  models: VehicleModel[]
  variants: VehicleVariant[]
}

/** Fresh catalogue objects on every call. */
export function buildVehicles(): VehicleCatalogueSeed {
  const makes: VehicleMake[] = MAKE_NAMES.map((name) => ({
    id: makeId(name),
    name,
    slug: slugify(name),
  }))
  const models: VehicleModel[] = []
  const variants: VehicleVariant[] = []
  for (const spec of MODEL_SPECS) {
    models.push({
      id: spec.id,
      makeId: makeId(spec.make),
      name: spec.name,
      slug: spec.slug,
      generation: spec.generation,
      startYear: spec.startYear,
      endYear: spec.endYear,
      bodyType: spec.bodyType,
    })
    for (const variant of spec.variants) {
      const row: VehicleVariant = {
        id: variantId(spec.id, variant.key),
        modelId: spec.id,
        trim: variant.trim,
        engineCc: variant.cc,
        fuel: variant.fuel,
        transmission: variant.transmission,
        drive: variant.drive,
      }
      if (variant.engineCode) row.engineCode = variant.engineCode
      if (variant.batteryKwh !== undefined) row.batteryKwh = variant.batteryKwh
      if (variant.hp !== undefined) row.hp = variant.hp
      if (variant.cylinders !== undefined) row.cylinders = variant.cylinders
      variants.push(row)
    }
  }
  return { makes, models, variants }
}

/** model id -> spec, for the car and part generators. */
export const MODEL_SPEC_BY_ID: ReadonlyMap<ID, ModelSpec> = new Map(
  MODEL_SPECS.map((spec) => [spec.id, spec]),
)

/**
 * The only engine codes the seed may carry: model | fuel | marketing litres (the number the trim starts with) -> code.
 * The seed test checks every variant against this table.
 */
export const ENGINE_CODES: Readonly<Record<string, string>> = {
  'toyota-rav4-xa40|petrol|2.5': '2AR-FE',
  'toyota-rav4-xa50|petrol|2.5': 'A25A-FKS',
  'toyota-land-cruiser-prado-j150|diesel|2.8': '1GD-FTV',
  'toyota-hilux-an120|diesel|2.8': '1GD-FTV',
  'toyota-hilux-an120|diesel|2.4': '2GD-FTV',
  'toyota-fortuner-an160|diesel|2.8': '1GD-FTV',
  'toyota-fortuner-an160|diesel|2.4': '2GD-FTV',
  'toyota-vitz-xp130|petrol|1.3': '1NR-FE',
  'toyota-vitz-xp130|petrol|1.0': '1KR-FE',
  'toyota-prius-xw50|hybrid|1.8': '2ZR-FXE',
  'toyota-land-cruiser-300-j300|diesel|3.3': 'F33A-FTV',
  'toyota-land-cruiser-300-j300|petrol|3.5': 'V35A-FTS',
  'toyota-rush-f800|petrol|1.5': '2NR-VE',
}
