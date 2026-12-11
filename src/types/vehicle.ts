import type { ID } from './common'

export const BODY_TYPES = [
  'suv',
  'sedan',
  'hatchback',
  'pickup',
  'wagon',
  'van',
  'coupe',
  'minibus',
] as const
export type BodyType = (typeof BODY_TYPES)[number]

export const FUELS = ['petrol', 'diesel', 'hybrid', 'plug_in_hybrid', 'electric'] as const
export type Fuel = (typeof FUELS)[number]

export const TRANSMISSIONS = ['automatic', 'manual', 'cvt', 'dct'] as const
export type Transmission = (typeof TRANSMISSIONS)[number]

/** Displayed as 4×2, 4×4 and AWD. */
export const DRIVES = ['4x2', '4x4', 'awd'] as const
export type Drive = (typeof DRIVES)[number]

export interface VehicleMake {
  id: ID
  name: string
  slug: string
}

/** One model generation, e.g. Toyota RAV4 (XA50) 2018–. */
export interface VehicleModel {
  id: ID
  makeId: ID
  name: string
  slug: string
  /** Chassis or generation code, e.g. "XA50", "J150", "AN120" */
  generation: string
  startYear: number
  /** null while still in production */
  endYear: number | null
  bodyType: BodyType
}

export interface VehicleVariant {
  id: ID
  modelId: ID
  /** e.g. "2.5 GX", "2.8 GD-6 VX" */
  trim: string
  /** Only where certain (e.g. 2AR-FE, 1GD-FTV, 2GD-FTV, 1NR-FE). Never invented. */
  engineCode?: string
  /** null for battery-electric vehicles */
  engineCc: number | null
  /** battery-electric and plug-in hybrids only */
  batteryKwh?: number
  fuel: Fuel
  transmission: Transmission
  drive: Drive
  hp?: number
  cylinders?: number
}
