import type { ID, VehicleMake, VehicleModel, VehicleVariant } from '@/types'

/**
 * Vehicle catalogue lookups shared by fitment matching, the search parser and the listing queries.
 * Pure: no React, no services. Build the index once per catalogue (it is memoised per input object).
 */

export interface VehicleCatalogue {
  makes: readonly VehicleMake[]
  models: readonly VehicleModel[]
  variants: readonly VehicleVariant[]
}

export interface CatalogueIndex extends VehicleCatalogue {
  makeById: Map<ID, VehicleMake>
  makeBySlug: Map<string, VehicleMake>
  modelById: Map<ID, VehicleModel>
  variantById: Map<ID, VehicleVariant>
  /** make id → its model generations */
  modelsByMake: Map<ID, VehicleModel[]>
  /** model (generation) id → its variants */
  variantsByModel: Map<ID, VehicleVariant[]>
  /** nameplate slug ("rav4") → every generation of that nameplate, oldest first */
  generationsBySlug: Map<string, VehicleModel[]>
}

export interface ResolvedVehicle {
  make: VehicleMake
  model: VehicleModel
  variant: VehicleVariant
}

const indexCache = new WeakMap<VehicleCatalogue, CatalogueIndex>()

function push<K, V>(map: Map<K, V[]>, key: K, value: V) {
  const list = map.get(key)
  if (list) list.push(value)
  else map.set(key, [value])
}

/** Builds (or returns the memoised) lookup maps for a catalogue. */
export function indexCatalogue(catalogue: VehicleCatalogue): CatalogueIndex {
  const cached = indexCache.get(catalogue)
  if (cached) return cached
  const index: CatalogueIndex = {
    makes: catalogue.makes,
    models: catalogue.models,
    variants: catalogue.variants,
    makeById: new Map(catalogue.makes.map((m) => [m.id, m])),
    makeBySlug: new Map(catalogue.makes.map((m) => [m.slug, m])),
    modelById: new Map(catalogue.models.map((m) => [m.id, m])),
    variantById: new Map(catalogue.variants.map((v) => [v.id, v])),
    modelsByMake: new Map(),
    variantsByModel: new Map(),
    generationsBySlug: new Map(),
  }
  for (const model of catalogue.models) {
    push(index.modelsByMake, model.makeId, model)
    push(index.generationsBySlug, model.slug, model)
  }
  for (const list of index.generationsBySlug.values()) list.sort((a, b) => a.startYear - b.startYear)
  for (const variant of catalogue.variants) push(index.variantsByModel, variant.modelId, variant)
  indexCache.set(catalogue, index)
  return index
}

/** variant id → { make, model, variant }, or null when any link is missing. */
export function resolveVariant(index: CatalogueIndex, variantId: ID): ResolvedVehicle | null {
  const variant = index.variantById.get(variantId)
  if (!variant) return null
  const model = index.modelById.get(variant.modelId)
  if (!model) return null
  const make = index.makeById.get(model.makeId)
  if (!make) return null
  return { make, model, variant }
}

/** Engine size as people say it: 2755 cc → 2.8, 2494 cc → 2.5. null for battery-electric. */
export function engineLitres(engineCc: number | null | undefined): number | null {
  if (engineCc === null || engineCc === undefined || engineCc <= 0) return null
  return Math.round(engineCc / 100) / 10
}

/** cc bounds that round to the given litres: 2.8 → [2750, 2849]. */
export function litresToCcRange(litres: number): { ccMin: number; ccMax: number } {
  const centre = Math.round(litres * 10) * 100
  return { ccMin: centre - 50, ccMax: centre + 49 }
}

/** "2018–2023", "2018–" while still in production. */
export function yearSpan(startYear: number, endYear: number | null): string {
  return endYear === null ? `${startYear}–` : `${startYear}–${endYear}`
}

/** Does a generation cover the given year (open-ended generations run to the end of time)? */
export function generationCoversYear(model: VehicleModel, year: number): boolean {
  return year >= model.startYear && (model.endYear === null || year <= model.endYear)
}
