import { yearSpan } from '@/lib/catalogue'
import { nowMs } from '@/lib/clock'
import { kigaliDateKey } from '@/lib/dates'
import { isPublicListing } from '@/lib/listing-query'
import type { ApiResponse, ID, VehicleMake, VehicleModel, VehicleVariant } from '@/types'
import { call, fail, ok, parseInput } from './api'
import { dbIndex, getDb, type Db } from './db'
import { idSchema } from './schemas'
import type { MakeOption, ModelOption } from './types'

/**
 * Vehicle catalogue for selectors (make → model generation → year → engine), the search parser
 * and labels. Counts are published cars.
 */

function publishedCountsByModel(db: Db): Map<ID, number> {
  const { catalogue } = dbIndex(db)
  const counts = new Map<ID, number>()
  for (const car of db.cars) {
    if (!isPublicListing(car)) continue
    const modelId = catalogue.variantById.get(car.variantId)?.modelId
    if (modelId) counts.set(modelId, (counts.get(modelId) ?? 0) + 1)
  }
  return counts
}

function resolveMake(db: Db, idOrSlug: string): VehicleMake | undefined {
  const { catalogue } = dbIndex(db)
  return catalogue.makeById.get(idOrSlug) ?? catalogue.makeBySlug.get(idOrSlug)
}

/** GET /api/v1/vehicles/makes — every make A–Z with its published-car count. */
export function makes(options: { withListingsOnly?: boolean } = {}): Promise<ApiResponse<MakeOption[]>> {
  return call('vehicles.makes', async () => {
    const db = await getDb()
    const counts = publishedCountsByModel(db)
    const byMake = new Map<ID, number>()
    for (const model of db.models) {
      byMake.set(model.makeId, (byMake.get(model.makeId) ?? 0) + (counts.get(model.id) ?? 0))
    }
    const list = db.makes
      .map((make) => ({ id: make.id, name: make.name, slug: make.slug, count: byMake.get(make.id) ?? 0 }))
      .filter((make) => !options.withListingsOnly || make.count > 0)
      .sort((a, b) => a.name.localeCompare(b.name, 'en'))
    return ok(list)
  })
}

/** GET /api/v1/vehicles/makes/:makeId/models — generations of a make (id or slug), by name then start year. */
export function models(makeId: string): Promise<ApiResponse<ModelOption[]>> {
  return call('vehicles.models', async () => {
    const value = parseInput(idSchema, makeId)
    const db = await getDb()
    const make = resolveMake(db, value)
    if (!make) throw fail.notFound('Make')
    const counts = publishedCountsByModel(db)
    const list = (dbIndex(db).catalogue.modelsByMake.get(make.id) ?? [])
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, 'en') || a.startYear - b.startYear)
      .map((model) => ({
        ...model,
        label: `${model.name} (${model.generation}, ${yearSpan(model.startYear, model.endYear)})`,
        count: counts.get(model.id) ?? 0,
      }))
    return ok(list)
  })
}

/** GET /api/v1/vehicles/models/:modelId/variants — engines and trims of one generation. */
export function variants(modelId: string): Promise<ApiResponse<VehicleVariant[]>> {
  return call('vehicles.variants', async () => {
    const value = parseInput(idSchema, modelId)
    const db = await getDb()
    const { catalogue } = dbIndex(db)
    if (!catalogue.modelById.has(value)) throw fail.notFound('Model')
    const list = (catalogue.variantsByModel.get(value) ?? [])
      .slice()
      .sort((a, b) => (a.engineCc ?? 0) - (b.engineCc ?? 0) || a.trim.localeCompare(b.trim, 'en'))
    return ok(list)
  })
}

/** Production years of a generation, newest first (open-ended generations run to this year). */
export function generationYears(model: VehicleModel, currentYear: number): number[] {
  const last = Math.min(model.endYear ?? currentYear, currentYear)
  const out: number[] = []
  for (let year = last; year >= model.startYear; year--) out.push(year)
  return out
}

/** GET /api/v1/vehicles/models/:modelId/years — newest first. */
export function years(modelId: string): Promise<ApiResponse<number[]>> {
  return call('vehicles.years', async () => {
    const value = parseInput(idSchema, modelId)
    const db = await getDb()
    const model = dbIndex(db).catalogue.modelById.get(value)
    if (!model) throw fail.notFound('Model')
    const currentYear = Number(kigaliDateKey(nowMs()).slice(0, 4))
    return ok(generationYears(model, currentYear))
  })
}

export interface VehicleCatalogueData {
  makes: VehicleMake[]
  models: VehicleModel[]
  variants: VehicleVariant[]
}

/** GET /api/v1/vehicles/catalogue — the flat catalogue (selectors, parser, labels). */
export function catalogue(): Promise<ApiResponse<VehicleCatalogueData>> {
  return call('vehicles.catalogue', async () => {
    const db = await getDb()
    return ok({ makes: db.makes.slice(), models: db.models.slice(), variants: db.variants.slice() })
  })
}

