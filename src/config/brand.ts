/**
 * Brand constants. Rename the product here only; every screen reads the name from this file.
 * The tagline is translated in the i18n dictionaries (core key "brand.tagline").
 */
export const BRAND = {
  /** Never translated. */
  name: 'AUTOCROSS',
  taglineEn: 'Cars. Spare parts. One trusted marketplace.',
  supportPhone: '+250788000100',
  supportWhatsapp: '+250788000100',
  supportEmail: 'support@autocross.rw',
  domain: 'autocross.rw',
} as const

export type Brand = typeof BRAND
