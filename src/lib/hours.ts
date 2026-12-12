import type { OpeningHours, Weekday } from '@/types'

/**
 * Opening hours in Kigali time (Africa/Kigali is UTC+2 all year, no daylight saving).
 * Hours are "HH:MM" local strings; a day missing from the list is closed. A closing time at or
 * before the opening time runs past midnight ("18:00"–"02:00").
 */

const KIGALI_OFFSET_MS = 2 * 60 * 60 * 1000

/** Display order, Monday first. */
export const WEEK_ORDER: readonly Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

/** Date#getUTCDay() order. */
const BY_UTC_DAY: readonly Weekday[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

function kigaliDate(ms: number): Date {
  return new Date(ms + KIGALI_OFFSET_MS)
}

/** Weekday of an instant in Kigali. */
export function kigaliWeekday(ms: number): Weekday {
  return BY_UTC_DAY[kigaliDate(ms).getUTCDay()]!
}

/** Minutes since midnight in Kigali. */
export function kigaliMinutes(ms: number): number {
  const date = kigaliDate(ms)
  return date.getUTCHours() * 60 + date.getUTCMinutes()
}

/** "08:30" → 510. Invalid input → null. */
export function parseClock(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim())
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 24 || minutes > 59 || (hours === 24 && minutes > 0)) return null
  return hours * 60 + minutes
}

export function hoursFor(hours: readonly OpeningHours[], day: Weekday): OpeningHours | null {
  return hours.find((entry) => entry.day === day) ?? null
}

function previousDay(day: Weekday): Weekday {
  const index = BY_UTC_DAY.indexOf(day)
  return BY_UTC_DAY[(index + 6) % 7]!
}

/** Is the business open at this instant (Kigali time)? */
export function isOpenAt(hours: readonly OpeningHours[], ms: number): boolean {
  const day = kigaliWeekday(ms)
  const minutes = kigaliMinutes(ms)
  const today = hoursFor(hours, day)
  if (today) {
    const open = parseClock(today.open)
    const close = parseClock(today.close)
    if (open !== null && close !== null) {
      if (close > open && minutes >= open && minutes < close) return true
      if (close <= open && minutes >= open) return true
    }
  }
  // yesterday's hours that run past midnight
  const yesterday = hoursFor(hours, previousDay(day))
  if (yesterday) {
    const open = parseClock(yesterday.open)
    const close = parseClock(yesterday.close)
    if (open !== null && close !== null && close <= open && minutes < close) return true
  }
  return false
}

export interface OpeningStatus {
  openNow: boolean
  /** today's hours in Kigali, or null when closed all day */
  today: { open: string; close: string } | null
  /** the next opening when closed now (within the coming week), or null */
  nextOpen: { day: Weekday; open: string } | null
}

/** openNow, today's hours and the next opening, all in Kigali time. */
export function openingStatus(hours: readonly OpeningHours[], ms: number): OpeningStatus {
  const openNow = isOpenAt(hours, ms)
  const todayDay = kigaliWeekday(ms)
  const todayEntry = hoursFor(hours, todayDay)
  const today = todayEntry ? { open: todayEntry.open, close: todayEntry.close } : null
  let nextOpen: OpeningStatus['nextOpen'] = null
  if (!openNow) {
    const minutes = kigaliMinutes(ms)
    const startIndex = BY_UTC_DAY.indexOf(todayDay)
    for (let offset = 0; offset < 7 && !nextOpen; offset++) {
      const day = BY_UTC_DAY[(startIndex + offset) % 7]!
      const entry = hoursFor(hours, day)
      const open = entry ? parseClock(entry.open) : null
      if (!entry || open === null) continue
      if (offset === 0 && open <= minutes) continue
      nextOpen = { day, open: entry.open }
    }
  }
  return { openNow, today, nextOpen }
}

export interface ScheduleRow {
  day: Weekday
  /** null when closed that day */
  open: string | null
  close: string | null
}

/** The week Monday to Sunday, for an opening-hours table. */
export function weekSchedule(hours: readonly OpeningHours[]): ScheduleRow[] {
  return WEEK_ORDER.map((day) => {
    const entry = hoursFor(hours, day)
    return { day, open: entry?.open ?? null, close: entry?.close ?? null }
  })
}
