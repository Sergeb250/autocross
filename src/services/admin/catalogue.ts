import { z } from 'zod'
import { yearSpan } from '@/lib/catalogue'
import { nowIso } from '@/lib/clock'
import { normalizePartNumber } from '@/lib/search-parser'
import { slugify } from '@/lib/utils'
import {
  BODY_TYPES,
  DRIVES,
  FUELS,
  TRANSMISSIONS,
  type ApiResponse,
  type AuditTargetType,
  type ID,
  type PartCatalogEntry,
  type PartCategory,
  type VehicleMake,
  type VehicleModel,
  type VehicleVariant,
} from '@/types'
import { call, fail, ok, parseInput } from '../api'
import { dbIndex, write, type Db } from '../db'
import { auditEntry } from '../records'
import { idSchema } from '../schemas'
import type { SignedInActor } from '../session'
import { fold, matchesQuery, staffContext } from './shared'
import type {
  AdminMakeRow,
  AdminModelRow,
  AdminPartCatalogRow,
  AdminPartCategoryRow,
  AdminVariantRow,
} from './types'

/**
 * Catalogue (BRIEF §9 /admin "Catalogue"): admin only (section "catalogue"). Makes → model
 * generations → variants; part categories with English and Kinyarwanda names; the parts
 * catalogue (brand + OEM number). Create and update only (records in use are never deleted);
 * writes need the 'catalogue.edit' capability.
 * Slugs must be unique (conflict, details.reason 'slug_taken'). Audits catalogue.created /
 * catalogue.updated. Every save returns the stored record.
 */

const slugField = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, digits and dashes.')
const nameField = z.string().trim().min(1).max(80)
const yearField = z.number().int().min(1950).max(2100)

function publishedCarsByModel(db: Db): Map<ID, number> {
  const { catalogue } = dbIndex(db)
  const counts = new Map<ID, number>()
  for (const car of db.cars) {
    if (car.status !== 'published') continue
    const variant = catalogue.variantById.get(car.variantId)
    if (!variant) continue
    counts.set(variant.modelId, (counts.get(variant.modelId) ?? 0) + 1)
    counts.set(car.variantId, (counts.get(car.variantId) ?? 0) + 1)
  }
  return counts
}

function audit(
  actor: SignedInActor,
  created: boolean,
  targetType: AuditTargetType,
  targetId: ID,
  meta: Record<string, string>,
) {
  return auditEntry({
    actorUserId: actor.userId,
    action: created ? 'catalogue.created' : 'catalogue.updated',
    targetType,
    targetId,
    meta,
    at: nowIso(),
  })
}

function uniqueId(base: string, taken: (id: string) => boolean): string {
  if (!taken(base)) return base
  let n = 2
  while (taken(`${base}-${n}`)) n += 1
  return `${base}-${n}`
}

function slugTaken(): never {
  throw fail.conflict('This slug is already used.', { reason: 'slug_taken' })
}

// ---- makes -----------------------------------------------------------------------------------

/** GET /api/v1/admin/catalogue/makes — every make A–Z with its model generations and published cars. */
export function makes(): Promise<ApiResponse<AdminMakeRow[]>> {
  return call('admin.catalogue.makes', async () => {
    const { db } = await staffContext('catalogue')
    const counts = publishedCarsByModel(db)
    const rows = db.makes
      .map((make) => {
        const models = db.models.filter((m) => m.makeId === make.id)
        return {
          ...make,
          models: models.length,
          publishedCars: models.reduce((sum, m) => sum + (counts.get(m.id) ?? 0), 0),
        }
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'en'))
    return ok(rows)
  })
}

const makeSchema = z.object({ name: nameField, slug: slugField.optional() })
export interface MakeInput {
  name: string
  /** derived from the name when omitted */
  slug?: string
}

