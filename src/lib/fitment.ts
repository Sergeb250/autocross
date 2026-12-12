import type { TKey } from '@/lib/i18n'
import type {
  Fitment,
  FitmentSource,
  ID,
  VehicleMake,
  VehicleModel,
  VehicleSelection,
  VehicleVariant,
} from '@/types'
import { engineLitres, type CatalogueIndex } from './catalogue'

/**
 * Fitment matching (BRIEF §9 /parts). A part fits the buyer's vehicle ONLY when one of its fitment
 * records matches:
 * - the selected variant (engine), or any variant of the selected model generation when no
 *   engine is chosen, AND
 * - the selected year lies inside the record's yearFrom..yearTo.
 * Fit is never inferred from the part name or description. Universal-fit parts never produce a
 * FitMatch; they are handled separately (see `fitsOrUniversal`).
 */

/** Most trustworthy first. */
export const FITMENT_SOURCE_RANK: Record<FitmentSource, number> = {
  manufacturer_catalogue: 0,
  verified_supplier: 1,
  seller_provided: 2,
  unverified_import: 3,
}

export type CompleteSelection = VehicleSelection & { modelId: ID; year: number }

export interface FitMatch {
  fitment: Fitment
  make: VehicleMake
  model: VehicleModel
  variant: VehicleVariant
  /** the selected year */
  year: number
  /** true when the buyer chose this exact engine (variant) */
  exactVariant: boolean
}

/** What the FitBadge renders: t('fitment.fitsWithSource', { vehicle: info.vehicleLabel, source: t(info.sourceKey) }) */
export interface FitInfo {
  /** "RAV4 2019", or "RAV4 2.5 2019" when the engine was chosen */
  vehicleLabel: string
  source: FitmentSource
  sourceKey: TKey
  exactVariant: boolean
  yearFrom: number
  yearTo: number
  notes?: string
}

/** One row of the fitment table on the part detail page. */
export interface FitmentRow {
  variantId: ID
  make: { id: ID; name: string; slug: string }
  model: { id: ID; name: string; slug: string; generation: string }
  variant: { id: ID; trim: string; engineCode?: string; engineCc: number | null; fuel: VehicleVariant['fuel'] }
  yearFrom: number
  yearTo: number
  /** "2019–2023" (or "2019" for a single year) */
  years: string
  /** "RAV4 2.5" (model and engine size) */
  vehicleLabel: string
  notes?: string
  source: FitmentSource
  sourceKey: TKey
}

/** The selection names a model generation and a year: the minimum needed to check a fit. */
export function isSelectionComplete(
  selection: VehicleSelection | null | undefined,
): selection is CompleteSelection {
  return Boolean(selection && selection.modelId && typeof selection.year === 'number')
}

/** 'seller_provided' → 'enums.fitmentSource.seller_provided' */
export function fitmentSourceLabelKey(source: FitmentSource): TKey {
  return `enums.fitmentSource.${source}`
}

/**
 * "RAV4 2019"; "RAV4 2.5 2019" when a variant (engine) is given; "RAV4 2.5" without a year.
 * Battery-electric variants have no engine size, so it is left out.
 */
export function vehicleLabel(input: {
  model: Pick<VehicleModel, 'name'>
  variant?: Pick<VehicleVariant, 'engineCc'> | null
  year?: number | null
}): string {
  const litres = input.variant ? engineLitres(input.variant.engineCc) : null
  return [input.model.name, litres === null ? null : litres.toFixed(1), input.year ?? null]
    .filter((part) => part !== null && part !== '')
    .join(' ')
}

/** "2019–2023", or "2019" when both ends are the same year. */
export function fitmentYears(fitment: Pick<Fitment, 'yearFrom' | 'yearTo'>): string {
  return fitment.yearFrom === fitment.yearTo
    ? String(fitment.yearFrom)
    : `${fitment.yearFrom}–${fitment.yearTo}`
}

/**
 * The best fitment record for the selection (exact engine first, then the most trustworthy
 * source), or null when no record matches. Universal fit is ignored here on purpose.
 */
