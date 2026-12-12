import type { Province } from '@/types'

/**
 * Rwanda's 30 districts by province, for the district selector in the top nav.
 * District names are proper nouns and are not translated; province names come from the
 * dictionaries (core key enums.province.<key>). Slugs match Location.districtSlug.
 */
export interface DistrictOption {
  slug: string
  name: string
}

export interface ProvinceDistricts {
  province: Province
  districts: DistrictOption[]
}

const district = (name: string): DistrictOption => ({ slug: name.toLowerCase(), name })

export const DISTRICTS_BY_PROVINCE: ProvinceDistricts[] = [
  {
    province: 'kigali',
    districts: ['Gasabo', 'Kicukiro', 'Nyarugenge'].map(district),
  },
  {
    province: 'northern',
    districts: ['Burera', 'Gakenke', 'Gicumbi', 'Musanze', 'Rulindo'].map(district),
  },
  {
    province: 'southern',
    districts: [
      'Gisagara',
      'Huye',
      'Kamonyi',
      'Muhanga',
      'Nyamagabe',
      'Nyanza',
      'Nyaruguru',
      'Ruhango',
    ].map(district),
  },
  {
    province: 'eastern',
    districts: ['Bugesera', 'Gatsibo', 'Kayonza', 'Kirehe', 'Ngoma', 'Nyagatare', 'Rwamagana'].map(
      district,
    ),
  },
  {
    province: 'western',
    districts: ['Karongi', 'Ngororero', 'Nyabihu', 'Nyamasheke', 'Rubavu', 'Rusizi', 'Rutsiro'].map(
      district,
    ),
  },
]

export const ALL_DISTRICTS: DistrictOption[] = DISTRICTS_BY_PROVINCE.flatMap((p) => p.districts)

const BY_SLUG = new Map(ALL_DISTRICTS.map((d) => [d.slug, d]))

/** "gasabo" → "Gasabo"; undefined for an unknown slug */
export function districtNameOf(slug: string | null | undefined): string | undefined {
  return slug ? BY_SLUG.get(slug)?.name : undefined
}
