/** A same-site path from ?next=, or the fallback (never an absolute or protocol-relative URL). */
export function safeNextPath(raw: string | null | undefined, fallback = '/'): string {
  if (!raw) return fallback
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return fallback
  if (/^\/(login|register|recover)(\/|\?|$)/.test(raw)) return fallback
  return raw
}

/** Demo e-mail shown under the e-mail login form (the seeded buyer account). */
export const DEMO_BUYER_EMAIL = 'aline.uwase@example.com'