export function matchFitment(
  part: { fitments: readonly Fitment[] },
  selection: VehicleSelection | null | undefined,
  catalogue: CatalogueIndex,
): FitMatch | null {
  if (!isSelectionComplete(selection)) return null
  const { modelId, year, variantId } = selection
  let best: FitMatch | null = null
  for (const fitment of part.fitments) {
    if (year < fitment.yearFrom || year > fitment.yearTo) continue
    const variant = catalogue.variantById.get(fitment.variantId)
    if (!variant) continue
    if (variantId ? fitment.variantId !== variantId : variant.modelId !== modelId) continue
    const model = catalogue.modelById.get(variant.modelId)
    const make = model ? catalogue.makeById.get(model.makeId) : undefined
    if (!model || !make) continue
    const candidate: FitMatch = {
      fitment,
      make,
      model,
      variant,
      year,
      exactVariant: Boolean(variantId),
    }
    if (!best || FITMENT_SOURCE_RANK[fitment.source] < FITMENT_SOURCE_RANK[best.fitment.source]) {
      best = candidate
    }
  }
  return best
}

export function fitInfo(match: FitMatch): FitInfo {
  return {
    vehicleLabel: vehicleLabel({
      model: match.model,
      variant: match.exactVariant ? match.variant : null,
      year: match.year,
    }),
    source: match.fitment.source,
    sourceKey: fitmentSourceLabelKey(match.fitment.source),
    exactVariant: match.exactVariant,
    yearFrom: match.fitment.yearFrom,
    yearTo: match.fitment.yearTo,
    ...(match.fitment.notes ? { notes: match.fitment.notes } : {}),
  }
}

/** Vehicle filter on /parts: a fitment record matches, or the part is universal and those are included. */
export function fitsOrUniversal(
  part: { fitments: readonly Fitment[]; universalFit: boolean },
  selection: VehicleSelection | null | undefined,
  catalogue: CatalogueIndex,
  includeUniversal: boolean,
): boolean {
  if (!isSelectionComplete(selection)) return true
  if (matchFitment(part, selection, catalogue)) return true
  return includeUniversal && part.universalFit
}

/**
 * Record-based compatibility with any of the given generations (used when the search text names
 * a model, e.g. "rav4 brake pads"). Optional years must overlap the record's years.
 */
export function hasFitmentForModels(
  part: { fitments: readonly Fitment[] },
  modelIds: ReadonlySet<ID>,
  catalogue: CatalogueIndex,
  years?: { min?: number; max?: number },
): boolean {
  return part.fitments.some((fitment) => {
    const variant = catalogue.variantById.get(fitment.variantId)
    if (!variant || !modelIds.has(variant.modelId)) return false
    if (years?.min !== undefined && fitment.yearTo < years.min) return false
    if (years?.max !== undefined && fitment.yearFrom > years.max) return false
    return true
  })
}

/** Fitment table rows, sorted by make, model, generation start year and first year. */
export function describeFitments(
  part: { fitments: readonly Fitment[] },
  catalogue: CatalogueIndex,
): FitmentRow[] {
  const rows: (FitmentRow & { sortKey: string })[] = []
  for (const fitment of part.fitments) {
    const variant = catalogue.variantById.get(fitment.variantId)
    const model = variant ? catalogue.modelById.get(variant.modelId) : undefined
    const make = model ? catalogue.makeById.get(model.makeId) : undefined
    if (!variant || !model || !make) continue
    rows.push({
      variantId: variant.id,
      make: { id: make.id, name: make.name, slug: make.slug },
      model: { id: model.id, name: model.name, slug: model.slug, generation: model.generation },
      variant: {
        id: variant.id,
        trim: variant.trim,
        ...(variant.engineCode ? { engineCode: variant.engineCode } : {}),
        engineCc: variant.engineCc,
        fuel: variant.fuel,
      },
      yearFrom: fitment.yearFrom,
      yearTo: fitment.yearTo,
      years: fitmentYears(fitment),
      vehicleLabel: vehicleLabel({ model, variant }),
      ...(fitment.notes ? { notes: fitment.notes } : {}),
      source: fitment.source,
      sourceKey: fitmentSourceLabelKey(fitment.source),
      sortKey: [
        make.name,
        model.name,
        String(model.startYear).padStart(4, '0'),
        String(fitment.yearFrom).padStart(4, '0'),
        variant.trim,
      ].join('|'),
    })
  }
  rows.sort((a, b) => a.sortKey.localeCompare(b.sortKey))
  return rows.map(({ sortKey: _sortKey, ...row }) => row)
}
