import { useEffect } from 'react'
import { BRAND } from '@/config/brand'

/** Sets document.title to "<title> · AUTOCROSS" (or just the brand on Home). */
export function usePageTitle(title: string | null | undefined): void {
  useEffect(() => {
    document.title = title ? `${title} · ${BRAND.name}` : BRAND.name
  }, [title])
}
