import { z } from 'zod'
import {
  carFacets,
  carPriceHistogram,
  compareNewest,
  countCars,
  isFeaturedAt,
  isPublicListing,
  searchCars,
} from '@/lib/listing-query'
import { toRwfMinor } from '@/lib/money'
import type {
  ApiResponse,
  CarFacets,
  CarListing,
  CarSearchParams,
  Currency,
  Paginated,
  PriceHistogram,
} from '@/types'
import { call, fail, ok, paged, parseInput } from './api'
import { dbIndex, getDb, queryContext, type Db } from './db'
import { carSearchSchema, currencySchema, idSchema, limitSchema, slugSchema } from './schemas'
import { getActor } from './session'
import type { CarView } from './types'
import { canSeeListing, toCarView } from './views'

/**
 * Cars (public side). Search, counts, facets and the histogram list `published` cars only and
 * never include private fields. get() also opens sold cars, and any status for the owner, their
 * business team and staff (who also receive vinPrivate and plateNumberPrivate).
 */

/** GET /api/v1/cars — filtered, sorted, 24 per page; meta { page, pageSize, total }. */
export function search(params: CarSearchParams = {}): Promise<Paginated<CarView>> {
  return call('cars.search', async () => {
    const input = parseInput(carSearchSchema, params)
    const db = await getDb()
    const ctx = queryContext(db)
    const actor = getActor(db)
    const page = searchCars(db.cars, input, ctx)
    return paged({
      data: page.data.map((car) => toCarView(car, db, actor, ctx.now)),
      meta: page.meta,
    })
  })
}

/** GET /api/v1/cars/count — number of matches (live "Show 128 cars"). */
export function count(params: CarSearchParams = {}): Promise<ApiResponse<number>> {
  return call('cars.count', async () => {
    const input = parseInput(carSearchSchema, params)
    const db = await getDb()
    return ok(countCars(db.cars, input, queryContext(db)))
  })
}

/** GET /api/v1/cars/facets — filter counts (each dimension ignores its own filter). */
export function facets(params: CarSearchParams = {}): Promise<ApiResponse<CarFacets>> {
  return call('cars.facets', async () => {
    const input = parseInput(carSearchSchema, params)
    const db = await getDb()
    return ok(carFacets(db.cars, input, queryContext(db)))
  })
}

/** GET /api/v1/cars/price-histogram?currency= — prices matching every filter except price. */
export function priceHistogram(
  params: CarSearchParams = {},
  currency: Currency = 'RWF',
): Promise<ApiResponse<PriceHistogram>> {
  return call('cars.priceHistogram', async () => {
    const input = parseInput(carSearchSchema, params)
    const cur = parseInput(currencySchema, currency)
    const db = await getDb()
    return ok(carPriceHistogram(db.cars, input, cur, queryContext(db)))
  })
}

/** GET /api/v1/cars/:slug — detail; 404 when missing or not visible to the caller. */
export function get(slug: string): Promise<ApiResponse<CarView>> {
  return call('cars.get', async () => {
    const value = parseInput(slugSchema, slug)
    const db = await getDb()
    const index = dbIndex(db)
    const car = index.carBySlug.get(value) ?? index.carById.get(value)
    const actor = getActor(db)
    if (!car || !canSeeListing(car, actor)) throw fail.notFound('Car')
    return ok(toCarView(car, db, actor, queryContext(db).now))
  })
}

function published(cars: readonly CarListing[]): CarListing[] {
  return cars.filter(isPublicListing)
}

function nameplateOf(car: CarListing, db: Db): string | undefined {
  const { catalogue } = dbIndex(db)
  const variant = catalogue.variantById.get(car.variantId)
  return variant ? catalogue.modelById.get(variant.modelId)?.slug : undefined
}

/**
 * GET /api/v1/cars/:id/similar — up to `limit` (8) published cars: same nameplate first, then the
 * same body type within ±35% of the price; closest price first.
 */
export function similar(
  id: string,
  options: { limit?: number } = {},
): Promise<ApiResponse<CarView[]>> {
  return call('cars.similar', async () => {
    const carId = parseInput(idSchema, id)
    const limit = parseInput(limitSchema.optional(), options.limit) ?? 8
    const db = await getDb()
    const ctx = queryContext(db)
    const actor = getActor(db)
    const car = dbIndex(db).carById.get(carId)
    if (!car) throw fail.notFound('Car')
    const fx = ctx.fxRwfPerUsd
    const price = toRwfMinor(car.price, fx)
    const plate = nameplateOf(car, db)
    const scored = published(db.cars)
      .filter((other) => other.id !== car.id)
      .map((other) => {
        const otherPrice = toRwfMinor(other.price, fx)
        const samePlate = plate !== undefined && nameplateOf(other, db) === plate
        const sameBody = other.bodyType === car.bodyType
        const priceGap = price > 0 ? Math.abs(otherPrice - price) / price : 1
        return { other, samePlate, sameBody, priceGap }
      })
      .filter((s) => s.samePlate || (s.sameBody && s.priceGap <= 0.35))
      .sort(
        (a, b) =>
          Number(b.samePlate) - Number(a.samePlate) ||
          a.priceGap - b.priceGap ||
          compareNewest(a.other, b.other),
      )
      .slice(0, limit)
    return ok(scored.map((s) => toCarView(s.other, db, actor, ctx.now)))
  })
}