function checkMake(db: Db, value: { name: string; slug: string }, selfId?: ID) {
  const clash = db.makes.find(
    (m) => m.id !== selfId && (m.slug === value.slug || fold(m.name) === fold(value.name)),
  )
  if (clash) slugTaken()
}

/** POST /api/v1/admin/catalogue/makes — audit catalogue.created (vehicle_make). */
export function createMake(input: MakeInput): Promise<ApiResponse<VehicleMake>> {
  return call('admin.catalogue.createMake', async () => {
    const value = parseInput(makeSchema, input)
    const { db, actor } = await staffContext('catalogue', 'catalogue.edit')
    const slug = value.slug ?? slugify(value.name)
    if (!slug) throw fail.validation('The name needs letters or digits.')
    checkMake(db, { name: value.name, slug })
    const make: VehicleMake = {
      id: uniqueId(`make-${slug}`, (id) => db.makes.some((m) => m.id === id)),
      name: value.name,
      slug,
    }
    write((w) => {
      w.upsert('makes', make)
      w.appendAudit(audit(actor, true, 'vehicle_make', make.id, { name: make.name, slug }))
    })
    return ok(make)
  })
}

/** PATCH /api/v1/admin/catalogue/makes/:id — audit catalogue.updated (vehicle_make). */
export function updateMake(id: ID, input: Partial<MakeInput>): Promise<ApiResponse<VehicleMake>> {
  return call('admin.catalogue.updateMake', async () => {
    const makeId = parseInput(idSchema, id)
    const value = parseInput(makeSchema.partial(), input)
    const { db, actor } = await staffContext('catalogue', 'catalogue.edit')
    const current = dbIndex(db).catalogue.makeById.get(makeId)
    if (!current) throw fail.notFound('Make')
    const make: VehicleMake = {
      ...current,
      ...(value.name ? { name: value.name } : {}),
      ...(value.slug ? { slug: value.slug } : {}),
    }
    checkMake(db, make, make.id)
    write((w) => {
      w.upsert('makes', make)
      w.appendAudit(
        audit(actor, false, 'vehicle_make', make.id, { name: make.name, slug: make.slug }),
      )
    })
    return ok(make)
  })
}

// ---- models ----------------------------------------------------------------------------------

function modelLabel(model: VehicleModel): string {
  return `${model.name} (${model.generation}, ${yearSpan(model.startYear, model.endYear)})`
}

