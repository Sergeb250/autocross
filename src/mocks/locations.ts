/**
 * Locations: all 30 districts of Rwanda in the 5 provinces, plus the sectors the demo data uses
 * (Kigali sectors and one main sector for each of the other districts that hold listings).
 */
import { slugify } from '@/lib/utils'
import type { ID, Location, Province } from '@/types'

const DISTRICTS: Record<Province, string[]> = {
  kigali: ['Gasabo', 'Kicukiro', 'Nyarugenge'],
  northern: ['Burera', 'Gakenke', 'Gicumbi', 'Musanze', 'Rulindo'],
  southern: [
    'Gisagara',
    'Huye',
    'Kamonyi',
    'Muhanga',
    'Nyamagabe',
    'Nyanza',
    'Nyaruguru',
    'Ruhango',
  ],
  eastern: ['Bugesera', 'Gatsibo', 'Kayonza', 'Kirehe', 'Ngoma', 'Nyagatare', 'Rwamagana'],
  western: ['Karongi', 'Ngororero', 'Nyabihu', 'Nyamasheke', 'Rubavu', 'Rusizi', 'Rutsiro'],
}

/** district -> sectors that appear in the demo data */
const SECTORS: Record<string, string[]> = {
  Gasabo: ['Remera', 'Kimihurura', 'Kacyiru', 'Kimironko', 'Gisozi', 'Kinyinya'],
  Kicukiro: ['Kicukiro', 'Niboye', 'Gikondo', 'Kanombe', 'Kagarama', 'Gatenga'],
  Nyarugenge: ['Nyarugenge', 'Muhima', 'Nyamirambo', 'Kimisagara', 'Gitega'],
  Musanze: ['Muhoza'],
  Rubavu: ['Gisenyi'],
  Huye: ['Ngoma'],
  Rwamagana: ['Kigabiro'],
  Nyagatare: ['Nyagatare'],
  Rusizi: ['Kamembe'],
  Muhanga: ['Nyamabuye'],
}

/** "loc-gasabo" */
export function districtLocationId(district: string): ID {
  return `loc-${slugify(district)}`
}

/** "loc-gasabo-remera" */
export function sectorLocationId(district: string, sector: string): ID {
  return `loc-${slugify(district)}-${slugify(sector)}`
}

export function buildLocations(): Location[] {
  const rows: Location[] = []
  for (const province of Object.keys(DISTRICTS) as Province[]) {
    for (const district of DISTRICTS[province]) {
      const districtSlug = slugify(district)
      rows.push({
        id: districtLocationId(district),
        province,
        district,
        districtSlug,
        displayName: district,
      })
      for (const sector of SECTORS[district] ?? []) {
        rows.push({
          id: sectorLocationId(district, sector),
          province,
          district,
          districtSlug,
          sector,
          displayName: `${sector}, ${district}`,
        })
      }
    }
  }
  return rows
}
