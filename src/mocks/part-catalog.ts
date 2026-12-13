// Demo OEM and part numbers in the manufacturer's format. Replace with licensed catalogue data before launch.
/**
 * Reference catalogue of parts (admin-managed): brand + OEM number, one row per distinct product.
 * Part listings in parts.ts point at these rows through `catalogPartId` and copy the brand and number.
 * Ids are 'pce-<key>'. Kinyarwanda names were drafted for the demo and need a native review.
 */
import type { ID, PartCatalogEntry } from '@/types'
import { subCategoryId, topCategoryId, type TopCategorySlug } from './part-categories'

interface CatalogRow {
  /** short key the part specs use */
  key: string
  top: TopCategorySlug
  sub: string
  en: string
  rw?: string
  brand: string
  oem: string
}

const ROWS: CatalogRow[] = [
  // engine
  {
    key: 'ngk-bkr6e11',
    top: 'engine',
    sub: 'spark-plugs',
    en: 'Spark plug',
    rw: 'Bujiyi',
    brand: 'NGK',
    oem: 'BKR6E-11',
  }, // TODO(native-review)
  {
    key: 'denso-sk16r11',
    top: 'engine',
    sub: 'spark-plugs',
    en: 'Iridium spark plug',
    rw: 'Bujiyi ya iridiyumu',
    brand: 'Denso',
    oem: 'SK16R11',
  }, // TODO(native-review)
  {
    key: 'gates-6pk1750',
    top: 'engine',
    sub: 'belts-pulleys',
    en: 'Multi-rib drive belt',
    brand: 'Gates',
    oem: '6PK1750',
  },
  {
    key: 'toyota-mount-12361',
    top: 'engine',
    sub: 'engine-mounts',
    en: 'Engine mount, front',
    brand: 'Toyota Genuine',
    oem: '12361-0L020',
  },
  // filters
  {
    key: 'toyota-oil-yzze1',
    top: 'filters',
    sub: 'oil-filters',
    en: 'Oil filter',
    rw: 'Filiti ya peteroli ya moteri',
    brand: 'Toyota Genuine',
    oem: '90915-YZZE1',
  }, // TODO(native-review)
  {
    key: 'toyota-oil-yzza1',
    top: 'filters',
    sub: 'oil-filters',
    en: 'Oil filter element',
    brand: 'Toyota Genuine',
    oem: '04152-YZZA1',
  },
  {
    key: 'mann-oil-w71275',
    top: 'filters',
    sub: 'oil-filters',
    en: 'Oil filter',
    rw: 'Filiti ya peteroli ya moteri',
    brand: 'MANN-FILTER',
    oem: 'W 712/75',
  }, // TODO(native-review)
  {
    key: 'sakura-oil-c1809',
    top: 'filters',
    sub: 'oil-filters',
    en: 'Oil filter',
    brand: 'Sakura',
    oem: 'C-1809',
  },
  {
    key: 'toyota-air-0h050',
    top: 'filters',
    sub: 'air-filters',
    en: 'Air filter',
    rw: "Filiti y'umwuka",
    brand: 'Toyota Genuine',
    oem: '17801-0H050',
  }, // TODO(native-review)
  {
    key: 'mann-air-c25114',
    top: 'filters',
    sub: 'air-filters',
    en: 'Air filter',
    brand: 'MANN-FILTER',
    oem: 'C 25 114',
  },
  {
    key: 'sakura-air-a1021',
    top: 'filters',
    sub: 'air-filters',
    en: 'Air filter',
    brand: 'Sakura',
    oem: 'A-1021',
  },
  {
    key: 'toyota-fuel-0l041',
    top: 'filters',
    sub: 'fuel-filters',
    en: 'Diesel fuel filter',
    brand: 'Toyota Genuine',
    oem: '23390-0L041',
  },
  {
    key: 'mann-cabin-cu2433',
    top: 'filters',
    sub: 'cabin-filters',
    en: 'Cabin filter',
    brand: 'MANN-FILTER',
    oem: 'CU 2433',
  },
  // brakes
  {
    key: 'toyota-pads-42180',
    top: 'brakes',
    sub: 'brake-pads',
    en: 'Front brake pad set',
    rw: 'Amapadi ya feri y’imbere',
    brand: 'Toyota Genuine',
    oem: '04465-42180',
  }, // TODO(native-review)
  {
    key: 'toyota-pads-0k290',
    top: 'brakes',
    sub: 'brake-pads',
    en: 'Front brake pad set',
    rw: 'Amapadi ya feri y’imbere',
    brand: 'Toyota Genuine',
    oem: '04465-0K290',
  }, // TODO(native-review)
  {
    key: 'brembo-pads-p83110',
    top: 'brakes',
    sub: 'brake-pads',
    en: 'Front brake pad set',
    brand: 'Brembo',
    oem: 'P 83 110',
  },
  {
    key: 'bosch-pads-494105',
    top: 'brakes',
    sub: 'brake-pads',
    en: 'Front brake pad set',
    brand: 'Bosch',
    oem: '0 986 494 105',
  },
  {
    key: 'brembo-disc-a72711',
    top: 'brakes',
    sub: 'brake-discs',
    en: 'Front brake disc',
    brand: 'Brembo',
    oem: '09.A727.11',
  },
  {
    key: 'toyota-caliper-0k060',
    top: 'brakes',
    sub: 'brake-calipers',
    en: 'Front brake caliper, right',
    brand: 'Toyota Genuine',
    oem: '47730-0K060',
  },
  // suspension and steering
  {
    key: 'kyb-334383',
    top: 'suspension-steering',
    sub: 'shock-absorbers',
    en: 'Front shock absorber',
    rw: 'Isoko y’imbere (shock)',
    brand: 'KYB',
    oem: '334383',
  }, // TODO(native-review)
  {
    key: 'kyb-341469',
    top: 'suspension-steering',
    sub: 'shock-absorbers',
    en: 'Rear shock absorber',
    rw: 'Isoko y’inyuma (shock)',
    brand: 'KYB',
    oem: '341469',
  }, // TODO(native-review)
  {
    key: 'toyota-arm-0k060',
    top: 'suspension-steering',
    sub: 'control-arms',
    en: 'Lower control arm',
    brand: 'Toyota Genuine',
    oem: '48068-0K060',
  },
  {
    key: 'ctr-clt27',
    top: 'suspension-steering',
    sub: 'stabiliser-links',
    en: 'Stabiliser link',
    brand: 'CTR',
    oem: 'CLT-27',
  },
  // electrical and lighting
  {
    key: 'hella-headlamp-1ej',
    top: 'electrical-lighting',
    sub: 'headlamps',
    en: 'Headlamp, left',
    rw: "Itara ry'imbere",
    brand: 'Hella',
    oem: '1EJ 247 066-011',
  }, // TODO(native-review)
  {
    key: 'toyota-headlamp-0k860',
    top: 'electrical-lighting',
    sub: 'headlamps',
    en: 'Headlamp, right',
    rw: "Itara ry'imbere",
    brand: 'Toyota Genuine',
    oem: '81110-0K860',
  }, // TODO(native-review)
  {
    key: 'tyc-tail-lamp',
    top: 'electrical-lighting',
    sub: 'tail-lamps',
    en: 'Tail lamp, left',
    rw: "Itara ry'inyuma",
    brand: 'TYC',
    oem: '11-6425-00-9',
  }, // TODO(native-review)
  {
    key: 'denso-alt-1042105470',
    top: 'electrical-lighting',
    sub: 'alternators',
    en: 'Alternator',
    rw: 'Alternateri',
    brand: 'Denso',
    oem: '104210-5470',
  }, // TODO(native-review)
  {
    key: 'denso-starter-4280000730',
    top: 'electrical-lighting',
    sub: 'starter-motors',
    en: 'Starter motor',
    rw: 'Demarere',
    brand: 'Denso',
    oem: '428000-0730',
  }, // TODO(native-review)
  // cooling
  {
    key: 'denso-radiator-drm50086',
    top: 'cooling',
    sub: 'radiators',
    en: 'Radiator',
    rw: 'Radiyateri',
    brand: 'Denso',
    oem: 'DRM50086',
  }, // TODO(native-review)
  {
    key: 'aisin-pump-wpt190',
    top: 'cooling',
    sub: 'water-pumps',
    en: 'Water pump',
    brand: 'Aisin',
    oem: 'WPT-190',
  },
  // transmission and clutch
  {
    key: 'luk-clutch-623325409',
    top: 'transmission-clutch',
    sub: 'clutch-kits',
    en: 'Clutch kit',
    rw: 'Ikilaci yuzuye',
    brand: 'LuK',
    oem: '623 3254 09',
  }, // TODO(native-review)
  {
    key: 'valeo-clutch-826317',
    top: 'transmission-clutch',
    sub: 'clutch-kits',
    en: 'Clutch kit',
    brand: 'Valeo',
    oem: '826 317',
  },
  {
    key: 'toyota-clutch-master-0k040',
    top: 'transmission-clutch',
    sub: 'clutch-cylinders',
    en: 'Clutch master cylinder',
    brand: 'Toyota Genuine',
    oem: '31420-0K040',
  },
  {
    key: 'toyota-cv-0k010',
    top: 'transmission-clutch',
    sub: 'cv-joints',
    en: 'Outer CV joint',
    brand: 'Toyota Genuine',
    oem: '43460-0K010',
  },
  // body and mirrors
  {
    key: 'toyota-mirror-0k430',
    top: 'body-mirrors',
    sub: 'side-mirrors',
    en: 'Side mirror, right',
    rw: "Indorerwamo y'iburyo",
    brand: 'Toyota Genuine',
    oem: '87910-0K430',
  }, // TODO(native-review)
  {
    key: 'toyota-bumper-42983',
    top: 'body-mirrors',
    sub: 'bumpers',
    en: 'Front bumper cover',
    brand: 'Toyota Genuine',
    oem: '52119-42983',
  },
  {
    key: 'toyota-grille-0k020',
    top: 'body-mirrors',
    sub: 'grilles',
    en: 'Radiator grille',
    brand: 'Toyota Genuine',
    oem: '53101-0K020',
  },
  {
    key: 'bosch-wiper-7297',
    top: 'body-mirrors',
    sub: 'wiper-blades',
    en: 'Aerotwin wiper blade set',
    brand: 'Bosch',
    oem: '3 397 007 297',
  },
  // tyres and wheels
  {
    key: 'michelin-225-65-17',
    top: 'tyres-wheels',
    sub: 'tyres',
    en: 'Primacy SUV tyre 225/65 R17',
    rw: 'Ipine 225/65 R17',
    brand: 'Michelin',
    oem: '225/65 R17 102H',
  }, // TODO(native-review)
  {
    key: 'bridgestone-265-65-17',
    top: 'tyres-wheels',
    sub: 'tyres',
    en: 'Dueler H/T tyre 265/65 R17',
    rw: 'Ipine 265/65 R17',
    brand: 'Bridgestone',
    oem: '265/65 R17 112S',
  }, // TODO(native-review)
  {
    key: 'bridgestone-165-70-14',
    top: 'tyres-wheels',
    sub: 'tyres',
    en: 'Ecopia tyre 165/70 R14',
    rw: 'Ipine 165/70 R14',
    brand: 'Bridgestone',
    oem: '165/70 R14 81T',
  }, // TODO(native-review)
  // batteries
  {
    key: 'exide-eb620',
    top: 'batteries',
    sub: 'car-batteries',
    en: 'Car battery 62 Ah',
    rw: "Ibateri y'imodoka 62 Ah",
    brand: 'Exide',
    oem: 'EB620',
  }, // TODO(native-review)
  {
    key: 'exide-eb740',
    top: 'batteries',
    sub: 'car-batteries',
    en: 'Car battery 74 Ah',
    rw: "Ibateri y'imodoka 74 Ah",
    brand: 'Exide',
    oem: 'EB740',
  }, // TODO(native-review)
  {
    key: 'exide-ea770',
    top: 'batteries',
    sub: 'car-batteries',
    en: 'Car battery 77 Ah',
    rw: "Ibateri y'imodoka 77 Ah",
    brand: 'Exide',
    oem: 'EA770',
  }, // TODO(native-review)
  {
    key: 'yuasa-ns70',
    top: 'batteries',
    sub: 'car-batteries',
    en: 'Car battery 65 Ah, NS70',
    brand: 'Yuasa',
    oem: 'NS70',
  },
]

export function catalogEntryId(key: string): ID {
  return `pce-${key}`
}

/** key -> entry, for part specs. */
export function buildPartCatalogIndex(): Map<string, PartCatalogEntry> {
  const index = new Map<string, PartCatalogEntry>()
  for (const row of ROWS) {
    const name: PartCatalogEntry['name'] = row.rw ? { en: row.en, rw: row.rw } : { en: row.en }
    index.set(row.key, {
      id: catalogEntryId(row.key),
      categoryId: topCategoryId(row.top),
      subcategoryId: subCategoryId(row.top, row.sub),
      name,
      brand: row.brand,
      oemNumber: row.oem,
    })
  }
  return index
}

export function buildPartCatalog(): PartCatalogEntry[] {
  return Array.from(buildPartCatalogIndex().values())
}
