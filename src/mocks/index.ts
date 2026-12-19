/**
 * Seed entry point. Only src/services may import this module (ESLint enforces it), and the
 * services load it lazily so the seed stays out of the first route's JavaScript.
 *
 * createSeed() is pure and deterministic: a seeded PRNG (createRng('autocross-seed-v1'), one fork
 * per area), timestamps counted back from DEMO_NOW, no Math.random and no Date.now. See
 * docs/SEED.md for the counts, the demo accounts and the key listings.
 */
import { createRng } from '@/lib/prng'
import type { SeedDb } from '@/types'
import {
  buildFavorites,
  buildPromotions,
  buildRecentlyViewed,
  buildReports,
  buildSavedSearches,
  buildVerificationCases,
} from './activity'
import { applyTotals, buildDailyStats } from './activity-stats'
import { buildAuditLogs } from './audit'
import { buildBusinesses, buildMembers } from './businesses'
import { buildCars } from './cars'
import { buildEnquiries } from './enquiries'
import { IMAGE_CREDITS } from './image-credits'
import { IMAGE_MANIFEST } from './image-manifest'
import { buildLocations } from './locations'
import { carMedia, partMedia } from './media'
import { buildNotifications } from './notifications'
import { buildPartCatalog } from './part-catalog'
import { buildPartCategories } from './part-categories'
import { buildParts } from './parts'
import { buildReviews } from './reviews'
import { buildSettings } from './settings'
import { buildUsers } from './users'
import { buildVehicles } from './vehicles'

export const SEED_NAME = 'autocross-seed-v1'

// The small fixture keeps the original moderation and account scenarios reproducible.
export function createSeed(publishedPerCatalogue = 0): SeedDb {
  const root = createRng(SEED_NAME)

  const locations = buildLocations()
  const { makes, models, variants } = buildVehicles()
  const users = buildUsers()
  const businesses = buildBusinesses()
  const members = buildMembers()
  const partCategories = buildPartCategories()
  const partCatalog = buildPartCatalog()
  const reviews = buildReviews()

  // listings, then the counters that come from the daily stats
  const baseCars = buildCars(root.fork('cars'), publishedPerCatalogue)
  const baseParts = buildParts(root.fork('parts'), publishedPerCatalogue)
  const { stats, totals } = buildDailyStats(root.fork('stats'), baseCars, baseParts)

  // photos come from the manifest, which the image pipeline regenerates: read it here, per call
  const manifest = IMAGE_MANIFEST
  const modelOfVariant = new Map(variants.map((v) => [v.id, v.modelId]))
  const cars = applyTotals(baseCars, totals).map((car) => ({
    ...car,
    media: carMedia(car, modelOfVariant.get(car.variantId) ?? '', manifest),
  }))
  const parts = applyTotals(baseParts, totals).map((part, index) => ({
    ...part,
    media: partMedia(part, index, manifest),
  }))

  const enquiries = buildEnquiries(root.fork('enquiries'), cars, parts, totals)
  const reports = buildReports(cars, parts)
  const verificationCases = buildVerificationCases(businesses, users)
  const promotions = buildPromotions(cars, parts)
  const favorites = buildFavorites(cars, parts)
  const recentlyViewed = buildRecentlyViewed(cars, parts)
  const savedSearchSeed = buildSavedSearches(cars, parts)
  const auditLogs = buildAuditLogs({
    cars,
    parts,
    reports,
    cases: verificationCases,
    promotions,
    reviews,
  })
  const notifications = buildNotifications({
    cars,
    parts,
    enquiries,
    reports,
    cases: verificationCases,
    promotions,
    businesses,
    savedSearches: savedSearchSeed,
    searches: savedSearchSeed.searches,
  })

  return {
    locations,
    makes,
    models,
    variants,
    users,
    businesses,
    members,
    partCategories,
    partCatalog,
    cars,
    parts,
    enquiries,
    reports,
    verificationCases,
    reviews,
    promotions,
    savedSearches: savedSearchSeed.searches,
    notifications,
    auditLogs,
    dailyStats: stats,
    favorites,
    recentlyViewed,
    settings: buildSettings(),
    imageCredits: [...IMAGE_CREDITS],
  }
}

export function createMarketplaceSeed() {
  return createSeed(500)
}
