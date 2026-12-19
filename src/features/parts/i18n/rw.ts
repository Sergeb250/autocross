import type { Translation } from '@/lib/i18n/types'
import type { partsEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const partsRw: Translation<typeof partsEn> = {
  directory: {
    title: 'Abacuruzi',
    intro: 'Shaka abacuruza imodoka n’ibikoresho byazo n’abantu ku giti cyabo mu Rwanda.',
    search: 'Shaka izina cyangwa akarere',
    type: 'Ubwoko bw’umucuruzi',
    allTypes: 'Abacuruzi bose',
    districts: 'Uturere twose',
    verified: 'Abagenzuwe gusa',
    listings: 'Amatangazo menshi',
    name: 'Izina',
    rating: 'Amanota menshi',
    newest: 'Abashya',
    empty: 'Nta mucuruzi uhuye n’ibyo washakishije',
    tryAgain: 'Gerageza irindi zina cyangwa ukureho ibyo wahisemo.',
  },
  meta: {
    parts: "Ibikoresho by'imodoka",
    partDetail: "Ibisobanuro by'igikoresho", // TODO(native-review)
    seller: 'Ugurisha', // TODO(native-review)
    notFound: 'Ntibyabonetse', // TODO(native-review)
  },
  photo: {
    representative: "Ifoto y'icyitegererezo", // TODO(native-review)
    representativeHint:
      "Ifoto y'ubu bwoko bw'igikoresho, si iy'igikoresho kigurishwa. Saba ugurisha amafoto y'igikoresho nyirizina.", // TODO(native-review)
  },
  list: {
    title: "Ibikoresho by'imodoka",
    subtitle: 'Hitamo imodoka yawe urebe ibikoresho byemejwe ko biyijyamo.', // TODO(native-review)
    count: { one: 'Igikoresho {count}', other: 'Ibikoresho {count}' }, // TODO(native-review)
    resultsFor: 'Ibikoresho bya {vehicle}', // TODO(native-review)
    allParts: "Ibikoresho by'imodoka byose", // TODO(native-review)
    filtersWithCount: 'Muyunguruzi · {count}', // TODO(native-review)
    categoriesTitle: 'Gura ukurikije ubwoko', // TODO(native-review)
    categoryCount: { one: 'Igikoresho {count}', other: 'Ibikoresho {count}' }, // TODO(native-review)
    emptyVehicleTitle: 'Nta gikoresho cyemejwe ko kijya muri {vehicle}', // TODO(native-review)
    emptyVehicleBody:
      'Nta mucuruzi urashyiraho igikoresho cyemejwe ko kijya muri iyi modoka. Gerageza ibikoresho bijya mu modoka zose, indi moteri cyangwa muyunguruzi nke.', // TODO(native-review)
    emptyTitle: 'Nta gikoresho gihuye n’ibyo wahisemo', // TODO(native-review)
    emptyBody: 'Kuraho muyunguruzi, hitamo ubundi bwoko cyangwa ushakishe nimero y’igikoresho.', // TODO(native-review)
    showUniversal: 'Erekana ibijya mu modoka zose', // TODO(native-review)
    resetFilters: 'Siba muyunguruzi', // TODO(native-review)
    changeVehicle: 'Hindura imodoka', // TODO(native-review)
    pageLabel: 'Ipaji {page}', // TODO(native-review)
    resultsLabel: 'Ibisubizo', // TODO(native-review)
  },
  vehicle: {
    title: 'Imodoka yawe', // TODO(native-review)
    hint: "Ikirango, modeli, umwaka na moteri. Tugenzura ko bijyamo dukoresheje inyandiko z'ibijyamo, si izina ry'igikoresho.", // TODO(native-review)
    make: 'Ikirango', // TODO(native-review)
    model: 'Modeli', // TODO(native-review)
    year: 'Umwaka', // TODO(native-review)
    engine: 'Moteri', // TODO(native-review)
    chooseMake: 'Hitamo ikirango', // TODO(native-review)
    chooseModel: 'Hitamo modeli', // TODO(native-review)
    chooseYear: 'Hitamo umwaka', // TODO(native-review)
    anyEngine: 'Moteri iyo ari yo yose', // TODO(native-review)
    active: 'Turerekana ibikoresho byemejwe ko bijya muri {vehicle}', // TODO(native-review)
    incomplete: 'Ongeraho modeli n’umwaka kugira ngo tugenzure.', // TODO(native-review)
    clear: 'Siba imodoka', // TODO(native-review)
    includeUniversal: 'Shyiramo ibijya mu modoka zose', // TODO(native-review)
    universalCount: {
      one: 'Igikoresho {count} kijya mu modoka zose', // TODO(native-review)
      other: 'Ibikoresho {count} bijya mu modoka zose', // TODO(native-review)
    },
  },
  detail: {
    notFoundTitle: 'Iki gikoresho ntikikiboneka', // TODO(native-review)
    notFoundBody: 'Ugurisha ashobora kuba yaragicuruje cyangwa yarakuyeho itangazo.', // TODO(native-review)
    browseParts: "Reba ibikoresho by'imodoka", // TODO(native-review)
    ref: 'Nimero {ref}', // TODO(native-review)
    listed: 'Cyashyizweho {date}', // TODO(native-review)
    identification: 'Umwirondoro', // TODO(native-review)
    oemNumber: 'Nimero ya OEM', // TODO(native-review)
    altNumbers: 'Izindi nimero', // TODO(native-review)
    brand: 'Ikirango', // TODO(native-review)
    authenticity: 'Ukuri kw’igikoresho', // TODO(native-review)
    condition: 'Imiterere', // TODO(native-review)
    origin: 'Ubwoko', // TODO(native-review)
    madeIn: 'Cyakorewe', // TODO(native-review)
    sku: 'SKU y’ugurisha', // TODO(native-review)
    barcode: 'Barcode', // TODO(native-review)
    partNumberPhoto: 'Ifoto ya nimero y’igikoresho', // TODO(native-review)
    authenticityNote: {
      genuine: 'Ugurisha avuga ko ari igikoresho cy’umwimerere. AUTOCROSS ntigenzura ibikoresho.', // TODO(native-review)
      aftermarket:
        'Igikoresho cya {brand} kitari icy’uruganda rw’imodoka. AUTOCROSS ntigenzura ibikoresho.', // TODO(native-review)
      unverified: 'Ukuri kwacyo ntikwemejwe. Gereranya nimero mbere yo kwishyura.', // TODO(native-review)
    },
    fitmentTitle: 'Imodoka gijyamo', // TODO(native-review)
    fitmentIntro:
      'Imodoka iki gikoresho kijyamo, ukurikije inyandiko zacyo. Baza ugurisha nimero mbere yo kugura.', // TODO(native-review)
    fitmentCount: { one: 'Inyandiko {count}', other: 'Inyandiko {count}' }, // TODO(native-review)
    colVehicle: 'Imodoka', // TODO(native-review)
    colYears: 'Imyaka', // TODO(native-review)
    colEngine: 'Moteri', // TODO(native-review)
    colNotes: 'Icyitonderwa', // TODO(native-review)
    colSource: 'Inkomoko', // TODO(native-review)
    universalBody: 'Kijya mu modoka zose: nta nyandiko yihariye y’imodoka gifite.', // TODO(native-review)
    noFitments: 'Nta nyandiko y’imodoka gijyamo irashyirwaho. Baza ugurisha nimero.', // TODO(native-review)
    priceTitle: 'Igiciro n’ububiko', // TODO(native-review)
    minOrder: 'Ingano ntoya yo gutumiza', // TODO(native-review)
    available: 'Ibihari', // TODO(native-review)
    wholesale: 'Igiciro cy’ikiranguzo', // TODO(native-review)
    bulk: 'Haboneka byinshi icyarimwe', // TODO(native-review)
    quantity: 'Umubare', // TODO(native-review)
    decrease: 'Gabanya umubare', // TODO(native-review)
    increase: 'Ongera umubare', // TODO(native-review)
    estimatedTotal: 'Igiteranyo kigereranyijwe', // TODO(native-review)
    totalNote: 'Mwumvikane ku giciro cya nyuma n’ugurisha.', // TODO(native-review)
    warrantyTitle: 'Garanti no gusubiza', // TODO(native-review)
    warranty: 'Garanti', // TODO(native-review)
    noWarranty: 'Nta garanti', // TODO(native-review)
    returns: 'Gusubiza', // TODO(native-review)
    pickupTitle: 'Kuhafatira no kugeza', // TODO(native-review)
    pickup: 'Aho kugifatira', // TODO(native-review)
    delivery: 'Kugeza', // TODO(native-review)
    deliveryFee: 'Kukigeza kuri {fee}', // TODO(native-review)
    deliveryFeeAgreed: 'Barakigeza, igiciro mucyumvikanaho n’ugurisha', // TODO(native-review)
    deliveryEta: 'Akenshi mu {hours}', // TODO(native-review)
    pickupOnly: 'Ni ukuhafatira gusa', // TODO(native-review)
    wearNotes: 'Uko gishaje', // TODO(native-review)
    alternativesTitle: 'Ibindi bisimbura', // TODO(native-review)
    alternativesBody: 'Nimero ya OEM imwe, igikoresho kimwe cyangwa imodoka bihuriyeho.', // TODO(native-review)
    sellerTitle: 'Ugurisha', // TODO(native-review)
    safety:
      'Muhurire ku iduka cyangwa ahantu hahurira abantu, mugereranye nimero mbere yo kwishyura.', // TODO(native-review)
    actions: 'Ibikorwa ku itangazo', // TODO(native-review)
  },
  seller: {
    notFoundTitle: 'Ugurisha ntiyabonetse', // TODO(native-review)
    notFoundBody: 'Iyi paji ntibaho cyangwa ntikiri rusange.', // TODO(native-review)
    about: 'Ibimwerekeyeho', // TODO(native-review)
    cars: 'Imodoka',
    parts: 'Ibikoresho',
    reviews: 'Ibitekerezo', // TODO(native-review)
    tabsLabel: 'Ibyo agurisha', // TODO(native-review)
    activeCars: { one: 'Imodoka {count}', other: 'Imodoka {count}' }, // TODO(native-review)
    activeParts: { one: 'Igikoresho {count}', other: 'Ibikoresho {count}' }, // TODO(native-review)
    location: 'Aho aherereye', // TODO(native-review)
    channels: 'Uburyo bwo kumuvugisha', // TODO(native-review)
    channelCall: 'Guhamagara', // TODO(native-review)
    channelWhatsapp: 'WhatsApp',
    channelsNote:
      'Nimero zigaragara ku itangazo iyo ukanze Hamagara, WhatsApp cyangwa Erekana nimero.', // TODO(native-review)
    hours: 'Amasaha y’akazi', // TODO(native-review)
    today: 'Uyu munsi', // TODO(native-review)
    noCars: 'Uyu mucuruzi nta modoka afite ubu.', // TODO(native-review)
    noParts: 'Uyu mucuruzi nta bikoresho afite ubu.', // TODO(native-review)
    reviewsNote: 'Abagenzuzi ba AUTOCROSS babanza kugenzura ibitekerezo mbere yo kubitangaza.', // TODO(native-review)
    noDescription: 'Uyu mucuruzi ntarashyiraho ibimusobanura.', // TODO(native-review)
    privateSellerIn: 'Umuntu ku giti cye i {district}', // TODO(native-review)
  },
}
