import { describe, expect, it } from 'vitest'
import type { OpeningHours } from '@/types'
import { formatPhone, isRwandaMobile, normalizeRwandaPhone, telHref, whatsappHref } from './contact'
import { isOpenAt, openingStatus, weekSchedule } from './hours'

// Friday 11 Dec 2026 in Kigali (UTC+2)
const kigali = (time: string) => Date.parse(`2026-12-11T${time}:00+02:00`)
const hours: OpeningHours[] = [
  { day: 'fri', open: '08:00', close: '18:00' },
  { day: 'sat', open: '20:00', close: '02:00' },
]

describe('opening hours in Kigali time', () => {
  it('is open between opening and closing time', () => {
    expect(isOpenAt(hours, kigali('07:59'))).toBe(false)
    expect(isOpenAt(hours, kigali('08:00'))).toBe(true)
    expect(isOpenAt(hours, kigali('17:59'))).toBe(true)
    expect(isOpenAt(hours, kigali('18:00'))).toBe(false)
  })

  it('handles hours past midnight and the next opening', () => {
    expect(isOpenAt(hours, Date.parse('2026-12-13T01:30:00+02:00'))).toBe(true)
    expect(openingStatus(hours, kigali('19:00'))).toEqual({
      openNow: false,
      today: { open: '08:00', close: '18:00' },
      nextOpen: { day: 'sat', open: '20:00' },
    })
    expect(weekSchedule(hours)[0]).toEqual({ day: 'mon', open: null, close: null })
  })
})

describe('Rwandan phone numbers', () => {
  it('normalises common spellings to E.164', () => {
    for (const input of ['078 812 3456', '0788123456', '250788123456', '+250 788 123 456', '788123456']) {
      expect(normalizeRwandaPhone(input)).toBe('+250788123456')
    }
    expect(normalizeRwandaPhone('0751234567')).toBeNull()
    expect(isRwandaMobile('+250728123456')).toBe(true)
  })

  it('formats and builds contact links', () => {
    expect(formatPhone('+250788123456')).toBe('+250 788 123 456')
    expect(telHref('+250 788 123 456')).toBe('tel:+250788123456')
    expect(whatsappHref('+250788123456', 'Hello there')).toBe('https://wa.me/250788123456?text=Hello%20there')
  })
})
