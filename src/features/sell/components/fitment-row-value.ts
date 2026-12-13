/** One vehicle a part fits: model generation, optional engine (variant), year range and notes. */
export interface FitmentRowValue {
  key: string
  makeId: string
  modelId: string
  /** '' = every engine of the model (one fitment row per variant is created on save) */
  variantId: string
  yearFrom: number | null
  yearTo: number | null
  notes: string
}

export function newFitmentRow(): FitmentRowValue {
  return {
    key: Math.random().toString(36).slice(2, 10),
    makeId: '',
    modelId: '',
    variantId: '',
    yearFrom: null,
    yearTo: null,
    notes: '',
  }
}
