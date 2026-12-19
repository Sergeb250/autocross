import type { Translation } from '@/lib/i18n/types'
import type { accountEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const accountRw: Translation<typeof accountEn> = {
  meta: {
    favorites: 'Ibyo nkunda', // TODO(native-review)
    savedSearches: 'Ishakisha ryabitswe', // TODO(native-review)
    account: 'Konti',
    login: 'Injira', // TODO(native-review)
    register: 'Fungura konti', // TODO(native-review)
    recover: 'Garura konti', // TODO(native-review)
  },
  languages: {
    en: { name: 'English', hint: 'Use AUTOCROSS in English' },
    rw: { name: 'Ikinyarwanda', hint: 'Koresha AUTOCROSS mu Kinyarwanda' }, // TODO(native-review)
  },
  gate: {
    label: 'Murakaza neza kuri AUTOCROSS', // TODO(native-review)
    step: 'Intambwe ya {step} kuri {total}', // TODO(native-review)
    demo: 'Igerageza', // TODO(native-review)
    language: {
      title: 'Hitamo ururimi', // TODO(native-review)
      body: 'Ushobora kuruhindura igihe cyose ukoresheje buto ya EN/RW.', // TODO(native-review)
    },
    terms: {
      title: 'Mbere yo gutangira', // TODO(native-review)
      body: 'Amabwiriza yacu n’Itangazo ry’ibanga mu magambo make.', // TODO(native-review)
      bullets: {
        marketplace:
          'AUTOCROSS ihuza abaguzi n’abagurisha. Ntitugurisha imodoka cyangwa ibikoresho, kandi ntitwakira amafaranga.', // TODO(native-review)
        inspect: 'Reba imodoka cyangwa igikoresho imbonankubone mbere yo kwishyura.', // TODO(native-review)
        verified:
          'Kwemezwa bisobanura ko twagenzuye ibyangombwa by’ugurisha, si imodoka cyangwa igikoresho.', // TODO(native-review)
        phone: 'Nimero yawe ya telefoni ntigaragara ku matangazo.', // TODO(native-review)
        report:
          'Menyesha itangazo risa nk’aho ritari ryo. Abagenzuzi basuzuma buri cyamenyeshejwe.', // TODO(native-review)
      },
      readTerms: 'Soma Amabwiriza', // TODO(native-review)
      readPrivacy: 'Soma Itangazo ry’ibanga', // TODO(native-review)
      newTab: 'bifungukira mu idirishya rishya', // TODO(native-review)
    },
    phone: {
      title: 'Emeza nimero yawe ya telefoni', // TODO(native-review)
      body: 'Twandika ko wemeye ukoresheje nimero yawe. Kureba no kuvugana n’abagurisha nta kindi bisaba.', // TODO(native-review)
    },
    code: {
      title: 'Andika kode y’imibare 6', // TODO(native-review)
      body: 'Mu igerageza nta SMS yoherezwa: kode igaragara munsi y’aho uyandika.', // TODO(native-review)
    },
    agree: 'Ndemeye, komeza', // TODO(native-review)
    version: 'Amabwiriza verisiyo {version}', // TODO(native-review)
    demoNote: 'Iri ni igerageza: amatangazo, abagurisha n’ibiciro ni ingero.', // TODO(native-review)
  },
  otp: {
    countryCode: '+250',
    phoneHint: 'Nimero ya MTN cyangwa Airtel', // TODO(native-review)
    changeNumber: 'Hindura nimero', // TODO(native-review)
    resendPrompt: 'Ntiwabonye kode?', // TODO(native-review)
    resend: 'Ohereza kode nshya', // TODO(native-review)
    codeResent: 'Kode nshya yoherejwe', // TODO(native-review)
  },
  loginSheet: {
    otherWays: 'Injira ukoresheje imeyili', // TODO(native-review)
    createAccount: 'Fungura konti', // TODO(native-review)
    or: 'cyangwa', // TODO(native-review)
    demoBuyer: 'Komeza nk’umuguzi w’igerageza', // TODO(native-review)
    demoSeller: 'Komeza nk’ugurisha w’igerageza', // TODO(native-review)
    demoHint: 'Kanda rimwe, nta kode: winjira nka {role} w’igerageza.', // TODO(native-review)
  },
  login: {
    title: 'Injira muri konti yawe', // TODO(native-review)
    intro: 'Murakaza neza. Koresha nimero ya telefoni cyangwa imeyili yawe.', // TODO(native-review)
    methods: 'Uburyo bwo kwinjira', // TODO(native-review)
    tabPhone: 'Telefoni', // TODO(native-review)
    tabEmail: 'Imeyili', // TODO(native-review)
    email: 'Imeyili', // TODO(native-review)
    emailPlaceholder: 'izina@example.com', // TODO(native-review)
    password: 'Ijambobanga', // TODO(native-review)
    passwordHint: 'Nibura inyuguti 8', // TODO(native-review)
    forgot: 'Wibagiwe ijambobanga?', // TODO(native-review)
    submit: 'Injira', // TODO(native-review)
    wrongCredentials: 'Imeyili cyangwa ijambobanga si byo.', // TODO(native-review)
    suspended: 'Iyi konti yarahagaritswe. Vugana n’ubufasha.', // TODO(native-review)
    emailDemo:
      'Igerageza: {email} n’ijambobanga iryo ari ryo ryose rifite inyuguti 8 cyangwa zirenga.', // TODO(native-review)
    noAccount: 'Uri mushya kuri AUTOCROSS?', // TODO(native-review)
    createAccount: 'Fungura konti', // TODO(native-review)
    welcome: 'Murakaza neza, {name}', // TODO(native-review)
    demoTitle: 'Inzira z’igerageza', // TODO(native-review)
    demoBody: 'Konti z’ingero zo kugerageza AUTOCROSS. Nta kintu kiva muri iyi mushakisha.', // TODO(native-review)
    viewAsPlaceholder: 'Hitamo uruhare', // TODO(native-review)
  },
  register: {
    title: 'Fungura konti', // TODO(native-review)
    intro:
      'Bika ibyo ukunda n’ishakisha, wakire imenyesha kandi utangire kugurisha. Kureba ntibisaba konti.', // TODO(native-review)
    name: 'Izina rigaragara', // TODO(native-review)
    nameHint: 'Abagurisha barabona iri zina iyo ubavugishije', // TODO(native-review)
    contactLegend: 'Uko tukubona', // TODO(native-review)
    contactHint: 'Andika nimero ya telefoni, imeyili, cyangwa byombi.', // TODO(native-review)
    phone: 'Nimero ya telefoni', // TODO(native-review)
    email: 'Imeyili', // TODO(native-review)
    contactRequired: 'Andika nimero ya telefoni cyangwa imeyili', // TODO(native-review)
    language: 'Ururimi ukunda', // TODO(native-review)
    consent: 'Nemeye Amabwiriza n’Itangazo ry’ibanga', // TODO(native-review)
    consentRequired: 'Emera Amabwiriza n’Itangazo ry’ibanga kugira ngo ukomeze', // TODO(native-review)
    readTerms: 'Soma Amabwiriza', // TODO(native-review)
    readPrivacy: 'Soma Itangazo ry’ibanga', // TODO(native-review)
    submit: 'Fungura konti', // TODO(native-review)
    phoneTaken: 'Hari konti isanzwe ikoresha iyi nimero. Injira aho.', // TODO(native-review)
    emailTaken: 'Hari konti isanzwe ikoresha iyi meyili. Injira aho.', // TODO(native-review)
    haveAccount: 'Usanzwe ufite konti?', // TODO(native-review)
    login: 'Injira', // TODO(native-review)
    created: 'Konti yafunguwe. Murakaza neza, {name}.', // TODO(native-review)
    demoNote: 'Igerageza: konti ibikwa muri iyi mushakisha gusa.', // TODO(native-review)
  },
  recover: {
    title: 'Garura konti yawe', // TODO(native-review)
    intro:
      'Andika nimero ya telefoni cyangwa imeyili iri kuri konti yawe, tukoherereze uburyo bwo kugaruka.', // TODO(native-review)
    field: 'Nimero ya telefoni cyangwa imeyili', // TODO(native-review)
    fieldHint: 'Urugero 078 123 4567 cyangwa izina@example.com', // TODO(native-review)
    invalid: 'Andika nimero ya telefoni yo mu Rwanda cyangwa imeyili', // TODO(native-review)
    submit: 'Ohereza ubutumwa bwo kugarura', // TODO(native-review)
    sentTitle: 'Reba ubutumwa bwawe', // TODO(native-review)
    sentPhone: 'Niba hari konti ikoresha iyi nimero, irabona kode yo kugarura kuri SMS.', // TODO(native-review)
    sentEmail: 'Niba hari konti ikoresha iyi meyili, irabona umuyoboro wo kugarura.', // TODO(native-review)
    reference: 'Nimero y’ikurikirana', // TODO(native-review)
    referenceHint: 'Vuga iyi nimero niba uvugana n’ubufasha.', // TODO(native-review)
    copyReference: 'Koporora nimero y’ikurikirana', // TODO(native-review)
    stuck: 'Ntukigira iyo telefoni cyangwa imeyili?', // TODO(native-review)
    contactSupport: 'Vugana n’ubufasha', // TODO(native-review)
    backToLogin: 'Subira ku kwinjira', // TODO(native-review)
    tryAgain: 'Koresha indi nimero cyangwa imeyili', // TODO(native-review)
    demoNote: 'Igerageza: nta butumwa bwoherezwa.', // TODO(native-review)
  },
  prompt: {
    benefitsLabel: 'Icyo konti ikongerera', // TODO(native-review)
    benefits: {
      favorites: 'Bika ibyo ukunda ku bikoresho byose', // TODO(native-review)
      searches: 'Bika ishakisha, wakire imenyesha ry’ibishya bihuye', // TODO(native-review)
      enquiries: 'Reba abagurisha bose wavugishije', // TODO(native-review)
      sell: 'Shyira imodoka cyangwa ibikoresho ku isoko', // TODO(native-review)
    },
  },
  overview: {
    intro: 'Amatangazo wabitse, ishakisha ryawe n’abagurisha wavugishije.', // TODO(native-review)
    browse: 'Reba isoko', // TODO(native-review)
    kpiLabel: 'Incamake', // TODO(native-review)
    kpi: {
      favorites: 'Amatangazo wabitse', // TODO(native-review)
      savedSearches: 'Ishakisha ryabitswe', // TODO(native-review)
      enquiries: 'Ubusabe', // TODO(native-review)
      unread: 'Imenyesha ritarasomwa', // TODO(native-review)
    },
    newShort: { one: '{count} gishya', other: '{count} bishya' }, // TODO(native-review)
    savedListings: {
      title: 'Amatangazo wabitse', // TODO(native-review)
      empty: 'Kanda umutima ku modoka cyangwa igikoresho kugira ngo ubibike hano.', // TODO(native-review)
      added: 'Byabitswe {when}', // TODO(native-review)
    },
    savedSearches: {
      title: 'Ishakisha ryabitswe', // TODO(native-review)
      empty:
        'Bika ishakisha ku Modoka cyangwa ku Bikoresho kugira ngo wakire imenyesha ry’ibishya.', // TODO(native-review)
    },
    recent: {
      title: 'Ibyo warebye vuba', // TODO(native-review)
      empty: 'Imodoka n’ibikoresho ufunguye bigaragara hano.', // TODO(native-review)
    },
    enquiries: {
      title: 'Ubusabe buheruka', // TODO(native-review)
      empty: 'Abagurisha uhamagaye cyangwa wandikiye winjiye bagaragara hano.', // TODO(native-review)
    },
    sell: {
      title: 'Gurisha imodoka yawe cyangwa ibikoresho', // TODO(native-review)
      body: 'Fungura kugurisha kuri iyi konti. Ibyo ukunda, ishakisha n’amateka bigumaho uko biri.', // TODO(native-review)
      cta: 'Tangira kugurisha', // TODO(native-review)
    },
    seller: {
      title: 'Ibiro byawe by’ugurisha', // TODO(native-review)
      body: 'Amatangazo, ububiko, ubusabe n’uko bigenda ahantu hamwe.', // TODO(native-review)
      cta: 'Fungura ibiro', // TODO(native-review)
    },
    visitor: {
      title: 'Konti si itegeko', // TODO(native-review)
      body: 'Reba, shakisha kandi uvugane n’abagurisha nta konti. Injira kugira ngo ubike ibyo ukunda, ishakisha n’imenyesha ku bikoresho byose.', // TODO(native-review)
      languageTitle: 'Ururimi', // TODO(native-review)
      languageBody: 'Ku rubuga rwose. Rubikwa kuri iki gikoresho.', // TODO(native-review)
      helpTitle: 'Ubufasha', // TODO(native-review)
      helpBody: 'Kugura mu mutekano, konti no kugurisha.', // TODO(native-review)
      help: 'Ikigo cy’ubufasha', // TODO(native-review)
      contact: 'Vugana n’ubufasha', // TODO(native-review)
      safety: 'Kugura mu mutekano', // TODO(native-review)
      demoTitle: 'Ibikoresho by’igerageza', // TODO(native-review)
      demoBody:
        'Fungura isoko nk’umuguzi, ugurisha cyangwa umuyobozi, cyangwa usubiremo amakuru y’ingero.', // TODO(native-review)
      demoLink: 'Fungura ibikoresho by’igerageza', // TODO(native-review)
    },
  },
  favorites: {
    intro:
      'Imodoka n’ibikoresho wabitse ukoresheje umutima. Ongera ukande umutima kugira ngo ubikureho.', // TODO(native-review)
    tabsLabel: 'Amatangazo yabitswe', // TODO(native-review)
    count: { one: 'Itangazo {count} ryabitswe', other: 'Amatangazo {count} yabitswe' }, // TODO(native-review)
    sort: {
      label: 'Tondeka', // TODO(native-review)
      recent: 'Ibyabitswe vuba', // TODO(native-review)
      oldest: 'Ibya kera mbere', // TODO(native-review)
      priceAsc: 'Igiciro: gito kugeza kinini', // TODO(native-review)
      priceDesc: 'Igiciro: kinini kugeza gito', // TODO(native-review)
    },
    unavailable: 'Ntikigurishwa', // TODO(native-review)
    emptyCarsTitle: 'Nta modoka urabika', // TODO(native-review)
    emptyCarsBody: 'Kanda umutima ku modoka iyo ari yo yose kugira ngo uyibike hano.', // TODO(native-review)
    browseCars: 'Reba imodoka', // TODO(native-review)
    emptyPartsTitle: 'Nta gikoresho urabika', // TODO(native-review)
    emptyPartsBody: 'Kanda umutima ku gikoresho icyo ari cyo cyose kugira ngo ukibike hano.', // TODO(native-review)
    browseParts: 'Reba ibikoresho', // TODO(native-review)
    visitorTitle: 'Injira urebe ibyo ukunda', // TODO(native-review)
    visitorBody:
      'Bika imodoka n’ibikoresho ukoresheje umutima, ubisange hano ku gikoresho icyo ari cyo cyose.', // TODO(native-review)
  },
  savedSearches: {
    intro: 'Ongera ushakishe, cyangwa ufungure imenyesha umenye amatangazo mashya ahuye.', // TODO(native-review)
    category: 'Icyiciro', // TODO(native-review)
    columns: {
      search: 'Ishakisha', // TODO(native-review)
      newMatches: 'Ibishya', // TODO(native-review)
      total: 'Bihuye ubu', // TODO(native-review)
      saved: 'Ryabitswe', // TODO(native-review)
      alerts: 'Imenyesha', // TODO(native-review)
    },
    newMatches: { one: '{count} gishya', other: '{count} bishya' }, // TODO(native-review)
    noNew: 'Nta na kimwe', // TODO(native-review)
    total: { one: 'Itangazo {count}', other: 'Amatangazo {count}' }, // TODO(native-review)
    savedOn: 'Ryabitswe {date}', // TODO(native-review)
    noFilters: 'Amatangazo yose', // TODO(native-review)
    alerts: 'Imenyesha', // TODO(native-review)
    alertsFor: 'Imenyesha rya {label}', // TODO(native-review)
    alertsOn: 'Imenyesha ryafunguwe kuri “{label}”', // TODO(native-review)
    alertsOff: 'Imenyesha ryafunzwe kuri “{label}”', // TODO(native-review)
    alertsHint: 'Imenyesha rigera mu butumwa bwawe.', // TODO(native-review)
    alertsLink: 'No kuri SMS cyangwa imeyili', // TODO(native-review)
    run: 'Shakisha nanone', // TODO(native-review)
    runLabel: 'Shakisha nanone: {label}', // TODO(native-review)
    actionsFor: 'Ibindi kuri {label}', // TODO(native-review)
    rename: 'Hindura izina', // TODO(native-review)
    renameTitle: 'Hindura izina ry’ishakisha', // TODO(native-review)
    renameBody: 'Koresha izina uzibuka, nka “SUV y’umuryango munsi ya miliyoni 30”.', // TODO(native-review)
    nameLabel: 'Izina', // TODO(native-review)
    renamed: 'Izina ryahinduwe', // TODO(native-review)
    delete: 'Siba', // TODO(native-review)
    deleteTitle: 'Gusiba iri shakisha?', // TODO(native-review)
    deleteBody: '“{label}” n’imenyesha ryaryo bizasibwa. Ibyo ukunda bigumaho.', // TODO(native-review)
    deleted: 'Ishakisha ryasibwe', // TODO(native-review)
    emptyTitle: 'Nta shakisha urabika', // TODO(native-review)
    emptyBody:
      'Ku Modoka cyangwa ku Bikoresho, hitamo muyunguruzi ukande Bika ishakisha. Rizagaragara hano, ushobora no kwakira imenyesha ry’ibishya.', // TODO(native-review)
    visitorTitle: 'Injira urebe ishakisha wabitse', // TODO(native-review)
    visitorBody:
      'Bika ishakisha rimwe, wakire imenyesha iyo imodoka cyangwa igikoresho gihuye gishyizweho.', // TODO(native-review)
    caption: 'Ishakisha wabitse', // TODO(native-review)
  },
  recent: {
    intro: 'Imodoka n’ibikoresho wafunguye, ibya vuba mbere. Tubika 20 biheruka.', // TODO(native-review)
    deviceNote: 'Bibikwa kuri iki gikoresho. Injira kugira ngo amateka abikwe kuri konti yawe.', // TODO(native-review)
    viewed: 'Byarebwe {when}', // TODO(native-review)
    groups: {
      today: 'Uyu munsi', // TODO(native-review)
      yesterday: 'Ejo hashize', // TODO(native-review)
      earlier: 'Mbere yaho', // TODO(native-review)
    },
    emptyTitle: 'Nta cyo urareba', // TODO(native-review)
    emptyBody: 'Imodoka n’ibikoresho ufunguye bigaragara hano, kugira ngo wongere ubibone.', // TODO(native-review)
  },
  enquiries: {
    intro: 'Abagurisha wahamagaye, wandikiye kuri WhatsApp cyangwa warebeye nimero.', // TODO(native-review)
    note: 'Gukanda WhatsApp cyangwa guhamagara bigaragaza ubushake bwo kuvugana; si igurisha ryarangiye.', // TODO(native-review)
    statusNote: 'Uko bihagaze bishyirwaho n’ugurisha.', // TODO(native-review)
    columns: {
      listing: 'Itangazo', // TODO(native-review)
      seller: 'Ugurisha', // TODO(native-review)
      channel: 'Inzira', // TODO(native-review)
      date: 'Ubwa nyuma', // TODO(native-review)
      status: 'Uko bihagaze', // TODO(native-review)
    },
    taps: { one: 'Inshuro {count}', other: 'Inshuro {count}' }, // TODO(native-review)
    unavailable: 'Ntirikiri ku isoko', // TODO(native-review)
    viewListing: 'Reba itangazo', // TODO(native-review)
    viewListingLabel: 'Reba {title}', // TODO(native-review)
    search: 'Shakisha amatangazo cyangwa abagurisha', // TODO(native-review)
    channel: 'Inzira', // TODO(native-review)
    emptyTitle: 'Nta busabe buraba', // TODO(native-review)
    emptyBody:
      'Iyo ukanze Hamagara, WhatsApp cyangwa Erekana nimero ku itangazo winjiye, ugurisha agaragara hano.', // TODO(native-review)
    visitorTitle: 'Injira urebe ubusabe bwawe', // TODO(native-review)
    visitorBody:
      'Iyo winjiye, buri mugurisha uvugishije agaragara hano n’itariki n’inzira wakoresheje.', // TODO(native-review)
    caption: 'Ubusabe bwawe', // TODO(native-review)
  },
  notifications: {
    intro: 'Imenyesha ku ishakisha wabitse, raporo n’amatangazo yawe.', // TODO(native-review)
    tabsLabel: 'Erekana', // TODO(native-review)
    all: 'Byose', // TODO(native-review)
    unread: 'Bitarasomwa', // TODO(native-review)
    open: 'Fungura', // TODO(native-review)
    openLabel: 'Fungura: {title}', // TODO(native-review)
    markRead: 'Garagaza ko byasomwe', // TODO(native-review)
    markedAll: 'Imenyesha ryose ryagaragajwe ko ryasomwe', // TODO(native-review)
    unreadDot: 'Bitarasomwa', // TODO(native-review)
    types: {
      saved_search_match: 'Ibishya ku ishakisha wabitse', // TODO(native-review)
      listing_approved: 'Itangazo ryemewe', // TODO(native-review)
      listing_changes_requested: 'Hasabwe impinduka', // TODO(native-review)
      listing_rejected: 'Itangazo ntiryemewe', // TODO(native-review)
      listing_expiring: 'Itangazo rigiye kurangira', // TODO(native-review)
      new_enquiry: 'Ubusabe bushya', // TODO(native-review)
      low_stock: 'Ububiko buke', // TODO(native-review)
      report_received: 'Raporo nshya', // TODO(native-review)
      report_resolved: 'Raporo yasuzumwe', // TODO(native-review)
      verification_submitted: 'Inyandiko z’igenzura zoherejwe', // TODO(native-review)
      verification_decided: 'Icyemezo cy’igenzura', // TODO(native-review)
      promotion_requested: 'Hasabwe kwamamaza', // TODO(native-review)
      promotion_decided: 'Icyemezo cyo kwamamaza', // TODO(native-review)
    },
    emptyTitle: 'Nta butumwa buraza', // TODO(native-review)
    emptyBody: 'Fungura imenyesha ku ishakisha wabitse kugira ngo umenye ibishya.', // TODO(native-review)
    emptyUnreadTitle: 'Nta butumwa butarasomwa', // TODO(native-review)
    emptyUnreadBody: 'Wasomye byose. Imenyesha rishya rizagaragara hano.', // TODO(native-review)
    settings: 'Igenamiterere ry’imenyesha', // TODO(native-review)
    visitorTitle: 'Injira urebe imenyesha ryawe', // TODO(native-review)
    visitorBody: 'Imenyesha ry’ishakisha wabitse n’ibisubizo ku raporo zawe bigera hano.', // TODO(native-review)
  },
  profile: {
    intro: 'Izina ryawe, uko tukubona n’ururimi.', // TODO(native-review)
    personal: {
      title: 'Amakuru yawe', // TODO(native-review)
      body: 'Abagurisha babona izina ryawe iyo ubavugishije winjiye.', // TODO(native-review)
    },
    name: 'Izina rigaragara', // TODO(native-review)
    nameHint: 'Izina ryawe cyangwa irihimbano, inyuguti 2 kugeza 80.', // TODO(native-review)
    email: 'Imeyili', // TODO(native-review)
    emailHint: 'Si ngombwa. Ikoreshwa ku nyemezabwishyu no kugarura konti.', // TODO(native-review)
    phone: 'Nimero ya telefoni', // TODO(native-review)
    phoneHint: 'Nimero winjiriraho. Vugana n’ubufasha kugira ngo uyihindure.', // TODO(native-review)
    verified: 'Yemejwe', // TODO(native-review)
    noPhone: 'Nta nimero ya telefoni iri kuri iyi konti', // TODO(native-review)
    noPhoneHint: 'Nimero ya telefoni yongerwaho kandi ikemezwa iyo utangiye kugurisha.', // TODO(native-review)
    language: 'Ururimi ukunda', // TODO(native-review)
    languageHint: 'Ku rubuga no ku butumwa tukoherereza.', // TODO(native-review)
    saved: 'Umwirondoro wabitswe', // TODO(native-review)
    emailTaken: 'Indi konti isanzwe ikoresha iyi meyili', // TODO(native-review)
    emailRequired: 'Winjira ukoresheje iyi meyili, ntishobora gukurwaho', // TODO(native-review)
    accountSection: {
      title: 'Konti',
      body: 'Ibyo tubika kuri konti yawe.', // TODO(native-review)
    },
    memberSince: 'Umunyamuryango kuva', // TODO(native-review)
    role: 'Ubwoko bwa konti', // TODO(native-review)
    terms: 'Amabwiriza yemewe', // TODO(native-review)
    termsValue: 'Verisiyo {version}, {date}', // TODO(native-review)
    termsNone: 'Ntibyanditswe kuri iki gikoresho', // TODO(native-review)
    visitorTitle: 'Injira uhindure umwirondoro wawe', // TODO(native-review)
    visitorBody: 'Izina ryawe, uko tukubona n’ururimi bibikwa kuri konti yawe.', // TODO(native-review)
  },
  security: {
    intro: 'Uko winjira, n’uko wagaruka muri konti yawe.', // TODO(native-review)
    signIn: {
      title: 'Kwinjira', // TODO(native-review)
      body: 'Uburyo ugaragaza ko ari wowe.', // TODO(native-review)
    },
    method: 'Uburyo bwo kwinjira', // TODO(native-review)
    methods: {
      phone_otp: 'Nimero ya telefoni na kode y’ako kanya', // TODO(native-review)
      email_password: 'Imeyili n’ijambobanga', // TODO(native-review)
    },
    methodHint: {
      phone_otp: 'Twohereza kode y’imibare 6 kuri SMS igihe cyose winjira.', // TODO(native-review)
      email_password: 'Ijambobanga ryawe rigenzurwa n’utanga serivisi yo kwinjira.', // TODO(native-review)
    },
    phone: 'Nimero ya telefoni', // TODO(native-review)
    phoneVerified: 'Yemejwe hakoreshejwe kode y’ako kanya', // TODO(native-review)
    phoneMissing: 'Ntiyongewemo', // TODO(native-review)
    recovery: 'Uburyo bwo kugarura konti', // TODO(native-review)
    recoveryHint: 'Aho tukoherereza uburyo bwo kugaruka niba utakibasha kwinjira.', // TODO(native-review)
    recoveryTo: {
      phone: 'SMS kuri {value}', // TODO(native-review)
      email: 'Imeyili kuri {value}', // TODO(native-review)
    },
    recoverLink: 'Garura konti', // TODO(native-review)
    sessions: {
      title: 'Aho winjiye', // TODO(native-review)
      body: 'Iri gerageza ribika kwinjira kumwe, muri iyi mushakisha.', // TODO(native-review)
    },
    thisBrowser: 'Iyi mushakisha', // TODO(native-review)
    active: 'Irakora ubu', // TODO(native-review)
    signedInAs: 'Winjiye nka {role}', // TODO(native-review)
    managed: {
      title: 'Uko kwinjira gukora', // TODO(native-review)
      body: 'Muri serivisi nyayo, kwinjira bicungwa n’utanga serivisi wabigize umwuga: kode zoherezwa kuri SMS, kandi amagambo y’ibanga abikwa na we, ntabikwa na AUTOCROSS.', // TODO(native-review)
      demo: 'Iri gerageza nta kwinjira nyako rifite: nta cyoherezwa kandi nta jambobanga ribikwa. Kode {code} ikora kuri nimero zose, kandi ijambobanga iryo ari ryo ryose rifite inyuguti 8 cyangwa zirenga rifungura konti y’igerageza ya imeyili.', // TODO(native-review)
    },
    visitorTitle: 'Injira urebe umutekano wa konti yawe', // TODO(native-review)
    visitorBody: 'Uburyo winjira, uburyo bwo kugarura konti n’aho winjiye bigaragara hano.', // TODO(native-review)
  },
  privacy: {
    intro: 'Abashobora kukuvugisha, abagurisha ubona, n’amakuru ya konti yawe.', // TODO(native-review)
    contact: {
      title: 'Ibyo abagurisha babona', // TODO(native-review)
      body: 'AUTOCROSS isangiza bike bishoboka kuri wowe.', // TODO(native-review)
      phone: 'Nimero yawe ya telefoni', // TODO(native-review)
      phoneValue: 'Ntigaragara ku matangazo cyangwa ku bagurisha.', // TODO(native-review)
      name: 'Izina ryawe rigaragara', // TODO(native-review)
      nameValue:
        'Rigaragarira ugurisha iyo umuvugishije winjiye. Bitabaye ibyo ugaragara nk’umushyitsi.', // TODO(native-review)
    },
    channels: {
      title: 'Inzira zo kukuvugisha zigaragara', // TODO(native-review)
      body: 'Uko abaguzi bashobora kukuvugisha bivuye ku matangazo yawe.', // TODO(native-review)
      call: 'Guhamagara', // TODO(native-review)
      callHint: 'Abaguzi babona nimero yawe nyuma yo gukanda Hamagara cyangwa Erekana nimero.', // TODO(native-review)
      whatsapp: 'WhatsApp',
      whatsappHint: 'Abaguzi bashobora kukwandikira kuri WhatsApp.', // TODO(native-review)
      minOne: 'Siga nibura inzira imwe ifunguye.', // TODO(native-review)
      saved: 'Inzira zo kukuvugisha zabitswe', // TODO(native-review)
      business: 'Ubucuruzi bwawe bushyiraho inzira zabwo ku mwirondoro w’ubucuruzi.', // TODO(native-review)
      businessLink: 'Fungura umwirondoro w’ubucuruzi', // TODO(native-review)
    },
    blocked: {
      title: 'Abagurisha wahagaritse', // TODO(native-review)
      body: 'Amatangazo y’aba bagurisha ntakugaragarira.', // TODO(native-review)
      empty: 'Nta mugurisha urahagarika', // TODO(native-review)
      emptyBody: 'Hagarika ugurisha kugira ngo amatangazo ye atakugaragarira.', // TODO(native-review)
      add: 'Hagarika ugurisha', // TODO(native-review)
      unblock: 'Kuraho ihagarikwa', // TODO(native-review)
      unblockLabel: 'Kuraho ihagarikwa rya {name}', // TODO(native-review)
      unblocked: 'Ihagarikwa rya {name} ryakuweho', // TODO(native-review)
      dialogTitle: 'Hagarika ugurisha', // TODO(native-review)
      dialogBody:
        'Amatangazo ye ntazongera kukugaragarira. Ushobora kumukuraho ihagarikwa hano igihe cyose.', // TODO(native-review)
      search: 'Shakisha abagurisha ukoresheje izina', // TODO(native-review)
      block: 'Hagarika', // TODO(native-review)
      blockLabel: 'Hagarika {name}', // TODO(native-review)
      blockedToast: '{name} yahagaritswe', // TODO(native-review)
      isBlocked: 'Yahagaritswe', // TODO(native-review)
      noResults: 'Nta mugurisha uhuye na “{q}”.', // TODO(native-review)
      listings: { one: 'Itangazo {count}', other: 'Amatangazo {count}' }, // TODO(native-review)
    },
    deletion: {
      title: 'Siba konti', // TODO(native-review)
      body: 'Dusabe gusiba konti yawe n’ibyo wabitsemo byose.', // TODO(native-review)
      request: 'Saba gusiba', // TODO(native-review)
      confirmTitle: 'Gusaba gusiba konti?', // TODO(native-review)
      confirmBody: 'Ubufasha bwemeza ubusabe nawe kuri SMS cyangwa imeyili. Hanyuma:', // TODO(native-review)
      consequences: {
        data: 'Umwirondoro wawe, ibyo ukunda, ishakisha wabitse n’imenyesha birasibwa.', // TODO(native-review)
        listings: 'Amatangazo yawe akurwa kuri AUTOCROSS.', // TODO(native-review)
        grace:
          'Konti isibwa nyuma y’iminsi {days} usabye. Kugeza icyo gihe ushobora gukomeza kuyikoresha, no guhagarika ubusabe uvugana n’ubufasha ufite nimero y’ikurikirana.', // TODO(native-review)
      },
      requestedTitle: 'Gusiba byasabwe', // TODO(native-review)
      requested: 'Byasabwe ku wa {date}. Nimero y’ikurikirana {reference}.', // TODO(native-review)
      requestedToast: 'Gusiba byasabwe. Nimero y’ikurikirana {reference}.', // TODO(native-review)
      cancelHint: 'Kugira ngo ubihagarike, vugana n’ubufasha mbere ya {date}.', // TODO(native-review)
    },
    data: {
      title: 'Amakuru yawe', // TODO(native-review)
      body: 'Uko AUTOCROSS ikoresha kandi irinda amakuru yawe.', // TODO(native-review)
      privacy: 'Itangazo ry’ibanga', // TODO(native-review)
      cookies: 'Itangazo kuri cookies', // TODO(native-review)
      terms: 'Amabwiriza', // TODO(native-review)
      contact: 'Vugana n’ubufasha', // TODO(native-review)
    },
    visitorTitle: 'Injira ucunge ibanga ryawe', // TODO(native-review)
    visitorBody: 'Guhagarika abagurisha no gusiba konti bisaba konti.', // TODO(native-review)
  },
  preferences: {
    intro: 'Ururimi n’imenyesha tukoherereza.', // TODO(native-review)
    language: {
      title: 'Ururimi', // TODO(native-review)
      body: 'Rukoreshwa ku rubuga no ku butumwa tukoherereza.', // TODO(native-review)
      label: 'Ururimi rw’urubuga', // TODO(native-review)
      hint: 'Rubikwa kuri iki gikoresho no kuri konti yawe.', // TODO(native-review)
      hintVisitor: 'Rubikwa kuri iki gikoresho.', // TODO(native-review)
      saved: 'Ururimi rwabitswe', // TODO(native-review)
    },
    notifications: {
      title: 'Imenyesha', // TODO(native-review)
      body: 'Hitamo ibyo tukumenyesha n’uko tubikumenyesha.', // TODO(native-review)
      topics: 'Ingingo', // TODO(native-review)
      topicsHint: 'Ibyo tukumenyesha.', // TODO(native-review)
      channels: 'Inzira', // TODO(native-review)
      channelsHint: 'Imenyesha riri ku rubuga rihora rifunguye.', // TODO(native-review)
      inApp: 'Ku rubuga', // TODO(native-review)
      inAppHint: 'Rihora rifunguye', // TODO(native-review)
      saved: 'Ibyo wahisemo byabitswe', // TODO(native-review)
      emailMissing: 'Banza ushyire imeyili mu mwirondoro wawe.', // TODO(native-review)
      phoneMissing: 'Nta nimero ya telefoni iri kuri iyi konti.', // TODO(native-review)
      items: {
        savedSearchAlerts: {
          label: 'Ibihuye n’ishakisha ryabitswe', // TODO(native-review)
          hint: 'Amatangazo mashya y’ishakisha rifite imenyesha', // TODO(native-review)
        },
        listingUpdates: {
          label: 'Amakuru y’amatangazo', // TODO(native-review)
          hint: 'Kwemezwa, impinduka zisabwa n’irangira ry’amatangazo yawe', // TODO(native-review)
        },
        enquiries: {
          label: 'Ubusabe', // TODO(native-review)
          hint: 'Abaguzi baguhamagara cyangwa bakwandikira', // TODO(native-review)
        },
        tips: {
          label: 'Amakuru n’inama zo kugurisha', // TODO(native-review)
          hint: 'Ubutumwa bumwe ku kwezi gusa', // TODO(native-review)
        },
        sms: { label: 'SMS', hint: 'Kuri {value}' }, // TODO(native-review)
        email: { label: 'Imeyili', hint: 'Kuri {value}' }, // TODO(native-review)
      },
    },
    alerts: {
      title: 'Imenyesha ry’ishakisha ryabitswe', // TODO(native-review)
      body: 'Imenyesha rifungurwa cyangwa rigafungwa kuri buri shakisha ryabitswe.', // TODO(native-review)
      link: 'Cunga ishakisha wabitse', // TODO(native-review)
    },
    visitorTitle: 'Injira uhitemo imenyesha', // TODO(native-review)
    visitorBody: 'Igenamiterere ry’imenyesha ribikwa kuri konti yawe. Ururimi rukora nta konti.', // TODO(native-review)
  },
  demo: {
    intro:
      'Ibiri hano byose ni amakuru y’ingero abitswe muri iyi mushakisha. Hindura uruhare urebe impande zose z’isoko.', // TODO(native-review)
    about: {
      title: 'Ibyerekeye iri gerageza', // TODO(native-review)
      points: {
        data: 'Amatangazo, abagurisha, ibiciro na nimero za telefoni ni ingero.', // TODO(native-review)
        stored:
          'Impinduka zawe, nk’ibyo ukunda, ubusabe, inyandiko n’amafoto, ziguma muri iyi mushakisha.', // TODO(native-review)
        contact: 'Hamagara na WhatsApp ntibihamagara: nimero igaragara mu butumwa.', // TODO(native-review)
        code: 'Kode y’ako kanya yose ni {code}.', // TODO(native-review)
      },
    },
    viewAs: {
      title: 'Reba nka', // TODO(native-review)
      body: 'Fungura AUTOCROSS mu rundi ruhare. Buri ruhare rukoresha konti yarwo y’igerageza.', // TODO(native-review)
      current: 'Uruhare rwawe', // TODO(native-review)
      switch: 'Hindura', // TODO(native-review)
      switchLabel: 'Reba nka {role}', // TODO(native-review)
    },
    roles: {
      visitor: 'Areba nta konti', // TODO(native-review)
      buyer: 'Ibyo akunda, ishakisha ryabitswe n’ubusabe', // TODO(native-review)
      individual_seller: 'Umuntu umwe ugurisha imodoka cyangwa ibikoresho', // TODO(native-review)
      dealer: 'Iduka ry’imodoka n’abakozi baryo', // TODO(native-review)
      parts_shop: 'Iduka ry’ibikoresho by’imodoka n’ububiko bwaryo', // TODO(native-review)
      moderator: 'Asuzuma amatangazo, raporo n’ibyapa', // TODO(native-review)
      admin: 'Ayobora isoko buri munsi', // TODO(native-review)
      owner: 'Uburenganzira bw’abakozi, ububasha n’igitabo cy’umutekano', // TODO(native-review)
    },
    reset: {
      title: 'Subiramo igerageza', // TODO(native-review)
      body: 'Bisiba impinduka zose zakozwe muri iyi mushakisha kandi bikuvana muri konti.', // TODO(native-review)
      full: 'Subiramo n’ururimi n’intambwe zo kwakira', // TODO(native-review)
      fullHint: 'Intambwe zo gutangira zizongera kugaragara.', // TODO(native-review)
    },
  },
  account: {
    visitor: {
      title: 'Injira ucunge konti yawe', // TODO(native-review)
    },
  },
}
