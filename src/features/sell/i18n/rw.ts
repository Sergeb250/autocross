import type { Translation } from '@/lib/i18n/types'
import type { sellEn } from './en'

/** Kinyarwanda copy. Every string that is not one of the brief's exact terms is marked TODO(native-review). */
export const sellRw: Translation<typeof sellEn> = {
  meta: {
    sell: 'Gurisha',
    sellCar: 'Gurisha imodoka', // TODO(native-review)
    sellPart: 'Gurisha igikoresho', // TODO(native-review)
    editCar: "Hindura itangazo ry'imodoka", // TODO(native-review)
    editPart: "Hindura itangazo ry'igikoresho", // TODO(native-review)
  },
  hub: {
    eyebrow: 'Gurisha kuri AUTOCROSS', // TODO(native-review)
    title: 'Urashaka kugurisha iki?', // TODO(native-review)
    body: "Kora itangazo mu minota mike. Umugenzuzi arirebe mbere y'uko rijya ahagaragara, hanyuma abaguzi bakuvugishe.", // TODO(native-review)
    car: {
      title: 'Imodoka',
      body: "Ikirango, ubwoko, umwaka, amafoto n'igiciro. Amafoto 4 kugeza kuri 20.",
    }, // TODO(native-review)
    part: {
      title: "Igikoresho cy'imodoka",
      body: "Nimero y'igikoresho, imodoka gihura nazo, uko kimeze, ibihari n'igiciro.",
    }, // TODO(native-review)
    start: 'Tangira', // TODO(native-review)
    drafts: 'Komeza inyandiko', // TODO(native-review)
    draftUpdated: 'Yabitswe {time}', // TODO(native-review)
    untitledCar: "Inyandiko y'imodoka", // TODO(native-review)
    untitledPart: "Inyandiko y'igikoresho", // TODO(native-review)
    deleteDraft: 'Siba inyandiko', // TODO(native-review)
    login: {
      title: 'Injira kugira ngo ugurishe', // TODO(native-review)
      body: 'Kugurisha bisaba nimero ya telefoni kugira ngo abaguzi bakubone. Injira ukoresheje kode ya demo.', // TODO(native-review)
      cta: 'Injira ugurishe', // TODO(native-review)
    },
    buyer: {
      title: 'Gurisha ukoresheje iyi konti', // TODO(native-review)
      body: 'Ibyo wakunze n’ishakisha wabitse bizagumaho. Abaguzi bazashobora kuguhamagara kuri nimero igaragara ku matangazo yawe.', // TODO(native-review)
      cta: 'Tangira kugurisha', // TODO(native-review)
    },
    staff:
      "Abagenzuzi n'abayobozi ntibashobora gushyiraho amatangazo. Hindura uruhare muri menu ya konti.", // TODO(native-review)
    tips: {
      title: 'Mbere yo gutangira', // TODO(native-review)
      photos:
        'Fata amafoto ku manywa: imbere, inyuma, impande zombi, imbere mu modoka, moteri na kilometero.', // TODO(native-review)
      papers: "Tegura VIN na pulaki. Biguma ari ibanga, bibonwa n'abagenzuzi gusa.", // TODO(native-review)
      price: "Reba amatangazo asa n'iryawe kugira ngo igiciro cyawe gishoboke.", // TODO(native-review)
    },
  },
  wizard: {
    stepOf: 'Intambwe {current} kuri {total}', // TODO(native-review)
    back: 'Subira inyuma', // TODO(native-review)
    next: 'Komeza', // TODO(native-review)
    saving: 'Birabikwa…', // TODO(native-review)
    saved: 'Inyandiko yabitswe {time}', // TODO(native-review)
    notSaved: 'Ntibirabikwa', // TODO(native-review)
    submit: 'Ohereza isuzumwa', // TODO(native-review)
    saveChanges: 'Bika impinduka', // TODO(native-review)
    submitting: 'Birohereza…', // TODO(native-review)
    leaveTitle: 'Uragenda utarangije?', // TODO(native-review)
    leaveBody: 'Inyandiko yawe yabitswe. Ushobora kuyikomeza nyuma.', // TODO(native-review)
    stay: 'Guma', // TODO(native-review)
    leave: 'Genda', // TODO(native-review)
    fixErrors: 'Reba ahagaragajwe.', // TODO(native-review)
    loadFailed: 'Iri tangazo ntiryafunguwe.', // TODO(native-review)
    notYours: 'Ushobora guhindura amatangazo yawe gusa.', // TODO(native-review)
    doneTitle: 'Byoherejwe gusuzumwa', // TODO(native-review)
    doneBody: 'Umugenzuzi arasuzuma {title}, urabimenyeshwa niriyongera ahagaragara.', // TODO(native-review)
    doneLive: '{title} iri ahagaragara ubu.', // TODO(native-review)
    savedTitle: 'Impinduka zabitswe', // TODO(native-review)
    savedBody: 'Itangazo {title} ryavuguruwe.', // TODO(native-review)
    viewListing: 'Reba itangazo', // TODO(native-review)
    goDashboard: 'Jya ku kibaho', // TODO(native-review)
    sellAnother: 'Gurisha ikindi', // TODO(native-review)
    required: 'Birakenewe', // TODO(native-review)
    optional: 'Si ngombwa', // TODO(native-review)
    private: 'Ibanga', // TODO(native-review)
    privateHint: 'Abagenzuzi gusa ni bo babibona.', // TODO(native-review)
  },
  steps: {
    vehicle: 'Imodoka', // TODO(native-review)
    specs: 'Ibiyiranga', // TODO(native-review)
    price: 'Igiciro',
    history: 'Amateka', // TODO(native-review)
    photos: 'Amafoto', // TODO(native-review)
    location: 'Aho iherereye', // TODO(native-review)
    preview: 'Isuzuma', // TODO(native-review)
    identity: 'Igikoresho', // TODO(native-review)
    fitment: 'Imodoka gihura nazo', // TODO(native-review)
    condition: 'Uko kimeze', // TODO(native-review)
    stock: 'Igiciro n’ibihari', // TODO(native-review)
    pickup: 'Kugifata no kukigeza', // TODO(native-review)
  },
  car: {
    make: 'Ikirango', // TODO(native-review)
    model: 'Ubwoko', // TODO(native-review)
    year: 'Umwaka', // TODO(native-review)
    trim: 'Moteri', // TODO(native-review)
    chooseMake: 'Hitamo ikirango', // TODO(native-review)
    chooseModel: 'Hitamo ubwoko', // TODO(native-review)
    chooseYear: 'Hitamo umwaka', // TODO(native-review)
    chooseTrim: 'Hitamo moteri', // TODO(native-review)
    condition: 'Uko imeze', // TODO(native-review)
    mileage: 'Kilometero', // TODO(native-review)
    doors: 'Inzugi', // TODO(native-review)
    seats: 'Intebe', // TODO(native-review)
    exterior: 'Ibara ryo hanze', // TODO(native-review)
    interior: 'Ibara ryo imbere', // TODO(native-review)
    colourName: "Izina ry'ibara", // TODO(native-review)
    colourNameHint: 'Nk’uko riri ku mpapuro', // TODO(native-review)
    interiorName: "Izina ry'imbere", // TODO(native-review)
    interiorNameHint: 'urugero: uruhu rw’umukara', // TODO(native-review)
    amount: 'Igiciro',
    currency: 'Ifaranga', // TODO(native-review)
    negotiable: 'Igiciro kiraganirwaho', // TODO(native-review)
    finance: 'Inguzanyo irashoboka', // TODO(native-review)
    tradeIn: 'Kugurana biremewe', // TODO(native-review)
    origin: 'Yavuye', // TODO(native-review)
    importStatus: 'Uko yinjiye', // TODO(native-review)
    customs: 'Gasutamo yarangiye', // TODO(native-review)
    accident: "Amateka y'impanuka", // TODO(native-review)
    service: "Amateka y'isuzuma", // TODO(native-review)
    owners: 'Abayitunze mbere', // TODO(native-review)
    vin: 'VIN',
    vinHint: 'Inyuguti 17, ziri ku ikarita', // TODO(native-review)
    plate: 'Pulaki', // TODO(native-review)
    plateHint: 'urugero: RAD 123 A', // TODO(native-review)
    description: 'Ibisobanuro (Icyongereza)', // TODO(native-review)
    descriptionRw: 'Ibisobanuro (Ikinyarwanda)', // TODO(native-review)
    descriptionHint: 'Interuro ebyiri cyangwa eshatu ku modoka yawe.', // TODO(native-review)
    knownIssues: 'Ibibazo bizwi', // TODO(native-review)
    location: 'Imodoka iri he?', // TODO(native-review)
    viewingLocation: 'Aho yarebwa', // TODO(native-review)
    viewingHint: 'urugero: Kacyiru, hafi y’uruziga', // TODO(native-review)
  },
  part: {
    category: 'Icyiciro', // TODO(native-review)
    subcategory: 'Ubwoko', // TODO(native-review)
    chooseCategory: 'Hitamo icyiciro', // TODO(native-review)
    chooseSubcategory: 'Hitamo ubwoko', // TODO(native-review)
    nameEn: "Izina ry'igikoresho (Icyongereza)", // TODO(native-review)
    nameRw: "Izina ry'igikoresho (Ikinyarwanda)", // TODO(native-review)
    brand: 'Ikirango', // TODO(native-review)
    oem: 'Nimero ya OEM', // TODO(native-review)
    oemHint: 'Nk’uko yanditse ku gikoresho', // TODO(native-review)
    alt: 'Izindi nimero', // TODO(native-review)
    altHint: 'Zitandukanye n’akitso', // TODO(native-review)
    description: 'Ibisobanuro', // TODO(native-review)
    universal: 'Gihura na zose', // TODO(native-review)
    universalHint: 'Gihura n’imodoka iyo ari yo yose.', // TODO(native-review)
    fitments: 'Imodoka gihura nazo', // TODO(native-review)
    fitmentsHint: 'Ongeraho umurongo kuri buri bwoko.', // TODO(native-review)
    addFitment: 'Ongeraho imodoka', // TODO(native-review)
    removeFitment: 'Kuraho', // TODO(native-review)
    yearFrom: 'Kuva', // TODO(native-review)
    yearTo: 'Kugeza', // TODO(native-review)
    anyEngine: 'Moteri iyo ari yo yose', // TODO(native-review)
    notes: 'Icyitonderwa', // TODO(native-review)
    notesHint: 'urugero: imbere gusa', // TODO(native-review)
    noFitments: 'Ongeraho nibura imodoka imwe, cyangwa uhitemo “Gihura na zose”.', // TODO(native-review)
    condition: 'Uko kimeze', // TODO(native-review)
    origin: 'Inkomoko', // TODO(native-review)
    authenticity: 'Umwimerere', // TODO(native-review)
    country: 'Cyakorewe', // TODO(native-review)
    warranty: 'Garanti (amezi)', // TODO(native-review)
    returns: 'Gusubiza', // TODO(native-review)
    returnPolicy: {
      none: 'Nta gusubiza', // TODO(native-review)
      exchange_7_days: 'Kugurana mu minsi 7', // TODO(native-review)
      return_7_days_unused: 'Gusubiza mu minsi 7 kidakoreshejwe', // TODO(native-review)
      return_14_days_unused: 'Gusubiza mu minsi 14 kidakoreshejwe', // TODO(native-review)
    },
    price: 'Igiciro',
    wholesale: 'Igiciro cyo kurangura', // TODO(native-review)
    moq: 'Umubare muto wo kugura', // TODO(native-review)
    quantity: 'Umubare uhari', // TODO(native-review)
    discount: 'Igabanywa (%)', // TODO(native-review)
    sku: 'SKU yawe', // TODO(native-review)
    pickup: 'Aho gifatirwa', // TODO(native-review)
    delivery: 'Birashoboka kukigeza', // TODO(native-review)
    deliveryFee: 'Igiciro cyo kukigeza (RWF)', // TODO(native-review)
    eta: 'Igihe cyo kukigeza (amasaha)', // TODO(native-review)
  },
  photos: {
    title: 'Amafoto', // TODO(native-review)
    hintCar: 'Shyiraho amafoto 4 kugeza 20. Iya mbere ni yo y’ibanze.', // TODO(native-review)
    hintPart: 'Shyiraho nibura ifoto imwe.', // TODO(native-review)
    add: 'Ongeraho amafoto', // TODO(native-review)
    drop: 'JPG, PNG, WebP cyangwa AVIF, kugeza kuri MB 8', // TODO(native-review)
    uploading: 'Birashyirwaho {count}…', // TODO(native-review)
    cover: "Iy'ibanze", // TODO(native-review)
    makeCover: "Gira iy'ibanze", // TODO(native-review)
    moveLeft: 'Imbere', // TODO(native-review)
    moveRight: 'Inyuma', // TODO(native-review)
    remove: 'Kuraho ifoto', // TODO(native-review)
    kind: "Ubwoko bw'ifoto", // TODO(native-review)
    count: '{count} kuri {max}', // TODO(native-review)
    tooFew: { one: 'Shyiraho nibura ifoto {count}.', other: 'Shyiraho nibura amafoto {count}.' }, // TODO(native-review)
    tooMany: 'Ushobora gushyiraho amafoto agera kuri {count}.', // TODO(native-review)
    errors: {
      unsupported_type: '{name}: koresha JPG, PNG, WebP cyangwa AVIF.', // TODO(native-review)
      too_large: '{name}: irenze MB 8.', // TODO(native-review)
      empty: '{name}: dosiye irimo ubusa.', // TODO(native-review)
      failed: '{name}: ntibyakunze.', // TODO(native-review)
    },
    retry: 'Ongera ugerageze', // TODO(native-review)
    kinds: {
      exterior: 'Hanze', // TODO(native-review)
      interior: 'Imbere', // TODO(native-review)
      engine: 'Moteri', // TODO(native-review)
      odometer: 'Kilometero', // TODO(native-review)
      cutout: 'Ishusho yakaswe', // TODO(native-review)
      spin: '360°',
      part_number: "Nimero y'igikoresho", // TODO(native-review)
      packaging: 'Igipfunyika', // TODO(native-review)
    },
  },
  preview: {
    title: 'Suzuma itangazo ryawe', // TODO(native-review)
    body: 'Uku ni ko abaguzi bazaribona.', // TODO(native-review)
    edit: 'Hindura', // TODO(native-review)
    noPhotos: 'Nta mafoto', // TODO(native-review)
    review: 'Umugenzuzi asuzuma buri tangazo rishya mbere yo kurishyira ahagaragara.', // TODO(native-review)
  },
  validation: {
    required: 'Birakenewe', // TODO(native-review)
    number: 'Andika umubare', // TODO(native-review)
    min: 'Nibura {min}', // TODO(native-review)
    max: 'Ntibirenze {max}', // TODO(native-review)
    vin: 'VIN igira inyuguti n’imibare 17.', // TODO(native-review)
    plate: 'Andika pulaki nk’uko iri ku modoka.', // TODO(native-review)
    description: 'Andika nibura inyuguti 20.', // TODO(native-review)
    yearRange: 'Umwaka wa mbere ntugomba kurenga uwa nyuma.', // TODO(native-review)
  },
}
