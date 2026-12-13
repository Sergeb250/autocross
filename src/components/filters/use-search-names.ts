import * as React from 'react'
import { useLocale } from '@/lib/i18n'
import { createSearchNames, type SearchNames } from '@/lib/search-params'
import { useDistricts, usePartCategories, useVehicleCatalogue } from '@/services/queries'

/**
 * SearchNames for carFilterChips / partFilterChips built from the reference data (vehicle
 * catalogue, districts, part categories). Until the data arrives, chips fall back to raw values.
 */
export function useSearchNames(): SearchNames {
  const locale = useLocale()
  const catalogue = useVehicleCatalogue()
  const districts = useDistricts()
  const categories = usePartCategories()
  return React.useMemo(
    () =>
      createSearchNames({
        catalogue: catalogue.data,
        districts: districts.data,
        categories: (categories.data ?? []).flatMap((c) => [c, ...c.children]),
        locale,
      }),
    [catalogue.data, districts.data, categories.data, locale],
  )
}
