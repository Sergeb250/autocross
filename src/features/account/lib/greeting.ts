import { nowMs } from '@/lib/clock'
import { kigaliHour } from '@/lib/dates'
import { useT } from '@/lib/i18n'

/** "Good evening, Aline": by the Kigali hour of the demo clock (morning before 12, evening from 18). */
export function useGreeting(fullName: string | undefined): string {
  const t = useT()
  const hour = kigaliHour(nowMs())
  const greeting =
    hour < 12 ? t('greeting.morning') : hour < 18 ? t('greeting.afternoon') : t('greeting.evening')
  const first = fullName?.trim().split(/\s+/)[0]
  return first ? t('greeting.withName', { greeting, name: first }) : greeting
}
