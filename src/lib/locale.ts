import type { Locale } from '@/types'

export const TIME_ZONE = 'Africa/Kigali'

const supportCache = new Map<string, boolean>()

function supports(tag: string): boolean {
  const cached = supportCache.get(tag)
  if (cached !== undefined) return cached
  let ok: boolean
  try {
    ok =
      Intl.NumberFormat.supportedLocalesOf([tag]).length > 0 &&
      Intl.DateTimeFormat.supportedLocalesOf([tag]).length > 0
  } catch {
    ok = false
  }
  supportCache.set(tag, ok)
  return ok
}

/**
 * BCP 47 tag used for Intl number and date formatting.
 * English → en-RW. Kinyarwanda → rw-RW, falling back to en-RW when the runtime lacks rw data.
 */
export function intlLocale(locale: Locale): string {
  if (locale === 'rw') return supports('rw-RW') ? 'rw-RW' : 'en-RW'
  return supports('en-RW') ? 'en-RW' : 'en-GB'
}
