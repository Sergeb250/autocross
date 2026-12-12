import { isPublicListing } from '@/lib/listing-query'
import { PROVINCES, type ApiResponse, type Location } from '@/types'
import { call, ok } from './api'
import { dbIndex, getDb } from './db'
import type { DistrictOption } from './types'

/** GET /api/v1/locations — every district and sector row (displayName "Remera, Gasabo"). */
export function list(): Promise<ApiResponse<Location[]>> {
  return call('locations.list', async () => {
    const db = await getDb()
    return ok(db.locations.slice())
  })
}

/** GET /api/v1/locations/districts — the districts by province, with published car and part counts. */
export function districts(): Promise<ApiResponse<DistrictOption[]>> {
  return call('locations.districts', async () => {
    const db = await getDb()
    const { locationById } = dbIndex(db)
    const options = new Map<string, DistrictOption>()
    for (const location of db.locations) {
      if (!options.has(location.districtSlug)) {
        options.set(location.districtSlug, {
          slug: location.districtSlug,
          name: location.district,
          province: location.province,
          cars: 0,
          parts: 0,
        })
      }
    }
    for (const car of db.cars) {
      if (!isPublicListing(car)) continue
      const slug = locationById.get(car.locationId)?.districtSlug
      const option = slug ? options.get(slug) : undefined
      if (option) option.cars += 1
    }
    for (const part of db.parts) {
      if (!isPublicListing(part)) continue
      const slug = locationById.get(part.pickupLocationId)?.districtSlug
      const option = slug ? options.get(slug) : undefined
      if (option) option.parts += 1
    }
    const order = (province: Location['province']) => PROVINCES.indexOf(province)
    const listOut = Array.from(options.values()).sort(
      (a, b) => order(a.province) - order(b.province) || a.name.localeCompare(b.name, 'en'),
    )
    return ok(listOut)
  })
}
