import type { TFunction } from '@/lib/i18n'
import type { Locale } from '@/types'

/**
 * Contact helpers: phone formatting and the Call / WhatsApp links.
 * The UI records an enquiry (services: enquiries.create) before opening any of these links, and in
 * demo mode (VITE_DEMO_MODE) shows the number in a toast instead of opening the link.
 */

/** Rwandan mobile numbers: +250 7[2|3|8|9] and 7 more digits (MTN 078/079, Airtel 072/073). */
export const RW_MOBILE_PATTERN = /^\+2507[2389]\d{7}$/

export function isRwandaMobile(value: string): boolean {
  return RW_MOBILE_PATTERN.test(value)
}

/**
 * Normalises what people type into E.164:
 * "078 812 3456", "0788123456", "250788123456", "788123456", "+250 788 123 456" → "+250788123456".
 * Returns null when the result is not a Rwandan mobile number.
 */
export function normalizeRwandaPhone(input: string): string | null {
  const compact = input.trim().replace(/[\s().-]/g, '')
  let e164: string
  if (/^\+\d+$/.test(compact)) e164 = compact
  else if (/^00250\d{9}$/.test(compact)) e164 = `+${compact.slice(2)}`
  else if (/^250\d{9}$/.test(compact)) e164 = `+${compact}`
  else if (/^0\d{9}$/.test(compact)) e164 = `+250${compact.slice(1)}`
  else if (/^7\d{8}$/.test(compact)) e164 = `+250${compact}`
  else return null
  return RW_MOBILE_PATTERN.test(e164) ? e164 : null
}

/** "+250788123456" → "+250 788 123 456". Anything that is not a Rwandan number is returned unchanged. */
export function formatPhone(e164: string): string {
  const match = /^\+250(\d{3})(\d{3})(\d{3})$/.exec(e164)
  if (!match) return e164
  return `+250 ${match[1]} ${match[2]} ${match[3]}`
}

/** "tel:+250788123456" */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

/** "https://wa.me/250788123456?text=<encoded message>" (wa.me wants digits only, no "+"). */
export function whatsappHref(phone: string, message?: string): string {
  const base = `https://wa.me/${phone.replace(/\D/g, '')}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

/**
 * The prefilled WhatsApp text, from the dictionary key contact.whatsappMessage:
 * "Hello, I'm interested in Toyota RAV4 2019 (AX-1042) on AUTOCROSS. Is it still available?"
 */
export function whatsappMessage(t: TFunction, listing: { title: string; ref: string }): string {
  return t('contact.whatsappMessage', { title: listing.title, ref: listing.ref })
}

/**
 * Car title for contact messages: "Toyota RAV4 2019" (make, model and year) when the vehicle is
 * known, otherwise the listing title followed by the year.
 */
export function carContactTitle(car: {
  title: string
  year: number
  vehicle?: { make: { name: string }; model: { name: string } } | null
}): string {
  if (car.vehicle) return `${car.vehicle.make.name} ${car.vehicle.model.name} ${car.year}`
  return car.title.includes(String(car.year)) ? car.title : `${car.title} ${car.year}`
}

/** Part title for contact messages: "Toyota Genuine Front brake pad set 04465-42180". */
export function partContactTitle(
  part: { name: { en: string; rw?: string }; brand: string; oemNumber: string },
  locale: Locale = 'en',
): string {
  const name = (locale === 'rw' && part.name.rw) || part.name.en
  return [part.brand, name, part.oemNumber].filter(Boolean).join(' ')
}