/** GET /api/v1/admin/catalogue/makes/:makeId/models — generations by name, then start year. */
export function models(makeId: ID): Promise<ApiResponse<AdminModelRow[]>> {
  return call('admin.catalogue.models', async () => {
    const id = parseInput(idSchema, makeId)
    const { db } = await staffContext('catalogue')
    const counts = publishedCarsByModel(db)
    const rows = db.models
      .filter((m) => m.makeId === id)
      .map((m) => ({
        ...m,
        label: modelLabel(m),
        variants: db.variants.filter((v) => v.modelId === m.id).length,
        publishedCars: counts.get(m.id) ?? 0,
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'en') || a.startYear - b.startYear)
    return ok(rows)
  })
}

const modelBase = z.object({
  makeId: idSchema,
  name: nameField,
  /** nameplate slug shared by every generation (D-016) */
  slug: slugField.optional(),
  generation: z.string().trim().min(1).max(40),
  startYear: yearField,
  endYear: yearField.nullable(),
  bodyType: z.enum(BODY_TYPES),
})
const modelSchema = modelBase.refine((v) => v.endYear === null || v.endYear >= v.startYear, {
  message: 'The end year must not be before the start year.',
  path: ['endYear'],
})

export type ModelInput = Omit<z.input<typeof modelBase>, 'slug'> & { slug?: string }

/**
 * A model slug is the nameplate shared by every generation of ONE make (D-016): another make may
 * not use it, and the same make may not repeat a generation code under it.
 */
function checkModel(db: Db, model: VehicleModel) {
  if (!dbIndex(db).catalogue.makeById.has(model.makeId)) throw fail.notFound('Make')
  for (const other of db.models) {
    if (other.id === model.id || other.slug !== model.slug) continue
    if (other.makeId !== model.makeId) slugTaken()
    if (fold(other.generation) === fold(model.generation)) {
      throw fail.conflict('This generation already exists.', { reason: 'duplicate_generation' })
    }
  }
}

/** POST /api/v1/admin/catalogue/models — audit catalogue.created (vehicle_model). */
export function createModel(input: ModelInput): Promise<ApiResponse<VehicleModel>> {
  return call('admin.catalogue.createModel', async () => {
    const value = parseInput(modelSchema, input)
    const { db, actor } = await staffContext('catalogue', 'catalogue.edit')
    const make = dbIndex(db).catalogue.makeById.get(value.makeId)
    if (!make) throw fail.notFound('Make')
    const slug = value.slug ?? slugify(value.name)
    const model: VehicleModel = {
      id: uniqueId(`${make.slug}-${slug}-${slugify(value.generation)}`, (id) =>
        db.models.some((m) => m.id === id),
      ),
      makeId: value.makeId,
      name: value.name,
      slug,
      generation: value.generation,
      startYear: value.startYear,
      endYear: value.endYear,
      bodyType: value.bodyType,
    }
    checkModel(db, model)
    write((w) => {
      w.upsert('models', model)
      w.appendAudit(
        audit(actor, true, 'vehicle_model', model.id, {
          name: model.name,
          generation: model.generation,
        }),
      )
    })
    return ok(model)
  })
}

/** PATCH /api/v1/admin/catalogue/models/:id — audit catalogue.updated (vehicle_model). */
export function updateModel(
  id: ID,
  input: Partial<ModelInput>,
): Promise<ApiResponse<VehicleModel>> {
  return call('admin.catalogue.updateModel', async () => {
    const modelId = parseInput(idSchema, id)
    const { db, actor } = await staffContext('catalogue', 'catalogue.edit')
    const current = dbIndex(db).catalogue.modelById.get(modelId)
    if (!current) throw fail.notFound('Model')
    const value = parseInput(modelSchema, { ...current, ...input })
    const model: VehicleModel = { ...current, ...value, slug: value.slug ?? current.slug }
    checkModel(db, model)
    write((w) => {
      w.upsert('models', model)
      w.appendAudit(
        audit(actor, false, 'vehicle_model', model.id, {
          name: model.name,
          generation: model.generation,
        }),
      )
    })
    return ok(model)
  })
}

// ---- variants --------------------------------------------------------------------------------

/** GET /api/v1/admin/catalogue/models/:modelId/variants — variants by trim. */
export function variants(modelId: ID): Promise<ApiResponse<AdminVariantRow[]>> {
  return call('admin.catalogue.variants', async () => {
    const id = parseInput(idSchema, modelId)
    const { db } = await staffContext('catalogue')
    const counts = publishedCarsByModel(db)
    const rows = db.variants
      .filter((v) => v.modelId === id)
      .map((v) => ({ ...v, publishedCars: counts.get(v.id) ?? 0 }))
      .sort((a, b) => a.trim.localeCompare(b.trim, 'en'))
    return ok(rows)
  })
}

const variantSchema = z.object({
  modelId: idSchema,
  trim: z.string().trim().min(1).max(60),
  engineCode: z.string().trim().min(1).max(20).optional(),
  engineCc: z.number().int().min(500).max(10_000).nullable(),
  batteryKwh: z.number().positive().max(300).optional(),
  fuel: z.enum(FUELS),
  transmission: z.enum(TRANSMISSIONS),
  drive: z.enum(DRIVES),
  hp: z.number().int().min(30).max(2000).optional(),
  cylinders: z.number().int().min(1).max(16).optional(),
})
export type VariantInput = z.input<typeof variantSchema>

/** A trim is unique inside its model generation. */
function checkVariant(db: Db, variant: VehicleVariant) {
  if (!dbIndex(db).catalogue.modelById.has(variant.modelId)) throw fail.notFound('Model')
  if (
    db.variants.some(
      (v) =>
        v.id !== variant.id && v.modelId === variant.modelId && fold(v.trim) === fold(variant.trim),
    )
  ) {
    throw fail.conflict('This trim already exists for the model.', { reason: 'slug_taken' })
  }
}

/** POST /api/v1/admin/catalogue/variants — audit catalogue.created (vehicle_variant). */
export function createVariant(input: VariantInput): Promise<ApiResponse<VehicleVariant>> {
  return call('admin.catalogue.createVariant', async () => {
    const value = parseInput(variantSchema, input)
    const { db, actor } = await staffContext('catalogue', 'catalogue.edit')
    const variant: VehicleVariant = {
      ...value,
      id: uniqueId(`var-${value.modelId}-${slugify(value.trim)}`, (id) =>
        db.variants.some((v) => v.id === id),
      ),
    }
    checkVariant(db, variant)
    write((w) => {
      w.upsert('variants', variant)
      w.appendAudit(audit(actor, true, 'vehicle_variant', variant.id, { trim: variant.trim }))
    })
    return ok(variant)
  })
}

/** PATCH /api/v1/admin/catalogue/variants/:id — audit catalogue.updated (vehicle_variant). */
export function updateVariant(
  id: ID,
  input: Partial<VariantInput>,
): Promise<ApiResponse<VehicleVariant>> {
  return call('admin.catalogue.updateVariant', async () => {
    const variantId = parseInput(idSchema, id)
    const { db, actor } = await staffContext('catalogue', 'catalogue.edit')
    const current = dbIndex(db).catalogue.variantById.get(variantId)
    if (!current) throw fail.notFound('Variant')
    const value = parseInput(variantSchema, { ...current, ...input })
    const variant: VehicleVariant = { ...value, id: current.id }
    checkVariant(db, variant)
    write((w) => {
      w.upsert('variants', variant)
      w.appendAudit(audit(actor, false, 'vehicle_variant', variant.id, { trim: variant.trim }))
    })
    return ok(variant)
  })
}

// ---- part categories -------------------------------------------------------------------------

/** GET /api/v1/admin/catalogue/part-categories — flat tree order (each top level, then its subcategories). */
export function partCategories(): Promise<ApiResponse<AdminPartCategoryRow[]>> {
  return call('admin.catalogue.partCategories', async () => {
    const { db } = await staffContext('catalogue')
    const counts = new Map<ID, number>()
    for (const part of db.parts) {
      if (part.status !== 'published') continue
      counts.set(part.categoryId, (counts.get(part.categoryId) ?? 0) + 1)
      if (part.subcategoryId)
        counts.set(part.subcategoryId, (counts.get(part.subcategoryId) ?? 0) + 1)
    }
    const rows: AdminPartCategoryRow[] = []
    for (const top of db.partCategories.filter((c) => c.parentId === null)) {
      const children = db.partCategories.filter((c) => c.parentId === top.id)
      rows.push({
        ...top,
        depth: 0,
        children: children.length,
        publishedParts: counts.get(top.id) ?? 0,
      })
      for (const child of children) {
        rows.push({ ...child, depth: 1, children: 0, publishedParts: counts.get(child.id) ?? 0 })
      }
    }
    return ok(rows)
  })
}

const categorySchema = z.object({
  parentId: idSchema.nullable(),
  slug: slugField.optional(),
  name: z.object({ en: nameField, rw: nameField }),
  icon: z.string().trim().min(1).max(40).optional(),
})
export interface PartCategoryInput {
  /** null for a top-level category; otherwise a top-level category id (two levels) */
  parentId: ID | null
  slug?: string
  name: { en: string; rw: string }
  icon?: string
}

function checkCategory(db: Db, category: PartCategory) {
  if (category.parentId !== null) {
    const parent = dbIndex(db).categoryById.get(category.parentId)
    if (!parent) throw fail.notFound('Parent category')
    if (parent.parentId !== null || parent.id === category.id) {
      throw fail.validation('Categories have two levels only.', { reason: 'nesting' })
    }
  }
  if (db.partCategories.some((c) => c.id !== category.id && c.slug === category.slug)) slugTaken()
}

/** POST /api/v1/admin/catalogue/part-categories — audit catalogue.created (part_category). */
export function createPartCategory(input: PartCategoryInput): Promise<ApiResponse<PartCategory>> {
  return call('admin.catalogue.createPartCategory', async () => {
    const value = parseInput(categorySchema, input)
    const { db, actor } = await staffContext('catalogue', 'catalogue.edit')
    const slug = value.slug ?? slugify(value.name.en)
    const parent = value.parentId ? dbIndex(db).categoryById.get(value.parentId) : undefined
    const category: PartCategory = {
      id: uniqueId(parent ? `${parent.id}-${slug}` : `cat-${slug}`, (id) =>
        db.partCategories.some((c) => c.id === id),
      ),
      parentId: value.parentId,
      slug,
      name: value.name,
      ...(value.icon ? { icon: value.icon } : {}),
    }
    checkCategory(db, category)
    write((w) => {
      w.upsert('partCategories', category)
      w.appendAudit(
        audit(actor, true, 'part_category', category.id, {
          slug,
          en: value.name.en,
          rw: value.name.rw,
        }),
      )
    })
    return ok(category)
  })
}

/** PATCH /api/v1/admin/catalogue/part-categories/:id — audit catalogue.updated (part_category). */
export function updatePartCategory(
  id: ID,
  input: Partial<PartCategoryInput>,
): Promise<ApiResponse<PartCategory>> {
  return call('admin.catalogue.updatePartCategory', async () => {
    const categoryId = parseInput(idSchema, id)
    const { db, actor } = await staffContext('catalogue', 'catalogue.edit')
    const current = dbIndex(db).categoryById.get(categoryId)
    if (!current) throw fail.notFound('Part category')
    const value = parseInput(categorySchema, { ...current, ...input })
    const category: PartCategory = { ...current, ...value, slug: value.slug ?? current.slug }
    if (category.parentId === null && current.parentId !== null) {
      // fine: promoted to top level
    } else if (
      category.parentId !== null &&
      db.partCategories.some((c) => c.parentId === category.id)
    ) {
      throw fail.validation('A category with subcategories cannot become a subcategory.', {
        reason: 'nesting',
      })
    }
    checkCategory(db, category)
    write((w) => {
      w.upsert('partCategories', category)
      w.appendAudit(
        audit(actor, false, 'part_category', category.id, {
          slug: category.slug,
          en: category.name.en,
          rw: category.name.rw,
        }),
      )
    })
    return ok(category)
  })
}

// ---- part catalogue --------------------------------------------------------------------------

const catalogQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  categoryId: idSchema.optional(),
})

