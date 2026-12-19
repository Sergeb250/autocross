import type { DemoAccounts, Role } from '@/types'

/**
 * Demo mode (default true): contact links are never opened. A toast shows the number instead,
 * so mock phone numbers are never dialled.
 */
export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false'

/** Fixed "now" for the seed data and relative times: 11 Dec 2026, 18:00 in Kigali. */
export const DEMO_NOW_ISO = '2026-12-11T18:00:00+02:00'
export const DEMO_NOW_MS = Date.parse(DEMO_NOW_ISO)

/** One-time code accepted by every demo OTP field. Shown under the field. */
export const DEMO_OTP = '246810'

/** Terms version recorded when the first-run gate is accepted. */
export const TERMS_VERSION = '2026-11'

/** Stable user ids for "View as". The seed must create these users. */
export const DEMO_ACCOUNTS: DemoAccounts = {
  buyer: 'usr-aline-uwase',
  individual_seller: 'usr-eric-niyonzima',
  dealer: 'usr-jean-claude-habimana',
  parts_shop: 'usr-grace-ingabire',
  moderator: 'usr-patrick-nshimiyimana',
  admin: 'usr-diane-mukamana',
  owner: 'usr-samira-kayitesi',
}

/** Where each role lands after "View as" when the current page is not allowed. */
export const ROLE_HOME: Record<Role, string> = {
  visitor: '/',
  buyer: '/account',
  individual_seller: '/dashboard',
  dealer: '/dashboard',
  parts_shop: '/dashboard',
  moderator: '/admin/review',
  admin: '/admin',
  owner: '/admin/access',
}

/** localStorage key of the persisted demo overlay (zustand persist). */
export const STORE_KEY = 'autocross-demo'
export const STORE_VERSION = 1

/** Simulated network latency for mock services, in ms. 0 in tests. */
export const LATENCY_RANGE: [number, number] = import.meta.env.MODE === 'test' ? [0, 0] : [150, 400]
