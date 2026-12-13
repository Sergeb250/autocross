/** Countries cars and parts commonly come from, labelled in the interface language. */
export const ORIGIN_COUNTRIES = [
  'JP',
  'AE',
  'GB',
  'BE',
  'DE',
  'NL',
  'US',
  'ZA',
  'KE',
  'UG',
  'TZ',
  'RW',
  'CN',
  'KR',
  'TH',
  'IN',
  'FR',
  'IT',
] as const

export function countryOptions(locale: string): { value: string; label: string }[] {
  let names: Intl.DisplayNames | null = null
  try {
    names = new Intl.DisplayNames([locale === 'rw' ? 'rw' : 'en'], { type: 'region' })
  } catch {
    names = null
  }
  return ORIGIN_COUNTRIES.map((code) => ({ value: code, label: names?.of(code) ?? code })).sort(
    (a, b) => a.label.localeCompare(b.label),
  )
}
