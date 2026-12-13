import type { Translation } from '@/lib/i18n/types'
import type { filtersEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const filtersRw: Translation<typeof filtersEn> = {
  title: 'Iyungurura', // TODO(native-review)
  showCars: { one: 'Erekana imodoka {count}', other: 'Erekana imodoka {count}' }, // TODO(native-review)
  showParts: { one: 'Erekana igikoresho {count}', other: 'Erekana ibikoresho {count}' }, // TODO(native-review)
  showResults: 'Erekana ibisubizo', // TODO(native-review)
  sheetTitle: 'Tondeka no kuyungurura', // TODO(native-review)
  open: 'Iyungurura', // TODO(native-review)
  openWithCount: {
    one: 'Iyungurura, {count} rikora', // TODO(native-review)
    other: 'Iyungurura, {count} arakora', // TODO(native-review)
  },
  reset: 'Subiramo', // TODO(native-review)
  resetFilters: 'Siba iyungurura', // TODO(native-review)
  scope: {
    label: 'Icyo ushaka', // TODO(native-review)
  },
  verifiedOnly: 'Abacuruzi bemejwe gusa', // TODO(native-review)
  verifiedHint:
    "Abacuruzi AUTOCROSS yagenzuye ubucuruzi cyangwa umwirondoro wabo. Imodoka n'ibikoresho ntibigenzurwa.", // TODO(native-review)
  make: 'Ikirango', // TODO(native-review)
  model: 'Ubwoko', // TODO(native-review)
  generation: 'Igisekuru', // TODO(native-review)
  trim: 'Urwego', // TODO(native-review)
  anyMake: 'Ikirango icyo ari cyo cyose', // TODO(native-review)
  anyModel: 'Ubwoko ubwo ari bwo bwose', // TODO(native-review)
  anyGeneration: 'Igisekuru icyo ari cyo cyose', // TODO(native-review)
  anyTrim: 'Urwego urwo ari rwo rwose', // TODO(native-review)
  chooseMakeFirst: 'Banza uhitemo ikirango', // TODO(native-review)
  searchMakes: 'Shakisha ibirango', // TODO(native-review)
  searchModels: 'Shakisha ubwoko', // TODO(native-review)
  searchDistricts: 'Shakisha uturere', // TODO(native-review)
  searchBrands: "Shakisha ibirango by'ibikoresho", // TODO(native-review)
  noMatches: 'Nta gihuye', // TODO(native-review)
  negotiableOnly: 'Ibiciro biganirwaho gusa', // TODO(native-review)
  negotiableHint: 'Imodoka gusa ugurisha yemera ko igiciro kiganirwaho.', // TODO(native-review)
  condition: 'Imiterere', // TODO(native-review)
  year: 'Umwaka', // TODO(native-review)
  yearFrom: 'Umwaka uhereye', // TODO(native-review)
  yearTo: 'Umwaka kugeza', // TODO(native-review)
  mileage: 'Ibilometero', // TODO(native-review)
  mileageFrom: 'Ibilometero uhereye', // TODO(native-review)
  mileageTo: 'Ibilometero kugeza', // TODO(native-review)
  engine: 'Ingano ya moteri', // TODO(native-review)
  engineFrom: 'Ingano ya moteri uhereye', // TODO(native-review)
  engineTo: 'Ingano ya moteri kugeza', // TODO(native-review)
  transmission: 'Garebokisi', // TODO(native-review)
  fuel: 'Lisansi', // TODO(native-review)
  body: "Ishusho y'imodoka", // TODO(native-review)
  drive: 'Ibiziga bitwara', // TODO(native-review)
  fourByFour: '4×4 cyangwa AWD gusa', // TODO(native-review)
  colour: "Ibara ry'inyuma", // TODO(native-review)
  sellerType: "Ubwoko bw'ugurisha", // TODO(native-review)
  district: 'Akarere', // TODO(native-review)
  districtsSelected: { one: 'Akarere {count}', other: 'Uturere {count}' }, // TODO(native-review)
  sort: 'Tondeka', // TODO(native-review)
  any: 'Icyo ari cyo cyose', // TODO(native-review)
  more: 'Ibindi', // TODO(native-review)
  moreOptions: 'Andi mahitamo ya {group}', // TODO(native-review)
  hiddenActive: 'Hari icyo wahisemo kiri muri Ibindi', // TODO(native-review)
  optionCount: '{label}, {count}',
  price: {
    label: 'Igiciro',
    min: 'Igiciro gito', // TODO(native-review)
    max: 'Igiciro kinini', // TODO(native-review)
    currency: 'Ifaranga', // TODO(native-review)
    histogram: 'Umubare w’ibicuruzwa kuri buri giciro', // TODO(native-review)
    noData: 'Nta biciro biraboneka', // TODO(native-review)
  },
  chips: {
    label: 'Iyungurura rikora', // TODO(native-review)
    price: 'Igiciro {range}', // TODO(native-review)
    year: 'Umwaka {range}', // TODO(native-review)
    km: 'Ibilometero {range}', // TODO(native-review)
    engine: 'Moteri {range}', // TODO(native-review)
    from: 'kuva kuri {value}', // TODO(native-review)
    upTo: 'kugeza kuri {value}', // TODO(native-review)
    between: '{min}–{max}',
  },
  parts: {
    category: 'Icyiciro', // TODO(native-review)
    allCategories: 'Ibyiciro byose', // TODO(native-review)
    brand: 'Ikirango', // TODO(native-review)
    anyBrand: 'Ikirango icyo ari cyo cyose', // TODO(native-review)
    brandsSelected: { one: 'Ikirango {count}', other: 'Ibirango {count}' }, // TODO(native-review)
    condition: 'Imiterere', // TODO(native-review)
    origin: 'Inkomoko', // TODO(native-review)
    availability: 'Uko biboneka', // TODO(native-review)
  },
  view: {
    label: 'Uko ibisubizo bigaragara', // TODO(native-review)
    grid: 'Imbonerahamwe', // TODO(native-review)
    list: 'Urutonde', // TODO(native-review)
  },
}
