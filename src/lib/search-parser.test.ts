import { describe, expect, it } from 'vitest'
import { createFixtureSeed } from '@/services/testing/fixture-seed'
import { normalizePartNumber, parseQuery, partNumberMatch, toCarFilters } from './search-parser'

const catalogue = createFixtureSeed()

describe('search parser', () => {
  it('recognises model names in any spelling, with a year', () => {
    for (const text of ['rav 4 2019', 'RAV4 2019', 'rav-4 2019', 'toyota rav4 2019']) {
      const parsed = parseQuery(text, catalogue)
      expect(parsed.models.map((m) => m.slug)).toEqual(['rav4'])
      expect(parsed.yearMin).toBe(2019)
      expect(parsed.yearMax).toBe(2019)
      // 2019 narrows the generations to XA50
      expect(parsed.models[0]!.modelIds).toEqual(['toyota-rav4-xa50'])
    }
    expect(toCarFilters(parseQuery('rav 4 2019', catalogue))).toEqual({
      make: 'toyota',
      model: 'rav4',
      yearMin: 2019,
      yearMax: 2019,
    })
  })

  it('recognises multi-word models, engine sizes and keywords', () => {
    const prado = parseQuery('land cruiser prado 2019 diesel', catalogue)
    expect(prado.models.map((m) => m.slug)).toEqual(['land-cruiser-prado'])
    expect(prado.fuel).toBe('diesel')
    const hilux = parseQuery('hilux 2.8', catalogue)
    expect(hilux.engine).toEqual({ litres: 2.8, ccMin: 2750, ccMax: 2849 })
    expect(parseQuery('c class', catalogue).models.map((m) => m.slug)).toEqual(['c-class'])
    expect(parseQuery('mercedes', catalogue).makes.map((m) => m.slug)).toEqual(['mercedes-benz'])
  })

  it('recognises part numbers and keeps the rest as text', () => {
    const parsed = parseQuery('04465-42180 brake pads', catalogue)
    expect(parsed.partNumbers).toEqual(['0446542180'])
    expect(parsed.rest).toBe('brake pads')
    expect(parseQuery('90915-YZZE1', catalogue).partNumbers).toEqual(['90915YZZE1'])
    expect(normalizePartNumber('0 986 494 708')).toBe('0986494708')
  })

  it('matches typed part numbers exactly or by prefix', () => {
    expect(partNumberMatch('04465 42180', ['04465-42180'])).toBe('exact')
    expect(partNumberMatch('04465', ['04465-42180'])).toBe('prefix')
    expect(partNumberMatch('99999', ['04465-42180'])).toBeNull()
  })
})
