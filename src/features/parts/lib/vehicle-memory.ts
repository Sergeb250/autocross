import type { VehicleSelection } from '@/types'

/**
 * The active "Your vehicle" selection for this tab. The URL (vmake, vmodel, vyear, vvariant) is the
 * source of truth; this in-memory copy only restores the vehicle when the buyer comes back to
 * /parts without one and lets the part detail page check fit. It is not persisted: a garage
 * service (saved vehicles, active id) would replace it.
 */
let active: VehicleSelection | undefined

export function rememberVehicle(selection: VehicleSelection | undefined): void {
  active = selection && Object.keys(selection).length > 0 ? { ...selection } : undefined
}

export function rememberedVehicle(): VehicleSelection | undefined {
  return active ? { ...active } : undefined
}
