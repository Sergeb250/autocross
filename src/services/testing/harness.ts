import { DEMO_ACCOUNTS, DEMO_NOW_MS } from '@/config/demo'
import { freezeClock } from '@/lib/clock'
import { useAppStore } from '@/store/app-store'
import type { Role, SeedDb } from '@/types'
import { setSeedForTests } from '../db'
import { createFixtureSeed } from './fixture-seed'

/**
 * Test harness for service tests: a fresh fixture seed, an empty overlay, a visitor session and
 * the demo clock frozen at DEMO_NOW. Call resetServices() in beforeEach.
 */
export function resetServices(seed: SeedDb = createFixtureSeed()): SeedDb {
  setSeedForTests(seed)
  freezeClock(DEMO_NOW_MS)
  useAppStore.getState().resetDemo({ full: true })
  sessionStorage.removeItem('autocross:fail')
  return seed
}

/** Switches the session to a demo account (visitor → signed out). */
export function actAs(role: Role, userId?: string): void {
  const id = role === 'visitor' ? null : (userId ?? DEMO_ACCOUNTS[role])
  useAppStore.getState().setSession({ role, userId: id })
}

/** Moves the frozen demo clock forward. */
export function advanceClock(ms: number, from = DEMO_NOW_MS): number {
  const next = from + ms
  freezeClock(next)
  return next
}
