import type { Translation } from '../types'
import type { CoreDict } from './en'

/**
 * Core Kinyarwanda dictionary.
 * Lines without a TODO use the exact terms given in the brief (BRIEF.md §6).
 * Every line marked TODO(native-review) must be checked by a fluent speaker (docs/rw-review.md).
 */
export const coreRw: Translation<CoreDict> = {
  brand: {
    tagline: "Imodoka. Ibikoresho by'imodoka. Isoko rimwe ryizewe.", // TODO(native-review)
  },
  terms: {
    carsForSale: 'Imodoka zigurishwa',
    spareParts: "Ibikoresho by'imodoka",
    contactSeller: "Vugana n'ugurisha",
    price: 'Igiciro',
    used: 'Yakoreshejwe',
    inStock: 'Birahari',
    verifiedSeller: 'Ugurisha wemejwe',
    search: 'Shakisha',
  },
  market: {"title":"Isoko","browse":"Reba byose","search":"Shaka imodoka, ibikoresho cyangwa nimero OEM","verified":"Abagurisha bemejwe","matches":"Amatangazo {count}","empty":"Nta matangazo ahuye n’ibyo ushaka.","clear":"Kuraho amahitamo","more":"Andi mahitamo","order":"Tondeka amatangazo","newest":"Ibiheruka mbere","price_asc":"Ibihendutse mbere","price_desc":"Ibihenze mbere","buyer":"Ibikorwa by’umuguzi","shortlist":"Amatangazo wabitse","welcome":"Murakaza neza, {name}","resume":"Komeza kureba","account":"Igenamiterere rya konti","explore":"Sura isoko","manage":"Gucunga amatangazo","activity":"Ibikorwa by’ubuguzi","staff":"Igenzura","team":"Abakozi n’uburenganzira","workspace":"Ibikorwa","business":"Ubucuruzi","platform":"Urubuga","attention":"Ibikurikira","pending":"Bitegereje icyemezo","overview":"Incamake","stock":"Ibigiye gushira","reported":"Amatangazo yarezwe","review":"Reba ibitegereje igenzura","details":"Reba ibisobanuro","allTeams":"Abagize itsinda","suspended":"Bahagaritswe","open":"Fungura","personal":"Konti yawe","notify":"Imenyesha rirakora","cars":"Amatangazo y’imodoka","parts":"Ibikoresho bihari","vehicles":"Imodoka","spares":"Ibikoresho","view":"Reba amatangazo","profile":"Umwirondoro rusange","recent":"Ibyo uherutse kureba","tasks":"Imirimo","drafts":"Inyandiko z’amatangazo","pendingListings":"Amatangazo yo kugenzura","summary":"Incamake","alert":"Ibisaba kwitabwaho","settings":"Igenamiterere","saved":"Ibyabitswe","selling":"Kugurisha","searchPages":"Shaka ipaji","noResults":"Nta paji ibonetse","profileTab":"Umwirondoro","instance":"Konti ya demo"},
  nav: {
    home: 'Ahabanza',
    cars: 'Imodoka',
    parts: 'Ibikoresho',
    sell: 'Gurisha',
    account: 'Konti',
    showroom: 'Imurika', // TODO(native-review)
    favorites: 'Ibyo nkunda', // TODO(native-review)
    savedSearches: 'Ishakisha ryabitswe', // TODO(native-review)
    notifications: 'Imenyesha', // TODO(native-review)
    dashboard: "Ibiro by'ugurisha", // TODO(native-review)
    admin: 'Ubuyobozi', // TODO(native-review)
    menu: 'Ibikubiyemo', // TODO(native-review)
    login: 'Injira', // TODO(native-review)
    logout: 'Sohoka', // TODO(native-review)
    register: 'Fungura konti', // TODO(native-review)
    language: 'Ururimi', // TODO(native-review)
    allRwanda: 'U Rwanda rwose', // TODO(native-review)
    skipToContent: 'Jya ku bikubiyemo', // TODO(native-review)
    mainNavigation: 'Inzira nyamukuru', // TODO(native-review)
  },
  greeting: {
    morning: 'Mwaramutse',
    afternoon: 'Mwiriwe',
    evening: 'Mwiriwe',
    withName: '{greeting}, {name}',
  },
  common: {
    back: 'Subira inyuma', // TODO(native-review)
    close: 'Funga', // TODO(native-review)
    cancel: 'Reka', // TODO(native-review)
    save: 'Bika', // TODO(native-review)
    saveChanges: 'Bika impinduka', // TODO(native-review)
    saved: 'Byabitswe', // TODO(native-review)
    delete: 'Siba', // TODO(native-review)
    edit: 'Hindura', // TODO(native-review)
    remove: 'Kuraho', // TODO(native-review)
    reset: 'Subiramo', // TODO(native-review)
    apply: 'Emeza', // TODO(native-review)
    retry: 'Ongera ugerageze', // TODO(native-review)
    loading: 'Birimo gufunguka', // TODO(native-review)
    seeAll: 'Reba byose', // TODO(native-review)
    showMore: 'Erekana ibindi', // TODO(native-review)
    showLess: 'Erekana bike', // TODO(native-review)
    more: 'Ibindi', // TODO(native-review)
    done: 'Byarangiye', // TODO(native-review)
    next: 'Komeza', // TODO(native-review)
    previous: 'Ibibanza', // TODO(native-review)
    continue: 'Komeza', // TODO(native-review)
    confirm: 'Emeza', // TODO(native-review)
    yes: 'Yego', // TODO(native-review)
    no: 'Oya', // TODO(native-review)
    optional: 'Si ngombwa', // TODO(native-review)
    required: 'Birakenewe', // TODO(native-review)
    copy: 'Koporora', // TODO(native-review)
    copied: 'Byakoporowe', // TODO(native-review)
    share: 'Sangiza', // TODO(native-review)
    linkCopied: 'Ihuza ryakoporowe', // TODO(native-review)
    report: 'Menyesha ikibazo', // TODO(native-review)
    all: 'Byose', // TODO(native-review)
    any: 'Icyo ari cyo cyose', // TODO(native-review)
    none: 'Nta na kimwe', // TODO(native-review)
    from: 'Kuva', // TODO(native-review)
    to: 'Kugeza', // TODO(native-review)
    min: 'Byibuze', // TODO(native-review)
    max: 'Ntarengwa', // TODO(native-review)
    clearAll: 'Siba byose', // TODO(native-review)
    filters: 'Iyungurura', // TODO(native-review)
    sort: 'Tondeka', // TODO(native-review)
    sortBy: 'Tondeka hakurikijwe', // TODO(native-review)
    view: 'Imigaragarire', // TODO(native-review)
    grid: 'Imbonerahamwe', // TODO(native-review)
    list: 'Urutonde', // TODO(native-review)
    page: 'Ipaji {page}', // TODO(native-review)
    pageOf: 'Ipaji {page} kuri {pages}', // TODO(native-review)
    results: { one: 'Igisubizo {count}', other: 'Ibisubizo {count}' }, // TODO(native-review)
    notRated: 'Nta manota', // TODO(native-review)
    rating: '{avg} ({count})',
    reviews: { one: 'Igitekerezo {count}', other: 'Ibitekerezo {count}' }, // TODO(native-review)
    hiddenForPrivacy: "Byahishwe kubw'ibanga", // TODO(native-review)
    sellerProvided: "Byatanzwe n'ugurisha", // TODO(native-review)
    featured: 'Byatoranyijwe', // TODO(native-review)
    top: 'Imbere', // TODO(native-review)
    new: 'Nshya', // TODO(native-review)
    available: 'Irahari', // TODO(native-review)
    negotiable: 'Biraganirwaho', // TODO(native-review)
    finance: 'Inguzanyo', // TODO(native-review)
    tradeIn: 'Guhinduranya', // TODO(native-review)
    views: { one: 'Yarebwe inshuro {count}', other: 'Yarebwe inshuro {count}' }, // TODO(native-review)
    viewsShort: '{count}',
    listings: { one: 'Itangazo {count}', other: 'Amatangazo {count}' }, // TODO(native-review)
    activeListings: { one: 'Itangazo {count} rikora', other: 'Amatangazo {count} akora' }, // TODO(native-review)
    joined: 'Yinjiye {date}', // TODO(native-review)
    openNow: 'Harafunguye ubu', // TODO(native-review)
    closedNow: 'Harafunze ubu', // TODO(native-review)
    closed: 'Harafunze', // TODO(native-review)
    hours: "Amasaha y'akazi", // TODO(native-review)
    location: 'Aho biherereye', // TODO(native-review)
    district: 'Akarere', // TODO(native-review)
    sector: 'Umurenge', // TODO(native-review)
    yes_short: 'Yego', // TODO(native-review)
    no_short: 'Oya', // TODO(native-review)
    unknown: 'Ntibizwi', // TODO(native-review)
    notProvided: 'Ntibyatanzwe', // TODO(native-review)
    seller: 'Ugurisha', // TODO(native-review)
    visitor: 'Umushyitsi', // TODO(native-review)
    you: 'Wowe', // TODO(native-review)
    status: 'Uko bihagaze', // TODO(native-review)
    actions: 'Ibikorwa', // TODO(native-review)
    details: 'Ibisobanuro', // TODO(native-review)
    description: 'Ibisobanuro', // TODO(native-review)
    photos: 'Amafoto', // TODO(native-review)
    photoCount: '{index}/{total}',
    of: '{index} / {total}',
    originalLanguage: 'Byanditswe mu {language}', // TODO(native-review)
    english: 'Icyongereza', // TODO(native-review)
    kinyarwanda: 'Ikinyarwanda', // TODO(native-review)
    languageShort: { en: 'EN', rw: 'RW' },
  },
  units: {
    km: '{value} km',
    cc: '{value} cc',
    litres: '{value}L',
    hp: '{value} hp',
    kwh: '{value} kWh',
    seats: { one: 'Intebe {count}', other: 'Intebe {count}' }, // TODO(native-review)
    doors: { one: 'Umuryango {count}', other: 'Imiryango {count}' }, // TODO(native-review)
    owners: { one: 'Nyirayo {count}', other: 'Ba nyirayo {count}' }, // TODO(native-review)
    months: { one: 'Ukwezi {count}', other: 'Amezi {count}' }, // TODO(native-review)
    days: { one: 'Umunsi {count}', other: 'Iminsi {count}' }, // TODO(native-review)
    hours: { one: 'Isaha {count}', other: 'Amasaha {count}' }, // TODO(native-review)
    pieces: { one: 'Igice {count}', other: 'Ibice {count}' }, // TODO(native-review)
    perYear: 'km {value} ku mwaka', // TODO(native-review)
  },
  time: {
    justNow: 'Nonaha', // TODO(native-review)
    minutesAgo: { one: 'Hashize umunota {count}', other: 'Hashize iminota {count}' }, // TODO(native-review)
    hoursAgo: { one: 'Hashize isaha {count}', other: 'Hashize amasaha {count}' }, // TODO(native-review)
    yesterday: 'Ejo hashize', // TODO(native-review)
    daysAgo: { one: 'Hashize umunsi {count}', other: 'Hashize iminsi {count}' }, // TODO(native-review)
    onDate: '{date}',
    updated: 'Byavuguruwe {when}', // TODO(native-review)
    listed: 'Byashyizweho {when}', // TODO(native-review)
    draftSaved: 'Inyandiko yabitswe saa {time}', // TODO(native-review)
    expiresIn: { one: 'Rizarangira mu munsi {count}', other: 'Rizarangira mu minsi {count}' }, // TODO(native-review)
  },
  enums: {
    fuel: {
      petrol: 'Lisansi', // TODO(native-review)
      diesel: 'Mazutu', // TODO(native-review)
      hybrid: 'Hybrid', // TODO(native-review)
      plug_in_hybrid: 'Hybrid icomekwa', // TODO(native-review)
      electric: 'Amashanyarazi', // TODO(native-review)
    },
    transmission: {
      automatic: 'Otomatike', // TODO(native-review)
      manual: 'Manuwali', // TODO(native-review)
      cvt: 'CVT',
      dct: 'Dual-clutch', // TODO(native-review)
    },
    drive: {
      '4x2': '4×2',
      '4x4': '4×4',
      awd: 'AWD',
    },
    body: {
      suv: 'SUV',
      sedan: 'Sedani', // TODO(native-review)
      hatchback: 'Hatchback', // TODO(native-review)
      pickup: 'Pick-up', // TODO(native-review)
      wagon: 'Wagon', // TODO(native-review)
      van: 'Van', // TODO(native-review)
      coupe: 'Coupé', // TODO(native-review)
      minibus: 'Minibisi', // TODO(native-review)
    },
    condition: {
      new: 'Nshya', // TODO(native-review)
      used: 'Yakoreshejwe',
    },
    partCondition: {
      new: 'Gishya', // TODO(native-review)
      used: 'Cyakoreshejwe', // TODO(native-review)
      refurbished: 'Cyasanwe', // TODO(native-review)
      reconditioned: 'Cyavuguruwe', // TODO(native-review)
    },
    partOrigin: {
      oem: 'OEM',
      aftermarket: 'Aftermarket', // TODO(native-review)
    },
    authenticity: {
      genuine: 'Umwimerere', // TODO(native-review)
      aftermarket: 'Aftermarket', // TODO(native-review)
      unverified: 'Ntibyemejwe', // TODO(native-review)
    },
    fitmentSource: {
      manufacturer_catalogue: "Kataloge y'uwakoze imodoka", // TODO(native-review)
      verified_supplier: 'Umucuruzi wemejwe', // TODO(native-review)
      seller_provided: "Byatanzwe n'ugurisha", // TODO(native-review)
      unverified_import: 'Amakuru atemejwe', // TODO(native-review)
    },
    listingStatus: {
      draft: 'Inyandiko', // TODO(native-review)
      submitted: 'Byoherejwe', // TODO(native-review)
      changes_requested: 'Hasabwe impinduka', // TODO(native-review)
      published: 'Byatangajwe', // TODO(native-review)
      rejected: 'Byanzwe', // TODO(native-review)
      paused: 'Byahagaritswe', // TODO(native-review)
      sold: 'Byagurishijwe', // TODO(native-review)
      out_of_stock: 'Byashize', // TODO(native-review)
      expired: 'Byarangiye', // TODO(native-review)
      archived: 'Byabitswe mu bubiko', // TODO(native-review)
    },
    colourFamily: {
      white: 'Umweru', // TODO(native-review)
      black: 'Umukara', // TODO(native-review)
      silver: 'Ifeza', // TODO(native-review)
      grey: 'Ikijuju', // TODO(native-review)
      blue: 'Ubururu', // TODO(native-review)
      red: 'Umutuku', // TODO(native-review)
      green: 'Icyatsi', // TODO(native-review)
      brown: 'Ikigina', // TODO(native-review)
      beige: 'Beige', // TODO(native-review)
      gold: 'Zahabu', // TODO(native-review)
      orange: 'Icunga', // TODO(native-review)
      yellow: 'Umuhondo', // TODO(native-review)
    },
    role: {
      visitor: 'Umushyitsi', // TODO(native-review)
      buyer: 'Umuguzi', // TODO(native-review)
      individual_seller: 'Ugurisha ku giti cye', // TODO(native-review)
      dealer: "Umucuruzi w'imodoka", // TODO(native-review)
      parts_shop: "Iduka ry'ibikoresho", // TODO(native-review)
      moderator: 'Umugenzuzi', // TODO(native-review)
      admin: 'Umuyobozi',
      owner: 'Nyir’urubuga', // TODO(native-review)
    },
    adminCapability: {
      listings_moderate: 'Gusuzuma amatangazo', // TODO(native-review)
      reports_resolve: 'Gukemura raporo', // TODO(native-review)
      verification_decide: 'Gufata icyemezo ku igenzura', // TODO(native-review)
      verification_documents: "Gufungura inyandiko z'igenzura", // TODO(native-review)
      users_manage: 'Guhagarika no gusubizaho abakoresha', // TODO(native-review)
      businesses_manage: 'Guhagarika no gusubizaho ubucuruzi', // TODO(native-review)
      catalogue_edit: "Guhindura kataloge y'imodoka n'ibikoresho", // TODO(native-review)
      promotions_manage: 'Kwemeza kwamamaza', // TODO(native-review)
      localization_edit: 'Guhindura ubusobanuro', // TODO(native-review)
      settings_edit: "Guhindura igenamiterere ry'urubuga", // TODO(native-review)
      audit_view: "Gusoma igitabo cy'ibikorwa", // TODO(native-review)
    },
    adminCapabilityHint: {
      listings_moderate: 'Kwemeza, gusubiza cyangwa kwanga amatangazo no kugenzura ibyapa.', // TODO(native-review)
      reports_resolve: 'Gukuraho raporo, gukura itangazo ku isoko no kuburira ugurisha.', // TODO(native-review)
      verification_decide: "Kwemeza cyangwa kwanga igenzura ry'umwirondoro n'ubucuruzi.", // TODO(native-review)
      verification_documents: 'Gufungura inyandiko zibitswe mu ibanga ukoresheje umurongo umara igihe gito.', // TODO(native-review)
      users_manage: "Guhagarika cyangwa gusubizaho konti z'abaguzi n'abagurisha.", // TODO(native-review)
      businesses_manage: "Guhagarika cyangwa gusubizaho abacuruzi, amaduka n'abarangura.", // TODO(native-review)
      catalogue_edit: "Kongeramo no guhindura ubwoko bw'imodoka, moderi n'ibikoresho.", // TODO(native-review)
      promotions_manage: 'Kwemeza cyangwa kwanga ubusabe bwo kwamamazwa.', // TODO(native-review)
      localization_edit: "Guhindura amagambo y'urubuga mu Cyongereza no mu Kinyarwanda.", // TODO(native-review)
      settings_edit: "Guhindura uburyo bw'igenzura, igihe itangazo rimara n'igipimo cy'ububiko.", // TODO(native-review)
      audit_view: 'Kureba uwahinduye iki, ryari n’impamvu.', // TODO(native-review)
    },
    businessType: {
      dealer: "Umucuruzi w'imodoka", // TODO(native-review)
      parts_shop: "Iduka ry'ibikoresho", // TODO(native-review)
      wholesaler: 'Umucuruzi uranguza', // TODO(native-review)
    },
    memberRole: {
      owner: 'Nyirayo', // TODO(native-review)
      manager: 'Umuyobozi', // TODO(native-review)
      staff: 'Umukozi', // TODO(native-review)
    },
    sellerKind: {
      dealer: 'Umucuruzi', // TODO(native-review)
      individual: 'Umuntu ku giti cye', // TODO(native-review)
      parts_shop: "Iduka ry'ibikoresho", // TODO(native-review)
      wholesaler: 'Uranguza', // TODO(native-review)
    },
    enquiryChannel: {
      call: 'Guhamagara', // TODO(native-review)
      whatsapp: 'WhatsApp',
      show_contacts: 'Kwerekana nimero', // TODO(native-review)
    },
    enquiryStatus: {
      new: 'Gishya', // TODO(native-review)
      contacted: 'Yavuganywe', // TODO(native-review)
      closed: 'Byarangiye', // TODO(native-review)
    },
    reportReason: {
      scam_or_fraud: 'Uburiganya', // TODO(native-review)
      already_sold: 'Byamaze kugurishwa', // TODO(native-review)
      wrong_price: 'Igiciro kitari cyo', // TODO(native-review)
      wrong_details: 'Amakuru atari yo', // TODO(native-review)
      photos_not_real: "Amafoto si ay'iki gicuruzwa", // TODO(native-review)
      stolen_vehicle: 'Imodoka ishobora kuba yaribwe', // TODO(native-review)
      counterfeit_part: "Igikoresho cy'impimbano", // TODO(native-review)
      duplicate: 'Itangazo ryisubiramo', // TODO(native-review)
      offensive: 'Ibitutsi cyangwa ibiteye isoni', // TODO(native-review)
      other: 'Ikindi', // TODO(native-review)
    },
    reportStatus: {
      open: 'Gifunguye', // TODO(native-review)
      reviewing: 'Kirasuzumwa', // TODO(native-review)
      actioned: 'Cyakemuwe', // TODO(native-review)
      dismissed: 'Cyirengagijwe', // TODO(native-review)
    },
    verificationStatus: {
      verified: 'Yemejwe', // TODO(native-review)
      pending: 'Biracyasuzumwa', // TODO(native-review)
      unverified: 'Ntiyemejwe', // TODO(native-review)
      rejected: 'Ntiyemewe', // TODO(native-review)
    },
    verificationCaseStatus: {
      pending: 'Birategereje', // TODO(native-review)
      approved: 'Byemejwe', // TODO(native-review)
      rejected: 'Byanzwe', // TODO(native-review)
      more_info: 'Hakenewe andi makuru', // TODO(native-review)
    },
    reviewStatus: {
      pending: 'Birategereje', // TODO(native-review)
      published: 'Byatangajwe', // TODO(native-review)
      hidden: 'Byahishwe', // TODO(native-review)
    },
    promotionStatus: {
      requested: 'Byasabwe', // TODO(native-review)
      active: 'Birakora', // TODO(native-review)
      ended: 'Byarangiye', // TODO(native-review)
      declined: 'Byanzwe', // TODO(native-review)
    },
    province: {
      kigali: 'Umujyi wa Kigali', // TODO(native-review)
      northern: "Intara y'Amajyaruguru", // TODO(native-review)
      southern: "Intara y'Amajyepfo", // TODO(native-review)
      eastern: "Intara y'Iburasirazuba", // TODO(native-review)
      western: "Intara y'Iburengerazuba", // TODO(native-review)
    },
    weekday: {
      mon: 'Kuwa mbere', // TODO(native-review)
      tue: 'Kuwa kabiri', // TODO(native-review)
      wed: 'Kuwa gatatu', // TODO(native-review)
      thu: 'Kuwa kane', // TODO(native-review)
      fri: 'Kuwa gatanu', // TODO(native-review)
      sat: 'Kuwa gatandatu', // TODO(native-review)
      sun: 'Ku cyumweru', // TODO(native-review)
    },
    weekdayShort: {
      mon: 'Mbe', // TODO(native-review)
      tue: 'Kab', // TODO(native-review)
      wed: 'Gtu', // TODO(native-review)
      thu: 'Kan', // TODO(native-review)
      fri: 'Gnu', // TODO(native-review)
      sat: 'Gnd', // TODO(native-review)
      sun: 'Cyu', // TODO(native-review)
    },
    importStatus: {
      locally_used: 'Yakoreshejwe mu Rwanda', // TODO(native-review)
      imported_used: 'Yakoreshejwe, yavuye hanze', // TODO(native-review)
      new_import: 'Nshya yavuye hanze', // TODO(native-review)
    },
    accidentHistory: {
      none_reported: 'Nta mpanuka yatangajwe', // TODO(native-review)
      minor_repaired: 'Yangiritse gato, yarakozwe', // TODO(native-review)
      major_repaired: 'Yangiritse cyane, yarakozwe', // TODO(native-review)
      unknown: 'Ntibizwi', // TODO(native-review)
    },
    serviceHistory: {
      full_dealer: "Yitaweho n'umucuruzi wemewe igihe cyose", // TODO(native-review)
      full_independent: 'Yitaweho na garage yigenga igihe cyose', // TODO(native-review)
      partial: "Amakuru amwe y'isuzuma", // TODO(native-review)
      none: "Nta makuru y'isuzuma", // TODO(native-review)
    },
    vatInfo: {
      included: 'TVA irimo', // TODO(native-review)
      excluded: 'TVA ntirimo', // TODO(native-review)
      not_applicable: 'TVA ntireba iki gicuruzwa', // TODO(native-review)
    },
    steering: {
      left: 'Ivolanti iri ibumoso', // TODO(native-review)
      right: 'Ivolanti iri iburyo', // TODO(native-review)
    },
    returnPolicy: {
      none: 'Nta gusubiza', // TODO(native-review)
      exchange_7_days: 'Guhinduranya mu minsi 7', // TODO(native-review)
      return_7_days_unused: 'Gusubiza mu minsi 7 kitarakoreshwa', // TODO(native-review)
      return_14_days_unused: 'Gusubiza mu minsi 14 kitarakoreshwa', // TODO(native-review)
    },
    mediaKind: {
      exterior: 'Inyuma', // TODO(native-review)
      interior: 'Imbere', // TODO(native-review)
      engine: 'Moteri', // TODO(native-review)
      odometer: 'Kilometero', // TODO(native-review)
      cutout: 'Ifoto yakaswe', // TODO(native-review)
      spin: '360°',
      part_number: "Nimero y'igikoresho", // TODO(native-review)
      packaging: 'Ipaki', // TODO(native-review)
    },
    carSort: {
      newest: 'Ibishya mbere', // TODO(native-review)
      price_asc: 'Igiciro: gito ujya hejuru', // TODO(native-review)
      price_desc: 'Igiciro: kinini ujya hasi', // TODO(native-review)
      mileage_asc: 'Kilometero nke mbere', // TODO(native-review)
    },
    partSort: {
      relevance: 'Ibihuye cyane', // TODO(native-review)
      newest: 'Ibishya mbere', // TODO(native-review)
      price_asc: 'Igiciro gito mbere', // TODO(native-review)
    },
    availability: {
      in_stock: 'Birahari',
      to_order: 'Biratumizwa', // TODO(native-review)
    },
    moderationMode: {
      all_listings: 'Suzuma amatangazo yose', // TODO(native-review)
      new_sellers_only: 'Suzuma abagurisha bashya gusa', // TODO(native-review)
    },
  },
  verification: {
    scope: {
      business_registration:
        "Iyandikwa ry'ubucuruzi ryagenzuwe muri RDB ku wa {date}. AUTOCROSS ntisuzuma imodoka cyangwa ibikoresho.", // TODO(native-review)
      business_registration_premises:
        "Iyandikwa ry'ubucuruzi ryagenzuwe muri RDB kandi aho bukorera harasuwe ku wa {date}. AUTOCROSS ntisuzuma imodoka cyangwa ibikoresho.", // TODO(native-review)
      identity:
        'Indangamuntu yagenzuwe ku wa {date}. AUTOCROSS ntisuzuma imodoka cyangwa ibikoresho.', // TODO(native-review)
    },
    notVerifiedNote: 'Uyu mucuruzi ntaremezwa na AUTOCROSS.', // TODO(native-review)
    pendingNote: 'Igenzura riracyakorwa.', // TODO(native-review)
  },
  stock: {
    inStock: 'Birahari',
    lowStock: { one: 'Hasigaye {count} gusa', other: 'Hasigaye {count} gusa' }, // TODO(native-review)
    quantity: { one: '{count} birahari', other: '{count} birahari' }, // TODO(native-review)
    outOfStock: 'Byashize', // TODO(native-review)
    confirmAvailability: 'Banza ubaze ugurisha niba bihari', // TODO(native-review)
    updated: 'Ububiko bwavuguruwe {when}', // TODO(native-review)
  },
  fitment: {
    fits: 'Bijyana na {vehicle}', // TODO(native-review)
    fitsWithSource: 'Bijyana na {vehicle} · {source}', // TODO(native-review)
    universal: 'Bijyana na zose', // TODO(native-review)
    noMatch: 'Nta makuru yerekana ko bijyana na {vehicle}', // TODO(native-review)
    checkWithSeller: "Ntibyemejwe ko bijyana. Baza ugurisha nimero y'igikoresho.", // TODO(native-review)
  },
  contact: {
    call: 'Hamagara', // TODO(native-review)
    whatsapp: 'WhatsApp',
    whatsappSeller: 'Andikira ugurisha kuri WhatsApp', // TODO(native-review)
    showContacts: 'Erekana nimero', // TODO(native-review)
    hideContacts: 'Hisha nimero', // TODO(native-review)
    phone: 'Telefoni', // TODO(native-review)
    whatsappNumber: 'WhatsApp',
    whatsappMessage: 'Muraho, nshishikajwe na {title} ({ref}) kuri AUTOCROSS. Iracyahari?', // TODO(native-review)
    demoCall: 'Igerageza: hamagara {number}', // TODO(native-review)
    demoWhatsapp: 'Igerageza: WhatsApp {number}', // TODO(native-review)
    demoNote: "Mu igerageza amahuza ntafunguka, bityo nimero z'igerageza ntizihamagarwa.", // TODO(native-review)
    channelHidden: 'Uyu mucuruzi ntakira amaterefone', // TODO(native-review)
    noPublicChannels: 'Uyu mucuruzi nta nimero yatangaje.', // TODO(native-review)
    recorded: 'Ugurisha azabona ko wamuvugishije.', // TODO(native-review)
  },
  errors: {
    generic: 'Hari ikitagenze neza.', // TODO(native-review)
    loadFailed: 'Ntibyashobotse gufunguka. Reba murandasi yawe wongere ugerageze.', // TODO(native-review)
    notFound: 'Iyi paji ntiyabonetse.', // TODO(native-review)
    listingNotFound: 'Iri tangazo ntirikiboneka.', // TODO(native-review)
    forbidden: 'Nta burenganzira ufite kuri iyi paji.', // TODO(native-review)
    unauthorized: 'Injira kugira ngo ukomeze.', // TODO(native-review)
    validation: 'Reba ahagaragajwe.', // TODO(native-review)
    conflict: 'Ibi byamaze gukorwa.', // TODO(native-review)
    rateLimited: 'Tegereza iminota mike mbere yo kongera kugerageza.', // TODO(native-review)
    offline: 'Nta murandasi ufite.', // TODO(native-review)
  },
  validation: {
    required: 'Birakenewe', // TODO(native-review)
    phone: 'Andika nimero ya telefoni yo mu Rwanda, urugero 078 123 4567', // TODO(native-review)
    email: 'Andika imeri nyayo', // TODO(native-review)
    otp: "Andika kode y'imibare 6", // TODO(native-review)
    otpWrong: 'Iyo kode si yo. Mu igerageza koresha {code}.', // TODO(native-review)
    minLength: 'Koresha nibura inyuguti {count}', // TODO(native-review)
    maxLength: 'Koresha inyuguti zitarenze {count}', // TODO(native-review)
    number: 'Andika umubare', // TODO(native-review)
    positive: 'Andika amafaranga arenze zeru', // TODO(native-review)
    yearRange: 'Andika umwaka uri hagati ya {min} na {max}', // TODO(native-review)
    fileType: 'Koresha JPG, PNG, WebP cyangwa AVIF', // TODO(native-review)
    fileSize: 'Buri foto igomba kuba MB 8 cyangwa munsi', // TODO(native-review)
    photoCountMin: {
      one: 'Shyiraho nibura ifoto {count}',
      other: 'Shyiraho nibura amafoto {count}',
    }, // TODO(native-review)
    photoCountMax: { one: 'Nturenze ifoto {count}', other: 'Nturenze amafoto {count}' }, // TODO(native-review)
  },
  notifications: {
    saved_search_match: {
      one: 'Igisubizo gishya {count} kuri “{label}”', // TODO(native-review)
      other: 'Ibisubizo bishya {count} kuri “{label}”', // TODO(native-review)
    },
    listing_approved: '{title} ryatangajwe', // TODO(native-review)
    listing_changes_requested: 'Hasabwe impinduka kuri {title}: {reason}', // TODO(native-review)
    listing_rejected: '{title} ntiryemewe: {reason}', // TODO(native-review)
    listing_expiring: {
      one: '{title} rizarangira mu munsi {count}', // TODO(native-review)
      other: '{title} rizarangira mu minsi {count}', // TODO(native-review)
    },
    new_enquiry: 'Ubusabe bushya bwa {channel} kuri {title}', // TODO(native-review)
    low_stock: {
      one: 'Hasigaye {count} gusa kuri {title}', // TODO(native-review)
      other: 'Hasigaye {count} gusa kuri {title}', // TODO(native-review)
    },
    report_received: 'Raporo nshya kuri {title}: {reason}', // TODO(native-review)
    report_resolved: 'Raporo yawe kuri {title} yasuzumwe', // TODO(native-review)
    verification_submitted: "{name} yohereje inyandiko z'igenzura", // TODO(native-review)
    verification_decided: 'Igenzura rya {name}: {status}', // TODO(native-review)
    promotion_requested: 'Hasabwe kwamamaza {title}', // TODO(native-review)
    promotion_decided: 'Kwamamaza {title}: {status}', // TODO(native-review)
    empty: 'Nta butumwa buraza', // TODO(native-review)
    markAllRead: 'Byose byasomwe', // TODO(native-review)
    unread: { one: '{count} bitarasomwa', other: '{count} bitarasomwa' }, // TODO(native-review)
  },
  auth: {
    loginTitle: 'Injira kugira ngo ukomeze', // TODO(native-review)
    loginBody: {
      favorite: 'Injira kugira ngo ubike ibyo ukunda ku bikoresho byose.', // TODO(native-review)
      savedSearch: 'Injira kugira ngo ubike iri shakisha kandi ubone imenyesha.', // TODO(native-review)
      report: 'Injira kugira ngo utange raporo. Raporo ziba ibanga.', // TODO(native-review)
      sell: 'Injira kugira ngo utangire kugurisha. Bimara umunota umwe.', // TODO(native-review)
      generic: 'Injira kugira ngo ukomeze.', // TODO(native-review)
    },
    phoneLabel: 'Nimero ya telefoni', // TODO(native-review)
    phonePlaceholder: '78 123 4567',
    sendCode: 'Ohereza kode', // TODO(native-review)
    codeLabel: 'Kode yo kwemeza', // TODO(native-review)
    codeSentTo: 'Twohereje kode kuri {phone}', // TODO(native-review)
    demoCode: "Kode y'igerageza: {code}", // TODO(native-review)
    verify: 'Emeza ukomeze', // TODO(native-review)
    loggedInAs: 'Winjiye nka {name}', // TODO(native-review)
    loggedOut: 'Wasohotse', // TODO(native-review)
  },
  demo: {
    viewAs: 'Reba nka', // TODO(native-review)
    viewingAs: 'Urareba nka {role}', // TODO(native-review)
    resetDemo: 'Subiramo igerageza', // TODO(native-review)
    resetTitle: 'Gusubiramo igerageza?', // TODO(native-review)
    resetBody:
      "Ibi bisiba ibyo ukunda, ishakisha ryabitswe, ubusabe, inyandiko, amafoto washyizeho n'izindi mpinduka zose zakorewe kuri iyi mashakisha.", // TODO(native-review)
    resetDone: 'Igerageza ryasubiwemo', // TODO(native-review)
    roleSwitched: 'Ubu urareba nka {role}', // TODO(native-review)
  },
  footer: {
    about: 'Abo turi bo', // TODO(native-review)
    contact: 'Twandikire', // TODO(native-review)
    help: 'Ubufasha', // TODO(native-review)
    safety: 'Umutekano', // TODO(native-review)
    terms: 'Amategeko', // TODO(native-review)
    privacy: "Ibanga ry'amakuru", // TODO(native-review)
    credits: 'Abafotoye amafoto', // TODO(native-review)
    rights: '© {year} {brand}',
    madeIn: "Byakorewe abaguzi n'abagurisha bo mu Rwanda", // TODO(native-review)
  },
  a11y: {
    openMenu: 'Fungura ibikubiyemo', // TODO(native-review)
    closeMenu: 'Funga ibikubiyemo', // TODO(native-review)
    addFavorite: 'Bika mu byo ukunda', // TODO(native-review)
    removeFavorite: 'Kura mu byo ukunda', // TODO(native-review)
    moreActions: 'Ibindi bikorwa', // TODO(native-review)
    previousImage: 'Ifoto ibanza', // TODO(native-review)
    nextImage: 'Ifoto ikurikira', // TODO(native-review)
    goToSlide: 'Jya ku ifoto {index}', // TODO(native-review)
    unreadNotifications: 'Ufite imenyesha utarasoma', // TODO(native-review)
    selectLanguage: 'Hitamo ururimi', // TODO(native-review)
    selectDistrict: 'Hitamo akarere', // TODO(native-review)
    removeFilter: 'Kuraho {label}', // TODO(native-review)
    copyValue: 'Koporora {label}', // TODO(native-review)
    loadingContent: 'Birimo gufunguka', // TODO(native-review)
    pagination: 'Amapaji', // TODO(native-review)
    breadcrumb: 'Aho uri', // TODO(native-review)
    carousel: 'Urukurikirane', // TODO(native-review)
    slide: 'Igice', // TODO(native-review)
    sliderValue: 'Agaciro {index} kuri {total}', // TODO(native-review)
  },
}
