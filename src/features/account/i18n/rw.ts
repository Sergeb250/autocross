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
    language: {
      title: 'Hitamo ururimi', // TODO(native-review)
      body: 'Ushobora kuruhindura nyuma muri Konti cyangwa ukoresheje EN/RW hejuru.', // TODO(native-review)
    },
    terms: {
      title: 'Mbere yo gutangira', // TODO(native-review)
      body: 'Amabwiriza yacu mu magambo make:', // TODO(native-review)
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
      readTerms: 'Amabwiriza', // TODO(native-review)
      readPrivacy: 'Itangazo ry’ibanga', // TODO(native-review)
      newTab: 'bifungukira mu idirishya rishya', // TODO(native-review)
    },
    phone: {
      title: 'Emeza nimero yawe ya telefoni', // TODO(native-review)
      body: 'Twandika ko wemeye ukoresheje nimero yawe. Kureba no kuvugana n’abagurisha nta kindi bisaba.', // TODO(native-review)
    },
    agree: 'Ndemeye, komeza', // TODO(native-review)
    version: 'Amabwiriza verisiyo {version}', // TODO(native-review)
  },
  otp: {
    countryCode: '+250',
    phoneHint: 'Nimero ya MTN cyangwa Airtel', // TODO(native-review)
    changeNumber: 'Hindura nimero', // TODO(native-review)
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
    title: 'Injira', // TODO(native-review)
    intro: 'Koresha nimero ya telefoni cyangwa imeyili yawe.', // TODO(native-review)
    tabPhone: 'Telefoni na kode', // TODO(native-review)
    tabEmail: 'Imeyili n’ijambobanga', // TODO(native-review)
    email: 'Imeyili', // TODO(native-review)
    password: 'Ijambobanga', // TODO(native-review)
    passwordHint: 'Nibura inyuguti 8', // TODO(native-review)
    submit: 'Injira', // TODO(native-review)
    wrongCredentials: 'Imeyili cyangwa ijambobanga si byo.', // TODO(native-review)
    suspended: 'Iyi konti yarahagaritswe. Vugana n’ubufasha.', // TODO(native-review)
    emailDemo:
      'Igerageza: {email} n’ijambobanga iryo ari ryo ryose rifite inyuguti 8 cyangwa zirenga.', // TODO(native-review)
    noAccount: 'Ni ubwa mbere ugeze kuri AUTOCROSS?', // TODO(native-review)
    forgot: 'Ntushobora kwinjira?', // TODO(native-review)
    welcome: 'Murakaza neza, {name}', // TODO(native-review)
  },
  register: {
    title: 'Fungura konti', // TODO(native-review)
    intro: 'Bika ibyo ukunda n’ishakisha, wakire imenyesha kandi utangire kugurisha.', // TODO(native-review)
    name: 'Izina rigaragara', // TODO(native-review)
    nameHint: 'Abagurisha barabona iri zina iyo ubavugishije', // TODO(native-review)
    phone: 'Nimero ya telefoni', // TODO(native-review)
    email: 'Imeyili', // TODO(native-review)
    contactHint: 'Andika nimero ya telefoni, imeyili, cyangwa byombi.', // TODO(native-review)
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
    created: 'Konti yafunguwe. Murakaza neza, {name}.', // TODO(native-review)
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
    stuck: 'Ntukigira iyo telefoni cyangwa imeyili?', // TODO(native-review)
    contactSupport: 'Vugana n’ubufasha', // TODO(native-review)
    backToLogin: 'Subira ku kwinjira', // TODO(native-review)
    tryAgain: 'Koresha indi nimero cyangwa imeyili', // TODO(native-review)
  },
  favorites: {
    title: 'Ibyo nkunda', // TODO(native-review)
    intro: 'Imodoka n’ibikoresho wabitse ukoresheje umutima.', // TODO(native-review)
    count: { one: '{count} cyabitswe', other: '{count} byabitswe' }, // TODO(native-review)
    tabsLabel: 'Amatangazo yabitswe', // TODO(native-review)
    emptyCarsTitle: 'Nta modoka urabika', // TODO(native-review)
    emptyCarsBody: 'Kanda umutima ku modoka iyo ari yo yose kugira ngo uyibike hano.', // TODO(native-review)
    browseCars: 'Reba imodoka', // TODO(native-review)
    emptyPartsTitle: 'Nta gikoresho urabika', // TODO(native-review)
    emptyPartsBody: 'Kanda umutima ku gikoresho icyo ari cyo cyose kugira ngo ukibike hano.', // TODO(native-review)
    browseParts: 'Reba ibikoresho', // TODO(native-review)
    visitorTitle: 'Injira urebe ibyo ukunda', // TODO(native-review)
    visitorBody:
      'Bika imodoka n’ibikoresho ukoresheje umutima, ubisange hano kuri telefoni iyo ari yo yose.', // TODO(native-review)
  },
  savedSearches: {
    title: 'Ishakisha ryabitswe', // TODO(native-review)
    intro: 'Ongera ushakishe, cyangwa wakire imenyesha iyo amatangazo mashya ahuye.', // TODO(native-review)
    newMatches: { one: '{count} rishya', other: '{count} mashya' }, // TODO(native-review)
    noNew: 'Nta gishya', // TODO(native-review)
    total: { one: 'Itangazo {count} rihuye', other: 'Amatangazo {count} ahuye' }, // TODO(native-review)
    savedOn: 'Ryabitswe {date}', // TODO(native-review)
    noFilters: 'Amatangazo yose', // TODO(native-review)
    alerts: 'Imenyesha', // TODO(native-review)
    alertsFor: 'Imenyesha rya {label}', // TODO(native-review)
    alertsOn: 'Imenyesha ryafunguwe kuri “{label}”', // TODO(native-review)
    alertsOff: 'Imenyesha ryafunzwe kuri “{label}”', // TODO(native-review)
    run: 'Reba ibisubizo', // TODO(native-review)
    delete: 'Siba', // TODO(native-review)
    deleteLabel: 'Siba {label}', // TODO(native-review)
    deleteTitle: 'Gusiba iri shakisha?', // TODO(native-review)
    deleteBody: '“{label}” n’imenyesha ryaryo bizasibwa. Ibyo ukunda bigumaho.', // TODO(native-review)
    deleted: 'Ishakisha ryasibwe', // TODO(native-review)
    emptyTitle: 'Nta shakisha urabika', // TODO(native-review)
    emptyBody:
      'Ku bisubizo by’imodoka cyangwa ibikoresho, kanda Bika ishakisha kugira ngo ubike muyunguruzi zawe hano.', // TODO(native-review)
    visitorTitle: 'Injira urebe ishakisha wabitse', // TODO(native-review)
    visitorBody:
      'Bika ishakisha rimwe, wakire imenyesha iyo imodoka cyangwa igikoresho gihuye gishyizweho.', // TODO(native-review)
  },
  account: {
    title: 'Konti',
    sectionsLabel: 'Ibice bya konti', // TODO(native-review)
    memberSince: 'Umunyamuryango kuva {date}', // TODO(native-review)
    termsAccepted: 'Amabwiriza {version} yemewe ku wa {date}', // TODO(native-review)
    visitor: {
      title: 'Injira ucunge konti yawe', // TODO(native-review)
      body: 'Ibyo ukunda, ishakisha ryabitswe n’imenyesha bisaba konti. Kureba no kuvugana n’abagurisha ntibiyisaba.', // TODO(native-review)
    },
    nav: {
      profile: 'Umwirondoro', // TODO(native-review)
      language: 'Ururimi', // TODO(native-review)
      security: 'Umutekano', // TODO(native-review)
      notifications: 'Imenyesha', // TODO(native-review)
      privacy: 'Ibanga', // TODO(native-review)
      enquiries: 'Abo wavugishije', // TODO(native-review)
      recent: 'Ibyo uherutse kureba', // TODO(native-review)
      help: 'Ubufasha', // TODO(native-review)
      demo: 'Ibikoresho by’igerageza', // TODO(native-review)
    },
    profile: {
      title: 'Umwirondoro', // TODO(native-review)
      name: 'Izina rigaragara', // TODO(native-review)
      phone: 'Nimero ya telefoni', // TODO(native-review)
      phoneHint: 'Nimero winjiriraho. Vugana n’ubufasha kugira ngo uyihindure.', // TODO(native-review)
      noPhone: 'Nta nimero ya telefoni iri kuri iyi konti', // TODO(native-review)
      email: 'Imeyili', // TODO(native-review)
      emailHint: 'Si ngombwa. Ikoreshwa ku nyemezabwishyu no kugarura konti.', // TODO(native-review)
      saved: 'Umwirondoro wabitswe', // TODO(native-review)
      emailTaken: 'Indi konti isanzwe ikoresha iyi meyili', // TODO(native-review)
      emailRequired: 'Winjira ukoresheje iyi meyili, ntishobora gukurwaho', // TODO(native-review)
    },
    language: {
      title: 'Ururimi', // TODO(native-review)
      body: 'Rukoreshwa ku rubuga no ku butumwa tukoherereza.', // TODO(native-review)
      saved: 'Ururimi rwabitswe', // TODO(native-review)
    },
    security: {
      title: 'Umutekano', // TODO(native-review)
      signIn: 'Uburyo bwo kwinjira', // TODO(native-review)
      recovery: 'Uburyo bwo kugarura konti', // TODO(native-review)
      methods: {
        phone_otp: 'Nimero ya telefoni na kode y’ako kanya', // TODO(native-review)
        email_password: 'Imeyili n’ijambobanga', // TODO(native-review)
      },
      recoveryTo: {
        phone: 'SMS kuri {value}', // TODO(native-review)
        email: 'Imeyili kuri {value}', // TODO(native-review)
      },
      recoverLink: 'Garura konti', // TODO(native-review)
    },
    notifications: {
      title: 'Imenyesha', // TODO(native-review)
      body: 'Hitamo ibyo tukumenyesha. Imenyesha riri ku rubuga rihora rifunguye.', // TODO(native-review)
      topics: 'Ingingo', // TODO(native-review)
      channels: 'Ohereza kandi kuri', // TODO(native-review)
      saved: 'Ibyo wahisemo byabitswe', // TODO(native-review)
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
          label: 'Ababaza', // TODO(native-review)
          hint: 'Abaguzi bakubwira kuri telefoni cyangwa WhatsApp', // TODO(native-review)
        },
        tips: {
          label: 'Amakuru n’inama zo kugurisha', // TODO(native-review)
          hint: 'Ubutumwa bumwe ku kwezi gusa', // TODO(native-review)
        },
        sms: { label: 'SMS', hint: 'Kuri nimero yawe ya telefoni' }, // TODO(native-review)
        email: { label: 'Imeyili', hint: 'Kuri aderesi yawe ya imeyili' }, // TODO(native-review)
      },
    },
    privacy: {
      title: 'Ibanga', // TODO(native-review)
      channels: {
        title: 'Inzira zo kukuvugisha zigaragara', // TODO(native-review)
        body: 'Uko abaguzi bashobora kukuvugisha bivuye ku matangazo yawe.', // TODO(native-review)
        call: 'Guhamagara', // TODO(native-review)
        whatsapp: 'WhatsApp',
        minOne: 'Siga nibura inzira imwe ifunguye', // TODO(native-review)
        saved: 'Inzira zo kukuvugisha zabitswe', // TODO(native-review)
        business: 'Ubucuruzi bwawe bushyiraho inzira zabwo ku mwirondoro w’ubucuruzi.', // TODO(native-review)
        businessLink: 'Fungura umwirondoro w’ubucuruzi', // TODO(native-review)
      },
      blocked: {
        title: 'Abagurisha wahagaritse', // TODO(native-review)
        body: 'Amatangazo y’aba bagurisha ntakugaragarira.', // TODO(native-review)
        empty: 'Nta mugurisha urahagarika.', // TODO(native-review)
        unblock: 'Kuraho ihagarikwa', // TODO(native-review)
        unblockLabel: 'Kuraho ihagarikwa rya {name}', // TODO(native-review)
        unblocked: 'Ihagarikwa rya {name} ryakuweho', // TODO(native-review)
      },
      deletion: {
        title: 'Siba konti', // TODO(native-review)
        body: 'Ubufasha bubanza kubyemeza nawe, hanyuma bugasiba konti yawe, ibyo ukunda n’ishakisha ryabitswe.', // TODO(native-review)
        request: 'Saba gusiba', // TODO(native-review)
        confirmTitle: 'Gusaba gusiba konti?', // TODO(native-review)
        confirmBody:
          'Ubufasha buzakuvugisha kugira ngo bubyemeze. Ushobora gukomeza gukoresha AUTOCROSS kugeza konti isibwe.', // TODO(native-review)
        requested: 'Gusiba byasabwe ku wa {date}. Nimero y’ikurikirana {reference}.', // TODO(native-review)
      },
    },
    enquiries: {
      title: 'Abo wavugishije', // TODO(native-review)
      body: 'Abagurisha wahamagaye, wandikiye cyangwa warebeye nimero.', // TODO(native-review)
      empty: 'Ntabwo uravugisha umugurisha.', // TODO(native-review)
      taps: { one: 'Inshuro {count}', other: 'Inshuro {count}' }, // TODO(native-review)
      unavailable: 'Ntirikiri ku isoko', // TODO(native-review)
      lastContact: 'Uheruka kuvugana {when}', // TODO(native-review)
    },
    recent: {
      title: 'Ibyo uherutse kureba', // TODO(native-review)
      empty: 'Imodoka n’ibikoresho ufunguye bigaragara hano.', // TODO(native-review)
    },
    help: {
      title: 'Ubufasha', // TODO(native-review)
      help: 'Ibisubizo by’ibibazo bikunze kubazwa', // TODO(native-review)
      contact: 'Vugana n’ubufasha', // TODO(native-review)
      safety: 'Kugura mu mutekano', // TODO(native-review)
      terms: 'Amabwiriza', // TODO(native-review)
      privacy: 'Itangazo ry’ibanga', // TODO(native-review)
    },
    demo: {
      title: 'Ibikoresho by’igerageza', // TODO(native-review)
      body: 'Iyi ni verisiyo y’igerageza ifite amakuru y’icyitegererezo. Hindura uruhare urebe impande zose z’isoko.', // TODO(native-review)
      role: 'Uruhare', // TODO(native-review)
      resetHint: 'Bisiba impinduka zose zakozwe muri iyi mushakisha kandi bikuvana muri konti.', // TODO(native-review)
    },
  },
}