/** GET /api/v1/admin/catalogue/parts?q=&categoryId= — entries by brand then OEM number, with listing counts. */
export function partCatalog(
  input: { q?: string; categoryId?: ID } = {},
): Promise<ApiResponse<AdminPartCatalogRow[]>> {
  return call('admin.catalogue.partCatalog', async () => {
    const value = parseInput(catalogQuerySchema, input)
    const { db } = await staffContext('catalogue')
    const q = value.q ? normalizePartNumber(value.q) : ''
    const rows = db.partCatalog
      .filter(
        (e) =>
          (!value.categoryId ||
            e.categoryId === value.categoryId ||
            e.subcategoryId === value.categoryId) &&
          (matchesQuery(value.q, [e.brand, e.oemNumber, e.name.en, e.name.rw]) ||
            (q.length >= 3 && normalizePartNumber(e.oemNumber).includes(q))),
      )
      .map((e) => {
        const number = normalizePartNumber(e.oemNumber)
        const listings = db.parts.filter(
          (p) =>
            p.catalogPartId === e.id ||
            (fold(p.brand) === fold(e.brand) && normalizePartNumber(p.oemNumber) === number),
        ).length
        return { ...e, listings }
      })
      .sort(
        (a, b) => a.brand.localeCompare(b.brand, 'en') || a.oemNumber.localeCompare(b.oemNumber),
      )
    return ok(rows)
  })
}

