import { describe, expect, it } from 'vitest'
import { fixtureCatalogue } from '@/test/admin-fixtures'
import { parseQuery, toCarFilters } from './search-parser'

const catalogue = fixtureCatalogue()

describe('search parser: model names', () => {
  it('reads "rav 4 2019" as the RAV4 generation on sale in 2019', () => {
    const parsed = parseQuery('rav 4 2019', catalogue)
    expect(parsed.models.map((m) => m.slug)).toEqual(['rav4'])
    expect(parsed.models[0]!.modelIds).toEqual(['toyota-rav4-xa50'])
    expect(parsed.rest).toBe('')
  })

  it('reads "landcruiser prado" written as one word, and "prado" alone', () => {
    for (const text of ['landcruiser prado', 'Land Cruiser Prado', 'prado']) {
      const parsed = parseQuery(text, catalogue)
      expect(parsed.models.map((m) => m.slug)).toEqual(['land-cruiser-prado'])
      expect(parsed.makes.map((m) => m.slug)).toEqual(['toyota'])
    }
    expect(toCarFilters(parseQuery('landcruiser prado 2019', catalogue))).toEqual({
      make: 'toyota',
      model: 'land-cruiser-prado',
      yearMin: 2019,
      yearMax: 2019,
    })
  })

  it('keeps unknown words as free text', () => {
    expect(parseQuery('rav4 sunroof', catalogue).rest).toBe('sunroof')
  })
})

describe('search parser: part numbers', () => {
  it('recognises OEM numbers with and without the dash', () => {
    expect(parseQuery('04465-42180', catalogue).partNumbers).toEqual(['0446542180'])
    expect(parseQuery('0446542180', catalogue).partNumbers).toEqual(['0446542180'])
    expect(parseQuery('04465', catalogue).partNumbers).toEqual(['04465'])
    expect(parseQuery('90915-YZZE1 oil filter', catalogue)).toMatchObject({
      partNumbers: ['90915YZZE1'],
      rest: 'oil filter',
    })
  })

  it('joins spaced digit groups', () => {
    expect(parseQuery('0 986 494 104', catalogue).partNumbers).toEqual(['0986494104'])
  })

  it('never takes a year for a part number', () => {
    expect(parseQuery('hilux 2019', catalogue)).toMatchObject({ partNumbers: [], yearMin: 2019 })
  })
})
