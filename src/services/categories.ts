import { categoryTree, countPartsByCategory, isPublicListing } from '@/lib/listing-query'
import type { ApiResponse, CategoryFacet } from '@/types'
import { call, ok } from './api'
import { getDb } from './db'

/** GET /api/v1/part-categories — the category tree (top level in seed order) with published-part counts. */
export function partCategories(): Promise<ApiResponse<CategoryFacet[]>> {
  return call('categories.partCategories', async () => {
    const db = await getDb()
    const counts = countPartsByCategory(db.parts.filter(isPublicListing))
    return ok(categoryTree(db.partCategories, counts))
  })
}