/** GET /api/v1/cars/featured — published cars with featuredUntil in the future, newest first (12 by default). */
export function featured(options: { limit?: number } = {}): Promise<ApiResponse<CarView[]>> {
  return call('cars.featured', async () => {
    const limit = parseInput(limitSchema.optional(), options.limit) ?? 12
    const db = await getDb()
    const ctx = queryContext(db)
    const actor = getActor(db)
    const list = published(db.cars)
      .filter((car) => isFeaturedAt(car, ctx.now))
      .sort(compareNewest)
      .slice(0, limit)
    return ok(list.map((car) => toCarView(car, db, actor, ctx.now)))
  })
}

const newArrivalsSchema = z.object({
  make: z.string().max(80).optional(),
  limit: limitSchema.optional(),
})

/** GET /api/v1/cars?sort=newest&make= — the newest published cars, optionally of one make (slug). */
export function newArrivals(
  options: { make?: string; limit?: number } = {},
): Promise<ApiResponse<CarView[]>> {
  return call('cars.newArrivals', async () => {
    const input = parseInput(newArrivalsSchema, options)
    const db = await getDb()
    const ctx = queryContext(db)
    const actor = getActor(db)
    const page = searchCars(
      db.cars,
      { ...(input.make ? { make: input.make } : {}), sort: 'newest', pageSize: input.limit ?? 12 },
      ctx,
    )
    return ok(page.data.map((car) => toCarView(car, db, actor, ctx.now)))
  })
}

/**
 * GET /api/v1/cars/:id/also-available — the same seller's other published units of the same
 * nameplate (e.g. other RAV4s at the dealer), for the "Also available in" colour swatches.
 */
export function alsoAvailable(id: string): Promise<ApiResponse<CarView[]>> {
  return call('cars.alsoAvailable', async () => {
    const carId = parseInput(idSchema, id)
    const db = await getDb()
    const ctx = queryContext(db)
    const actor = getActor(db)
    const car = dbIndex(db).carById.get(carId)
    if (!car) throw fail.notFound('Car')
    const plate = nameplateOf(car, db)
    const sameSeller = (other: CarListing) =>
      car.businessId
        ? other.businessId === car.businessId
        : other.sellerUserId === car.sellerUserId && !other.businessId
    const list = published(db.cars)
      .filter(
        (other) => other.id !== car.id && sameSeller(other) && nameplateOf(other, db) === plate,
      )
      .sort(compareNewest)
    return ok(list.map((other) => toCarView(other, db, actor, ctx.now)))
  })
}

/** GET /api/v1/cars?ids= — cars by id in the given order; missing or hidden ids are skipped. */
export function byIds(ids: readonly string[]): Promise<ApiResponse<CarView[]>> {
  return call('cars.byIds', async () => {
    const list = parseInput(z.array(idSchema).max(100), ids)
    const db = await getDb()
    const ctx = queryContext(db)
    const actor = getActor(db)
    const index = dbIndex(db)
    const out: CarView[] = []
    for (const id of list) {
      const car = index.carById.get(id)
      if (car && canSeeListing(car, actor)) out.push(toCarView(car, db, actor, ctx.now))
    }
    return ok(out)
  })
}

/** Full catalogue summaries for the home tiles. Avoid paging through every public listing. */
export function bodyGroups() {
  return call('cars.bodyGroups', async () => {
    const db = await getDb()
    const groups = new Map<CarListing['bodyType'], CarListing[]>()
    for (const car of published(db.cars)) {
      const list = groups.get(car.bodyType) ?? []
      list.push(car)
      groups.set(car.bodyType, list)
    }
    return ok(
      [...groups.entries()]
        .map(([body, list]) => {
          const cover = list.filter((c) => c.media.length).sort(compareNewest)[0]
          const from = list
            .map((c) => c.price)
            .filter((p) => p.currency === 'RWF')
            .sort((a, b) => a.amountMinor - b.amountMinor)[0]
          return { body, count: list.length, media: cover?.media ?? [], from }
        })
        .sort((a, b) => b.count - a.count),
    )
  })
}
