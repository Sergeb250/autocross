import type { ID } from './common'

export const PROVINCES = ['kigali', 'northern', 'southern', 'eastern', 'western'] as const
export type Province = (typeof PROVINCES)[number]

/**
 * A district, or a sector inside a district.
 * District-level rows have no sector, e.g. { district: 'Musanze', displayName: 'Musanze' }.
 * Sector rows: { district: 'Gasabo', sector: 'Remera', displayName: 'Remera, Gasabo' }.
 */
export interface Location {
  id: ID
  province: Province
  district: string
  /** URL-safe district key, e.g. "gasabo" */
  districtSlug: string
  sector?: string
  displayName: string
}
