import type { TFunction } from '@/lib/i18n'
import type { CarView } from '@/services/types'

/** "2019 · SUV · Kicukiro" */
export function carMetaLine(car: CarView, t: TFunction): string {
  return [String(car.year), t(`enums.body.${car.bodyType}`), car.location.district].join(' · ')
}
