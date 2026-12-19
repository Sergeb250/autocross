import { useT } from '@/lib/i18n'
import type { Weekday } from '@/types'

/** Opening state of a business, from SellerProfile / lib/hours openingStatus. */
export interface OpeningInfo {
  openNow: boolean
  today: { open: string; close: string } | null
  nextOpen: { day: Weekday; open: string } | null
}

/**
 * The opening line for a seller: "Open now · until 18:00" (success) or "Closed now · opens Mon at
 * 08:00" (muted). Null without opening data (individual sellers).
 */
export function useOpeningText(
  opening: OpeningInfo | undefined | null,
): { text: string; tone: 'success' | 'muted' } | null {
  const t = useT()
  if (!opening) return null
  if (opening.openNow && opening.today) {
    return { text: t('listing.seller.openUntil', { time: opening.today.close }), tone: 'success' }
  }
  if (opening.nextOpen) {
    return {
      text: t('listing.seller.opensAt', {
        day: t(`enums.weekdayShort.${opening.nextOpen.day}`),
        time: opening.nextOpen.open,
      }),
      tone: 'muted',
    }
  }
  return { text: t('common.closedNow'), tone: 'muted' }
}
