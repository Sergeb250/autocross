import { useOutletContext } from 'react-router'
import type { SellerBusiness } from '@/services/seller-types'
export function useBusinessScope() {
  return useOutletContext<SellerBusiness | null>()
}
