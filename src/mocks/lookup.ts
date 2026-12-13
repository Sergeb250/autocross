/** Small lookups shared by the activity modules: model of a variant, listing labels, find helpers. */
import type { CarListing, ID, PartListing } from '@/types'
import { BIZ, type BizKey } from './ids'
import { MODEL_SPECS, type ModelSpec } from './vehicles'

/** The model spec of a variant id "var-<modelId>-<key>". */
export function specOfVariant(variantId: ID): ModelSpec {
  const spec = MODEL_SPECS.find((m) => variantId.startsWith(`var-${m.id}-`))
  if (!spec) throw new Error(`No model for variant ${variantId}`)
  return spec
}

export function modelIdOfVariant(variantId: ID): ID {
  return specOfVariant(variantId).id
}

/** "Toyota RAV4 2019": the title used in notifications and the audit log. */
export function carLabel(car: CarListing): string {
  const spec = specOfVariant(car.variantId)
  return `${spec.make} ${spec.name} ${car.year}`
}

/** "Front brake disc (Brembo)" */
export function partLabel(part: PartListing): string {
  return `${part.name.en} (${part.brand})`
}

export function findCar(cars: CarListing[], predicate: (car: CarListing) => boolean): CarListing {
  const car = cars.find(predicate)
  if (!car) throw new Error('Seed lookup failed: car')
  return car
}

export function findPart(parts: PartListing[], biz: BizKey | undefined, oem: string): PartListing {
  const part = parts.find(
    (p) => p.businessId === (biz ? BIZ[biz] : undefined) && p.oemNumber === oem,
  )
  if (!part) throw new Error(`Seed lookup failed: part ${oem}`)
  return part
}
