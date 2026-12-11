import { DEMO_NOW_MS } from '@/config/demo'

/**
 * Demo clock. The seed data is anchored to DEMO_NOW (11 Dec 2026, 18:00 Kigali) so relative
 * times are stable. New user actions are stamped DEMO_NOW + real time elapsed since this page
 * load, which keeps them after the seed data and in order.
 */
const pageLoadRealMs = Date.now()
let frozen: number | null = null

export function nowMs(): number {
  if (frozen !== null) return frozen
  return DEMO_NOW_MS + Math.max(0, Date.now() - pageLoadRealMs)
}

export function nowIso(): string {
  return new Date(nowMs()).toISOString()
}

/** Tests: pin the clock (pass null to release). */
export function freezeClock(ms: number | null): void {
  frozen = ms
}

export const MINUTE = 60_000
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR

export function daysAgoIso(days: number, from = nowMs()): string {
  return new Date(from - days * DAY).toISOString()
}
