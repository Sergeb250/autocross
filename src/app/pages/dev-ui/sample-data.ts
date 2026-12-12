/**
 * Specimen content for /dev/ui: Rwanda's 30 districts by province and real model names.
 * The design-system page shows components, not data, so it does not read the mock services;
 * rows marked as samples are fixed specimen values for styling only.
 */

export const PROVINCES = [
  { key: 'kigali', name: 'Kigali City', districts: ['Gasabo', 'Kicukiro', 'Nyarugenge'] },
  {
    key: 'eastern',
    name: 'Eastern Province',
    districts: ['Bugesera', 'Gatsibo', 'Kayonza', 'Kirehe', 'Ngoma', 'Nyagatare', 'Rwamagana'],
  },
  {
    key: 'northern',
    name: 'Northern Province',
    districts: ['Burera', 'Gakenke', 'Gicumbi', 'Musanze', 'Rulindo'],
  },
  {
    key: 'southern',
    name: 'Southern Province',
    districts: [
      'Gisagara',
      'Huye',
      'Kamonyi',
      'Muhanga',
      'Nyamagabe',
      'Nyanza',
      'Nyaruguru',
      'Ruhango',
    ],
  },
  {
    key: 'western',
    name: 'Western Province',
    districts: ['Karongi', 'Ngororero', 'Nyabihu', 'Nyamasheke', 'Rubavu', 'Rusizi', 'Rutsiro'],
  },
] as const

export const DISTRICTS: string[] = PROVINCES.flatMap((province) => [...province.districts])

export const MAKES = [
  { make: 'Toyota', models: ['RAV4', 'Land Cruiser Prado', 'Hilux', 'Corolla', 'Vitz'] },
  { make: 'Suzuki', models: ['Swift', 'Vitara', 'Jimny'] },
  { make: 'Hyundai', models: ['Tucson', 'Santa Fe', 'Creta'] },
  { make: 'Mitsubishi', models: ['Pajero', 'L200', 'Outlander'] },
  { make: 'Nissan', models: ['X-Trail', 'Navara'] },
] as const

/** Gallery slides: make, model, year and district, drawn as image wells. */
export const SLIDES = [
  { title: 'Toyota Land Cruiser Prado', year: 2018, district: 'Gasabo' },
  { title: 'Toyota RAV4', year: 2019, district: 'Kicukiro' },
  { title: 'Suzuki Vitara', year: 2020, district: 'Nyarugenge' },
  { title: 'Hyundai Tucson', year: 2020, district: 'Rubavu' },
  { title: 'Mitsubishi Pajero', year: 2015, district: 'Musanze' },
  { title: 'Nissan X-Trail', year: 2017, district: 'Huye' },
] as const

export type SampleStatus = 'published' | 'submitted' | 'changes_requested' | 'sold'

/** Sample inventory rows for the table specimen (styling only). */
export const SAMPLE_LISTINGS: {
  ref: string
  title: string
  district: string
  status: SampleStatus
  views: number
  priceRwf: number
}[] = [
  {
    ref: 'AX-1042',
    title: 'Toyota RAV4 2019',
    district: 'Gasabo',
    status: 'published',
    views: 1284,
    priceRwf: 32_500_000,
  },
  {
    ref: 'AX-1057',
    title: 'Suzuki Swift 2017',
    district: 'Kicukiro',
    status: 'submitted',
    views: 0,
    priceRwf: 11_800_000,
  },
  {
    ref: 'AX-1063',
    title: 'Hyundai Tucson 2020',
    district: 'Nyarugenge',
    status: 'changes_requested',
    views: 312,
    priceRwf: 29_900_000,
  },
  {
    ref: 'AX-1071',
    title: 'Toyota Hilux 2016',
    district: 'Musanze',
    status: 'sold',
    views: 2046,
    priceRwf: 27_000_000,
  },
]
