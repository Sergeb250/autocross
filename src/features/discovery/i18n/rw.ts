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
    },
    sell: {
      title: 'Ugurisha imodoka cyangwa ibikoresho?', // TODO(native-review)
      body: 'Shyiraho itangazo mu minota mike. Abaguzi baraguhamagara cyangwa bakakwandikira kuri WhatsApp.', // TODO(native-review)
      cta: 'Tangira kugurisha', // TODO(native-review)
    },
    safety: {
      title: 'Gura utekanye', // TODO(native-review)
      tip1: "Muhurire ahantu hahurira abantu benshi ku manywa, uzane n'undi muntu.", // TODO(native-review)
      tip2: "Banza ugereranye VIN n'ikarita iranga imodoka mbere yo kwishyura.", // TODO(native-review)
      tip3: "Ntuzigere wishyura avansi ku modoka cyangwa igikoresho utarabona.", // TODO(native-review)
      cta: "Izindi nama z'umutekano", // TODO(native-review)
    },
    signedInAs: 'Winjiye', // TODO(native-review)
  },
}
