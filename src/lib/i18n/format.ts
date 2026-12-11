import { useMemo } from 'react'
import type { Money } from '@/types'
import { nowMs } from '../clock'
import {
  formatDate,
  formatDateLong,
  formatDateTime,
  formatDayMonth,
  formatMonthYear,
  formatTime,
  relativeParts,
} from '../dates'
import { intlLocale } from '../locale'
import { formatMoney, formatNumber } from '../money'
import { useI18n } from './provider'

type DateInput = string | number | Date

/**
 * Locale-aware formatters. Numbers, dates and units follow the interface language
 * (rw-RW when the runtime supports it, otherwise en-RW). Times are always Africa/Kigali.
 */
export function useFormat() {
  const { t, renderedLocale: locale } = useI18n()

  return useMemo(() => {
    const number = (value: number, fractionDigits = 0) => formatNumber(value, locale, fractionDigits)
    const oneDecimal = new Intl.NumberFormat(intlLocale(locale), {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })

    return {
      locale,
      money: (value: Money, options?: { compact?: boolean }) =>
        formatMoney(value, { compact: options?.compact, locale }),
      number,
      /** 48200 → "48,200 km" */
      km: (value: number) => t('units.km', { value: number(value) }),
      /** 2494 → "2,494 cc" */
      cc: (value: number) => t('units.cc', { value: number(value) }),
      /** 2755 → "2.8L" */
      litres: (cc: number) => t('units.litres', { value: oneDecimal.format(cc / 1000) }),
      hp: (value: number) => t('units.hp', { value: number(value) }),
      kwh: (value: number) => t('units.kwh', { value: number(value, value % 1 ? 1 : 0) }),
      date: (value: DateInput) => formatDate(value, locale),
      dateLong: (value: DateInput) => formatDateLong(value, locale),
      monthYear: (value: DateInput) => formatMonthYear(value, locale),
      dayMonth: (value: DateInput) => formatDayMonth(value, locale),
      time: (value: DateInput) => formatTime(value, locale),
      dateTime: (value: DateInput) => formatDateTime(value, locale),
      /** "Just now", "5 min ago", "Yesterday", "3 days ago", or a date */
      relative: (value: DateInput) => {
        const { unit, count } = relativeParts(value, nowMs())
        switch (unit) {
          case 'just_now':
            return t('time.justNow')
          case 'minutes':
            return t('time.minutesAgo', { count })
          case 'hours':
            return t('time.hoursAgo', { count })
          case 'yesterday':
            return t('time.yesterday')
          case 'days':
            return t('time.daysAgo', { count })
          default:
            return formatDate(value, locale)
        }
      },
    }
  }, [t, locale])
}

export type Formatters = ReturnType<typeof useFormat>
