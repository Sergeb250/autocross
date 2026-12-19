import type { Translation } from '@/lib/i18n/types'
import type { discoveryEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const discoveryRw: Translation<typeof discoveryEn> = {
  meta: {
    home: 'Ahabanza',
    cars: 'Imodoka zigurishwa',
    carDetail: "Ibisobanuro by'imodoka", // TODO(native-review)
    showroom: 'Imurika', // TODO(native-review)
  },
  home: {
    headline: 'Shaka imodoka yawe itaha cyangwa igikoresho nyacyo.', // TODO(native-review)
    subline: "Abacuruzi b'imodoka n'amaduka y'ibikoresho byemejwe mu Rwanda hose.", // TODO(native-review)
    searchLabel: 'Shakisha',
    searchCars: 'Gerageza RAV4 2019 cyangwa Hilux', // TODO(native-review)
    searchParts: 'Gerageza feri cyangwa 04465', // TODO(native-review)
    searchButton: 'Shakisha',
    openFilters: 'Fungura iyungurura', // TODO(native-review)
    scopeLabel: 'Urashaka iki', // TODO(native-review)
    bodyTypes: "Ubwoko bw'imodoka", // TODO(native-review)
    allCars: 'Imodoka zose', // TODO(native-review)
    browseByMake: 'Hitamo ikirango', // TODO(native-review)
    moreMakes: 'Ibindi', // TODO(native-review)
    seeAllCars: 'Reba imodoka zose', // TODO(native-review)
    shopByVehicle: {
      title: "Gura ibikoresho bijyanye n'imodoka yawe", // TODO(native-review)
      body: "Hitamo ikirango, ubwoko n'umwaka by'imodoka yawe. Ibikoresho bifite amakuru yemeza ko bijyana nayo birangwa, hamwe n'aho ayo makuru yaturutse.", // TODO(native-review)
      cta: 'Shaka ibikoresho', // TODO(native-review)
      note: "Guhuza bigenzurwa hakoreshejwe amakuru yemeza ko bijyana, si izina ry'igikoresho.", // TODO(native-review)
    },
    sell: {
      title: 'Ugurisha imodoka cyangwa ibikoresho?', // TODO(native-review)
      body: 'Shyiraho itangazo mu minota mike. Abaguzi baraguhamagara cyangwa bakakwandikira kuri WhatsApp.', // TODO(native-review)
      cta: 'Tangira kugurisha', // TODO(native-review)
      liveCars: 'Imodoka ziri ku isoko', // TODO(native-review)
      liveParts: 'Ibikoresho biri ku isoko', // TODO(native-review)
      point1: 'Buri tangazo rirasuzumwa mbere yo kujya ahagaragara.', // TODO(native-review)
      point2: 'Ni wowe uhitamo uburyo abaguzi bakubonaho.', // TODO(native-review)
    },
    safety: {
      title: 'Gura utekanye', // TODO(native-review)
      tip1: "Muhurire ahantu hahurira abantu benshi ku manywa, uzane n'undi muntu.", // TODO(native-review)
      tip2: "Banza ugereranye VIN n'ikarita iranga imodoka mbere yo kwishyura.", // TODO(native-review)
      tip3: 'Ntuzigere wishyura avansi ku modoka cyangwa igikoresho utarabona.', // TODO(native-review)
      cta: "Izindi nama z'umutekano", // TODO(native-review)
      body: 'Ingamba eshatu zikurinda muri buri gikorwa, uwo ugurisha uwo ari we wese.', // TODO(native-review)
    },
    signedInAs: 'Winjiye', // TODO(native-review)
    liveNow: "Imodoka {cars} n'ibikoresho {parts} biri ku isoko ubu", // TODO(native-review)
    featured: {
      label: 'Imodoka zatoranyijwe', // TODO(native-review)
      title: 'Zatoranyijwe', // TODO(native-review)
      goTo: 'Erekana {title}', // TODO(native-review)
      eyebrow: { one: 'Itangazo {count} ryatoranyijwe', other: 'Amatangazo {count} yatoranyijwe' }, // TODO(native-review)
      gridTitle: 'Zatoranyijwe muri iki cyumweru', // TODO(native-review)
      body: 'Amatangazo afite umwanya wihariye wemejwe na AUTOCROSS.', // TODO(native-review)
    },
    panel: {
      label: 'Shakisha imodoka',
      optionCount: '{label} ({count})',
      maxPrice: 'Igiciro kinini', // TODO(native-review)
      title: 'Yungurura imodoka', // TODO(native-review)
      body: "Hitamo ikirango, ubwoko, imiterere n'ingengo y'imari. Umubare uhinduka uko uhitamo.", // TODO(native-review)
    },
    suggest: {
      label: 'Ibyo wakwifuza gushakisha', // TODO(native-review)
      searchCars: 'Shakisha imodoka “{query}”', // TODO(native-review)
      searchParts: "Shakisha ibikoresho by'imodoka “{query}”", // TODO(native-review)
      models: 'Ubwoko', // TODO(native-review)
      parts: 'Ibikoresho', // TODO(native-review)
      sellers: 'Abagurisha', // TODO(native-review)
    },
    budget: {
      title: "Gura ukurikije ingengo y'imari", // TODO(native-review)
      upTo: 'Kugeza kuri {price}', // TODO(native-review)
      between: '{min} kugeza {max}', // TODO(native-review)
      over: 'Hejuru ya {price}', // TODO(native-review)
    },
    liveBadge: 'Amatangazo yose', // TODO(native-review)
    makesEyebrow: { one: 'Ikirango {count}', other: 'Ibirango {count}' }, // TODO(native-review)
    browseByMakeBody: 'Ibirango byose bifite imodoka zigurishwa ubu, n’imibare yazo.', // TODO(native-review)
    allSellers: 'Abagurisha bose', // TODO(native-review)
    recentlyViewedBody: 'Komeza aho wari ugeze.', // TODO(native-review)
    makeLink: { one: '{make}, imodoka {count}', other: '{make}, imodoka {count}' }, // TODO(native-review)
    aToZ: 'A–Z',
    allMakes: 'Ibirango byose', // TODO(native-review)
    allMakesBody: {
      one: 'Ikirango {count} gifite imodoka zigurishwa',
      other: 'Ibirango {count} bifite imodoka zigurishwa',
    }, // TODO(native-review)
    carsCount: { one: 'Imodoka {count}', other: 'Imodoka {count}' }, // TODO(native-review)
    partsCount: { one: 'Igikoresho {count}', other: 'Ibikoresho {count}' }, // TODO(native-review)
    newArrivals: 'Izageze vuba', // TODO(native-review)
    newArrivalsBody: 'Imodoka ziheruka gushyirwa ku isoko mu Rwanda.', // TODO(native-review)
    popularParts: 'Ibikoresho bikunzwe', // TODO(native-review)
    popularPartsBody: 'Ibyo abaguzi bafungura cyane uku kwezi.', // TODO(native-review)
    verifiedSellers: 'Abagurisha bemejwe', // TODO(native-review)
    verifiedSellersBody: "Abacuruzi n'amaduka AUTOCROSS yagenzuriye iyandikwa.", // TODO(native-review)
    recentlyViewed: 'Ibyo uheruka kureba', // TODO(native-review)
    shopByBody: "Hitamo ubwoko bw'imodoka", // TODO(native-review)
    fromPrice: 'Guhera kuri {price}', // TODO(native-review)
  },
  cars: {
    showing: '{from}–{to} muri {total}',
    titleFor: '{name} zigurishwa', // TODO(native-review)
    saveSearch: 'Bika ishakisha', // TODO(native-review)
    save: 'Bika', // TODO(native-review)
    saved: 'Ishakisha ryabitswe. Tuzakumenyesha izindi nshya.', // TODO(native-review)
    viewSaved: 'Reba', // TODO(native-review)
    saveFailed: 'Ntitwashoboye kubika iri shakisha. Ongera ugerageze.', // TODO(native-review)
    errorTitle: 'Ntitwashoboye gufungura imodoka', // TODO(native-review)
    emptyTitle: "Nta modoka zihuye n'ibyo wahisemo", // TODO(native-review)
    emptyRelax: 'Gerageza gukuraho {filter} urebe izindi modoka.', // TODO(native-review)
    emptyNone: 'Nta modoka ziri ku isoko ubu. Uzagaruke vuba.', // TODO(native-review)
    removeFilter: 'Kuraho {filter}', // TODO(native-review)
    rangeField: {
      price: 'igiciro', // TODO(native-review)
      year: 'imyaka', // TODO(native-review)
      km: 'ibirometero', // TODO(native-review)
      engine: 'ingano ya moteri', // TODO(native-review)
    },
  },
  showroom: {
    paint: 'Irangi', // TODO(native-review)
    counter: '{index} / {total}',
    swipe: 'Kurura urebe izindi', // TODO(native-review)
    stage: 'Imodoka zatoranyijwe', // TODO(native-review)
    thumbnails: 'Imodoka zose zatoranyijwe', // TODO(native-review)
    showCar: 'Erekana {title}', // TODO(native-review)
    thousandKm: 'k km',
    emptyTitle: 'Nta modoka zatoranyijwe ubu', // TODO(native-review)
    emptyBody: 'Amatangazo yatoranyijwe agaragara hano. Hagati aho reba imodoka zose zigurishwa.', // TODO(native-review)
  },
  detail: {
    notFoundBody:
      'Ishobora kuba yaragurishijwe cyangwa ugurisha yarayikuyeho. Izindi modoka zisa nayo ziracyagurishwa.', // TODO(native-review)
    exterior: 'Inyuma', // TODO(native-review)
    interior: 'Imbere', // TODO(native-review)
    alsoAvailable: 'Iboneka no mu yandi mabara', // TODO(native-review)
    specs: 'Ibiyiranga', // TODO(native-review)
    sellerTitle: "Ugurisha n'aho kuyirebera", // TODO(native-review)
    viewing: 'Aho kuyirebera', // TODO(native-review)
    language: "Ururimi rw'ibisobanuro", // TODO(native-review)
    similar: 'Imodoka zisa nayo', // TODO(native-review)
    safetyTitle: 'Mbere yo kwishyura', // TODO(native-review)
    safetyBody:
      "Reba imodoka imbonankubone, ugereranye VIN n'ikarita iyiranga, kandi ntuzigere wohereza avansi.", // TODO(native-review)
    spec: {
      engine: 'Moteri', // TODO(native-review)
      power: 'Imbaraga', // TODO(native-review)
      battery: 'Batiri', // TODO(native-review)
      cylinders: 'Silinderi', // TODO(native-review)
      steering: 'Ruhago', // TODO(native-review)
      doorsSeats: "Inzugi n'intebe", // TODO(native-review)
      origin: 'Yaturutse', // TODO(native-review)
      ref: "Nimero y'itangazo", // TODO(native-review)
      vin: 'VIN',
      plate: 'Pulaki', // TODO(native-review)
    },
    history: {
      title: 'Amateka', // TODO(native-review)
      accident: 'Impanuka', // TODO(native-review)
      service: 'Amateka yo kuyitaho', // TODO(native-review)
      issues: 'Ibibazo bizwi', // TODO(native-review)
      issuesDeclared: 'Ugurisha yatangaje ibibazo bizwi', // TODO(native-review)
      noIssues: 'Nta na kimwe cyatangajwe', // TODO(native-review)
      origin: 'Inkomoko na gasutamo', // TODO(native-review)
      customsCleared: 'Imisoro ya gasutamo yarishyuwe.', // TODO(native-review)
      customsPending: 'Gasutamo ntiyemejwe. Saba ugurisha impapuro.', // TODO(native-review)
      owners: 'Ba nyirayo babanje', // TODO(native-review)
      inspection: 'Igenzura', // TODO(native-review)
      inspectedBy: '{by}, {date}',
      noInspection: "Nta raporo y'igenzura", // TODO(native-review)
    },
  },
}