const entrySchema = z.object({
  categoryId: idSchema,
  subcategoryId: idSchema.optional(),
  name: z.object({ en: nameField, rw: nameField.optional() }),
  brand: z.string().trim().min(1).max(60),
  oemNumber: z.string().trim().min(1).max(40),
})
export type PartCatalogInput = z.input<typeof entrySchema>

/** Brand + OEM number (dashes, dots and spaces ignored) is unique; categories must exist and nest. */
function checkEntry(db: Db, entry: PartCatalogEntry) {
  const index = dbIndex(db)
  const category = index.categoryById.get(entry.categoryId)
  if (!category || category.parentId !== null) throw fail.notFound('Category')
  if (entry.subcategoryId) {
    const sub = index.categoryById.get(entry.subcategoryId)
    if (!sub || sub.parentId !== entry.categoryId) throw fail.notFound('Subcategory')
  }
  const number = normalizePartNumber(entry.oemNumber)
  if (
    db.partCatalog.some(
      (e) =>
        e.id !== entry.id &&
        fold(e.brand) === fold(entry.brand) &&
        normalizePartNumber(e.oemNumber) === number,
    )
  ) {
    throw fail.conflict('This brand and OEM number already exist.', {
      reason: 'duplicate_part_number',
    })
  }
}

/** POST /api/v1/admin/catalogue/parts — audit catalogue.created (part_catalog_entry). */
export function createPartCatalogEntry(
  input: PartCatalogInput,
): Promise<ApiResponse<PartCatalogEntry>> {
  return call('admin.catalogue.createPartCatalogEntry', async () => {
    const value = parseInput(entrySchema, input)
    const { db, actor } = await staffContext('catalogue', 'catalogue.edit')
    const entry: PartCatalogEntry = {
      ...value,
      id: uniqueId(`pce-${slugify(`${value.brand} ${value.oemNumber}`)}`, (id) =>
        db.partCatalog.some((e) => e.id === id),
      ),
    }
    checkEntry(db, entry)
    write((w) => {
      w.upsert('partCatalog', entry)
      w.appendAudit(
        audit(actor, true, 'part_catalog_entry', entry.id, {
          brand: entry.brand,
          oemNumber: entry.oemNumber,
        }),
      )
    })
    return ok(entry)
  })
}

/** PATCH /api/v1/admin/catalogue/parts/:id — audit catalogue.updated (part_catalog_entry). */
export function updatePartCatalogEntry(
  id: ID,
  input: Partial<PartCatalogInput>,
): Promise<ApiResponse<PartCatalogEntry>> {
  return call('admin.catalogue.updatePartCatalogEntry', async () => {
    const entryId = parseInput(idSchema, id)
    const { db, actor } = await staffContext('catalogue', 'catalogue.edit')
    const current = db.partCatalog.find((e) => e.id === entryId)
    if (!current) throw fail.notFound('Catalogue entry')
    const value = parseInput(entrySchema, { ...current, ...input })
    const entry: PartCatalogEntry = { ...value, id: current.id }
    checkEntry(db, entry)
    write((w) => {
      w.upsert('partCatalog', entry)
      w.appendAudit(
        audit(actor, false, 'part_catalog_entry', entry.id, {
          brand: entry.brand,
          oemNumber: entry.oemNumber,
        }),
      )
    })
    return ok(entry)
  })
}
