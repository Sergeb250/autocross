import { describe, expect, it } from 'vitest'
import { fixtureCatalogue, variantOf } from '@/test/admin-fixtures'
import type { Fitment } from '@/types'
import { indexCatalogue } from './catalogue'
import {
  describeFitments,
  fitInfo,
  fitmentSourceLabelKey,
  fitmentYears,
  fitsOrUniversal,
  matchFitment,
  vehicleLabel,
} from './fitment'

const catalogue = indexCatalogue(fixtureCatalogue())
const rav4a = variantOf('toyota-rav4-xa50', 0)
const rav4Old = variantOf('toyota-rav4-xa40', 1)

const part = (fitments: Fitment[], universalFit = false) => ({ fitments, universalFit })

describe('matchFitment', () => {
  const pads = part([
    { variantId: rav4a.id, yearFrom: 2019, yearTo: 2023, source: 'seller_provided' },
    { variantId: rav4a.id, yearFrom: 2018, yearTo: 2024, source: 'manufacturer_catalogue' },
  ])

  it('matches a model generation and a year inside the record', () => {
    const match = matchFitment(pads, { modelId: 'toyota-rav4-xa50', year: 2020 }, catalogue)
    expect(match).not.toBeNull()
    expect(match!.fitment.source).toBe('manufacturer_catalogue')
    expect(match!.exactVariant).toBe(false)
  })

  it('needs the year inside yearFrom..yearTo', () => {
    expect(matchFitment(pads, { modelId: 'toyota-rav4-xa50', year: 2025 }, catalogue)).toBeNull()
    expect(
      matchFitment(pads, { modelId: 'toyota-rav4-xa50', year: 2018 }, catalogue)?.fitment.yearFrom,
    ).toBe(2018)
  })

  it('matches the exact engine when one is chosen', () => {
    const match = matchFitment(
      pads,
      { modelId: 'toyota-rav4-xa50', year: 2020, variantId: rav4a.id },
      catalogue,
    )
    expect(match!.exactVariant).toBe(true)
    expect(
      matchFitment(
        pads,
        { modelId: 'toyota-rav4-xa50', year: 2020, variantId: 'var-other' },
        catalogue,
      ),
    ).toBeNull()
  })

  it('never matches another generation, an incomplete selection or a name', () => {
    expect(matchFitment(pads, { modelId: 'toyota-rav4-xa40', year: 2020 }, catalogue)).toBeNull()
    expect(matchFitment(pads, { modelId: 'toyota-rav4-xa50' }, catalogue)).toBeNull()
    expect(
      matchFitment(part([]), { modelId: 'toyota-rav4-xa50', year: 2020 }, catalogue),
    ).toBeNull()
  })

  it('treats universal fit separately', () => {
    const mat = part([], true)
    const selection = { modelId: 'toyota-rav4-xa50', year: 2020 }
    expect(matchFitment(mat, selection, catalogue)).toBeNull()
    expect(fitsOrUniversal(mat, selection, catalogue, true)).toBe(true)
    expect(fitsOrUniversal(mat, selection, catalogue, false)).toBe(false)
    expect(fitsOrUniversal(mat, {}, catalogue, false)).toBe(true)
  })
})

describe('source labels and descriptions', () => {
  it('maps every source to its dictionary key', () => {
    expect(fitmentSourceLabelKey('manufacturer_catalogue')).toBe(
      'enums.fitmentSource.manufacturer_catalogue',
    )
    expect(fitmentSourceLabelKey('verified_supplier')).toBe('enums.fitmentSource.verified_supplier')
    expect(fitmentSourceLabelKey('seller_provided')).toBe('enums.fitmentSource.seller_provided')
    expect(fitmentSourceLabelKey('unverified_import')).toBe('enums.fitmentSource.unverified_import')
  })

  it('builds the FitBadge info', () => {
    const match = matchFitment(
      part([
        {
          variantId: rav4a.id,
          yearFrom: 2019,
          yearTo: 2023,
          source: 'verified_supplier',
          notes: 'Front axle only',
        },
      ]),
      { modelId: 'toyota-rav4-xa50', year: 2019 },
      catalogue,
    )!
    expect(fitInfo(match)).toEqual({
      vehicleLabel: 'RAV4 2019',
      source: 'verified_supplier',
      sourceKey: 'enums.fitmentSource.verified_supplier',
      exactVariant: false,
      yearFrom: 2019,
      yearTo: 2023,
      notes: 'Front axle only',
    })
  })

  it('labels vehicles and years', () => {
    expect(
      vehicleLabel({ model: { name: 'Hilux' }, variant: { engineCc: 2755 }, year: 2020 }),
    ).toBe('Hilux 2.8 2020')
    expect(vehicleLabel({ model: { name: 'Atto 3' }, variant: { engineCc: null } })).toBe('Atto 3')
    expect(fitmentYears({ yearFrom: 2019, yearTo: 2023 })).toBe('2019–2023')
    expect(fitmentYears({ yearFrom: 2019, yearTo: 2019 })).toBe('2019')
  })

  it('describes fitment rows sorted by model generation', () => {
    const rows = describeFitments(
      part([
        { variantId: rav4a.id, yearFrom: 2019, yearTo: 2023, source: 'seller_provided' },
        { variantId: rav4Old.id, yearFrom: 2013, yearTo: 2018, source: 'unverified_import' },
        { variantId: 'var-missing', yearFrom: 2013, yearTo: 2018, source: 'unverified_import' },
      ]),
      catalogue,
    )
    expect(rows.map((r) => r.model.generation)).toEqual(['XA40', 'XA50'])
    expect(rows[1]).toMatchObject({
      years: '2019–2023',
      sourceKey: 'enums.fitmentSource.seller_provided',
    })
  })
})
