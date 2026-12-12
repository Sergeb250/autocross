import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { STORE_KEY } from '@/config/demo'
import { districtNameOf } from './districts'

/**
 * The visitor's preferred district from the top-nav selector ("All Rwanda" when null).
 * A preference only: it does not filter results by itself. Screens read it to preselect the
 * district filter or to order nearby listings first.
 * Persisted under its own key; "Reset demo" must call resetDistrictPreference().
 */
export const DISTRICT_STORE_KEY = `${STORE_KEY}-district`

interface DistrictState {
  /** Location.districtSlug, or null for All Rwanda */
  district: string | null
  setDistrict: (slug: string | null) => void
}

const useDistrictStore = create<DistrictState>()(
  persist(
    (set) => ({
      district: null,
      setDistrict: (slug) => set({ district: slug && districtNameOf(slug) ? slug : null }),
    }),
    {
      name: DISTRICT_STORE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ district: state.district }),
    },
  ),
)

/** const { district, districtName, setDistrict } = useDistrictPreference() */
export function useDistrictPreference() {
  const district = useDistrictStore((s) => s.district)
  const setDistrict = useDistrictStore((s) => s.setDistrict)
  return { district, districtName: districtNameOf(district), setDistrict }
}

/** Clears the preference (used by "Reset demo"). */
export function resetDistrictPreference(): void {
  useDistrictStore.setState({ district: null })
  useDistrictStore.persist.clearStorage()
}
