import type { Translation } from '@/lib/i18n/types'
import type { shellEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const shellRw: Translation<typeof shellEn> = {
  brand: {
    home: 'Ahabanza ha {brand}', // TODO(native-review)
  },
  search: {
    placeholder: "Shakisha imodoka, ubwoko cyangwa nimero y'igikoresho", // TODO(native-review)
    placeholderCars: 'Ikirango, ubwoko cyangwa umwaka, urugero RAV4 2019', // TODO(native-review)
    placeholderParts: "Izina cyangwa nimero y'igikoresho, urugero 04465-42180", // TODO(native-review)
    hintCars: 'Gerageza “RAV4 2019”', // TODO(native-review)
    hintParts: 'Gerageza “04465-42180”', // TODO(native-review)
    scope: 'Shakisha muri', // TODO(native-review)
    open: 'Fungura ishakisha', // TODO(native-review)
    title: 'Shakisha kuri {brand}', // TODO(native-review)
    description:
      "Shaka imodoka ukoresheje ikirango, ubwoko cyangwa umwaka, n'ibikoresho ukoresheje izina cyangwa nimero yabyo.", // TODO(native-review)
  },
  district: {
    current: 'Akarere: {district}', // TODO(native-review)
    title: 'Hitamo akarere kawe', // TODO(native-review)
    hint: 'Bibikwa muri iyi mashakisha.', // TODO(native-review)
    filter: 'Shaka akarere', // TODO(native-review)
    empty: 'Nta karere kabonetse', // TODO(native-review)
  },
  favorites: {
    count: { one: 'Cyabitswe {count}', other: 'Byabitswe {count}' }, // TODO(native-review)
  },
  notifications: {
    emptyBody:
      "Ibisubizo, ibihuye n'ishakisha wabitse n'amakuru ku matangazo yawe bigaragara hano.", // TODO(native-review)
    visitorBody:
      "Injira kugira ngo ubone imenyesha ku ishakisha wabitse no ku matangazo yawe.", // TODO(native-review)
  },
  account: {
    menu: 'Ibikubiyemo bya konti', // TODO(native-review)
  },
  language: {
    switchToEnglish: 'Hindura ujye mu Cyongereza', // TODO(native-review)
    switchToKinyarwanda: 'Hindura ujye mu Kinyarwanda', // TODO(native-review)
  },
  footer: {
    marketplace: 'Isoko', // TODO(native-review)
    sellers: "Abacuruzi n'amaduka", // TODO(native-review)
    support: 'Ubufasha', // TODO(native-review)
    company: 'Ikigo', // TODO(native-review)
    supportLine: "Ufite ikibazo ku itangazo cyangwa kuri konti yawe?", // TODO(native-review)
    callOrWhatsapp: 'Hamagara cyangwa wandike kuri WhatsApp {phone}', // TODO(native-review)
  },
  portal: {
    viewSite: 'Reba isoko', // TODO(native-review)
    newListing: 'Itangazo rishya', // TODO(native-review)
    newCar: 'Imodoka', // TODO(native-review)
    newPart: "Igikoresho cy'imodoka", // TODO(native-review)
  },
  dashboardNav: {
    overview: 'Incamake', // TODO(native-review)
    inventory: 'Ububiko', // TODO(native-review)
    drafts: 'Ibitarangiye', // TODO(native-review)
    stock: 'Ibiri mu bubiko', // TODO(native-review)
    enquiries: 'Ubusabe', // TODO(native-review)
    performance: 'Imikorere', // TODO(native-review)
    promotions: 'Kwamamaza', // TODO(native-review)
    business: "Umwirondoro w'ubucuruzi", // TODO(native-review)
    team: 'Itsinda', // TODO(native-review)
    verification: 'Igenzura', // TODO(native-review)
    sectionListings: 'Amatangazo', // TODO(native-review)
    sectionSales: 'Abakiriya no gutera imbere', // TODO(native-review)
    sectionBusiness: 'Ubucuruzi', // TODO(native-review)
  },
  accountNav: {
    overview: 'Incamake', // TODO(native-review)
    favorites: 'Ibyo nakunze', // TODO(native-review)
    savedSearches: 'Ubushakashatsi wabitse', // TODO(native-review)
    recentlyViewed: 'Ibyo warebye vuba', // TODO(native-review)
    enquiries: 'Ubusabe', // TODO(native-review)
    notifications: 'Imenyesha', // TODO(native-review)
    profile: 'Umwirondoro', // TODO(native-review)
    security: 'Umutekano', // TODO(native-review)
    privacy: 'Ubuzima bwite', // TODO(native-review)
    settings: 'Ibyo uhitamo', // TODO(native-review)
    help: 'Ubufasha', // TODO(native-review)
    demo: "Ibikoresho by'igerageza", // TODO(native-review)
    sectionActivity: 'Kugura', // TODO(native-review)
    sectionAccount: 'Konti', // TODO(native-review)
    title: 'Konti yanjye', // TODO(native-review)
  },
  adminNav: {
    dashboard: 'Imbonerahamwe', // TODO(native-review)
    review: 'Ibitegereje isuzuma', // TODO(native-review)
    reports: 'Raporo', // TODO(native-review)
    verification: 'Igenzura', // TODO(native-review)
    users: 'Abakoresha', // TODO(native-review)
    businesses: 'Ubucuruzi', // TODO(native-review)
    catalogue: 'Kataloge', // TODO(native-review)
    promotions: 'Kwamamaza', // TODO(native-review)
    localization: 'Indimi', // TODO(native-review)
    audit: "Igitabo cy'ibikorwa", // TODO(native-review)
    settings: 'Igenamiterere', // TODO(native-review)
    returns: "Igenzura ry'ibyapa", // TODO(native-review)
    access: "Uburenganzira bw'abakozi", // TODO(native-review)
    permissions: 'Uburenganzira', // TODO(native-review)
    sensitiveSettings: "Igenamiterere ry'ingenzi", // TODO(native-review)
    securityLog: "Igitabo cy'umutekano", // TODO(native-review)
    sectionModeration: 'Igenzura', // TODO(native-review)
    sectionDirectory: 'Ububiko bw\'abakoresha', // TODO(native-review)
    sectionMarketplace: 'Isoko', // TODO(native-review)
    sectionPlatform: 'Urubuga', // TODO(native-review)
    sectionOwner: 'Nyir’urubuga', // TODO(native-review)
  },
  routeError: {
    body: 'Iyi paji ntiyafungutse. Reba interineti yawe, hanyuma wongere ugerageze.', // TODO(native-review)
    notFoundBody: 'Ihuza rishobora kuba rishaje, cyangwa paji yimuwe.', // TODO(native-review)
    code: 'Ikosa {code}', // TODO(native-review)
  },
}
