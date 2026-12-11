/**
 * Seed entry point. Only src/services may import this module (ESLint enforces it), and the
 * services load it lazily so the seed stays out of the first route's JavaScript.
 *
 * Phase 1 stub: the seed-data workstream replaces this with the full deterministic dataset.
 */
import type { SeedDb } from '@/types'
import { IMAGE_CREDITS } from './image-credits'

export function createSeed(): SeedDb {
  return {
    locations: [],
    makes: [],
    models: [],
    variants: [],
    users: [],
    businesses: [],
    members: [],
    partCategories: [],
    partCatalog: [],
    cars: [],
    parts: [],
    enquiries: [],
    reports: [],
    verificationCases: [],
    reviews: [],
    promotions: [],
    savedSearches: [],
    notifications: [],
    auditLogs: [],
    dailyStats: [],
    favorites: [],
    recentlyViewed: [],
    settings: {
      moderationMode: 'all_listings',
      listingExpiryDays: 60,
      staleStockDays: 7,
      fxRwfPerUsd: 1450,
      termsVersion: '2026-11',
    },
    imageCredits: IMAGE_CREDITS,
  }
}
