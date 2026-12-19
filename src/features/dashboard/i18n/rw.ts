import type { Translation } from '@/lib/i18n/types'
import type { dashboardEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const dashboardRw: Translation<typeof dashboardEn> = {
  ui: {
    empty: 'Nta makuru ahari', // TODO(native-review)
    error: 'Gufungura aya makuru byanze.', // TODO(native-review)
    failed: 'Kubika byanze. Suzuma amakuru wongere ugerageze.', // TODO(native-review)
    confirm: 'Emeza iri hinduka', // TODO(native-review)
    search: 'Shakisha mu makuru', // TODO(native-review)
    page: 'Ipaji ya {page} kuri {total}', // TODO(native-review)
    active: 'Amatangazo akora', // TODO(native-review)
    pending: 'Ategerejwe isuzuma', // TODO(native-review)
    views: 'Abarebye amatangazo', // TODO(native-review)
    taps: 'Abakanze ngo bavugane', // TODO(native-review)
    rate: 'Ijanisha ry’abakanze', // TODO(native-review)
    traffic: 'Ibikorwa ku isoko', // TODO(native-review)
    month: 'Iminsi 30 ishize', // TODO(native-review)
    week: 'Iminsi 7 ishize', // TODO(native-review)
    intent: 'Gukanda kuri telefoni bigaragaza ubushake bwo kugura gusa.', // TODO(native-review)
    attention: 'Ibyo kwitaho', // TODO(native-review)
    latest: 'Ubusabe bushya', // TODO(native-review)
    expiring: 'Irarangira mu minsi {days}', // TODO(native-review)
    low: 'Hasigaye {count} gusa', // TODO(native-review)
    stale: 'Emeza umubare w’ibiriho', // TODO(native-review)
    anonymous: 'Umushyitsi', // TODO(native-review)
    business: 'Ubucuruzi', // TODO(native-review)
    personal: 'Hindura amakuru yawe muri konti yawe.', // TODO(native-review)
    individual: 'Itsinda rigenewe konti z’ubucuruzi.', // TODO(native-review)
    actions: 'Gucunga', // TODO(native-review)
    stock: 'Umubare mu bubiko', // TODO(native-review)
    status: 'Uko bihagaze', // TODO(native-review)
    listing: 'Itangazo', // TODO(native-review)
    renew: 'Ongera igihe', // TODO(native-review)
    paused: 'Hagarika by’agateganyo', // TODO(native-review)
    published: 'Subukura', // TODO(native-review)
    sold: 'Byagurishijwe', // TODO(native-review)
    archived: 'Shyira mu bubiko', // TODO(native-review)
    out_of_stock: 'Byashize', // TODO(native-review)
    promote: 'Saba iminsi 7 yo kwamamazwa', // TODO(native-review)
    address: 'Aderesi', // TODO(native-review)
    channels: 'Uburyo bwo kuvugana n’abakiriya', // TODO(native-review)
    description: 'Ibisobanuro', // TODO(native-review)
    invite: 'Tumira umunyamuryango', // TODO(native-review)
    phone: 'Telefoni', // TODO(native-review)
    member: 'Inshingano', // TODO(native-review)
    invited: 'Yatumiwe', // TODO(native-review)
    current: 'Irakora', // TODO(native-review)
    documents: 'Inyandiko zemeza', // TODO(native-review)
    demoFiles: 'Igerageza gusa. Koresha ingero z’inyandiko. Habikwa amazina yazo gusa.', // TODO(native-review)
    send: 'Ohereza kugenzurwa', // TODO(native-review)
    scope: 'Hagenzurwa umwirondoro cyangwa iyandikwa gusa. Banza usuzume icyo ugura.', // TODO(native-review)
    demo: 'Ububiko bw’igerageza', // TODO(native-review)
    budget: 'Shakisha ukurikije amafaranga ufite', // TODO(native-review)
    below: 'Munsi ya {price}', // TODO(native-review)
    above: 'Kuva kuri {price}', // TODO(native-review)
    selected: 'Byatoranyijwe', // TODO(native-review)
    open: 'Fungura itangazo', // TODO(native-review)
    performance: 'Imikorere y’amatangazo', // TODO(native-review)
    select: 'Hitamo', // TODO(native-review)
  },
  meta: {
    overview: 'Incamake', // TODO(native-review)
    inventory: 'Ububiko', // TODO(native-review)
    enquiries: 'Ubusabe', // TODO(native-review)
    performance: 'Imikorere', // TODO(native-review)
    business: "Umwirondoro w'ubucuruzi", // TODO(native-review)
    team: 'Itsinda', // TODO(native-review)
    verification: 'Igenzura', // TODO(native-review)
    drafts: 'Inyandiko zibitswe', // TODO(native-review)
    stock: 'Ibiri mu bubiko', // TODO(native-review)
    promotions: 'Kwamamaza', // TODO(native-review)
    listing: 'Ibisobanuro by’itangazo', // TODO(native-review)
  },
  layout: {
    switchBusiness: 'Hindura ubucuruzi', // TODO(native-review)
    loadFailed: 'Ntibyashobotse gufungura ubucuruzi bwawe.', // TODO(native-review)
  },
  common: {
    listing: 'Itangazo', // TODO(native-review)
    status: 'Uko bihagaze', // TODO(native-review)
    viewDetails: 'Reba ibisobanuro', // TODO(native-review)
    viewPublic: 'Reba ku isoko', // TODO(native-review)
    addCar: 'Ongeraho imodoka', // TODO(native-review)
    addPart: 'Ongeraho igikoresho', // TODO(native-review)
    car: 'Imodoka', // TODO(native-review)
    part: 'Igikoresho', // TODO(native-review)
  },
  chart: {
    title: 'Abarebye n’abakanze', // TODO(native-review)
    description:
      'Imibare ya buri munsi, isaha ya Kigali. Gukanda ni uguhamagara, WhatsApp no kureba nimero.', // TODO(native-review)
    period: 'Igihe', // TODO(native-review)
    empty: 'Nta warebye muri iki gihe', // TODO(native-review)
    emptyBody: 'Amatangazo ari ku isoko abona abayareba n’abakanda buri munsi.', // TODO(native-review)
    summary: 'Imbonerahamwe y’iminsi {days} ishize: abarebye {views}, abakanze {taps}.', // TODO(native-review)
  },
  overview: {
    description: '{name} · iminsi 30 ishize ugereranyije n’iminsi 30 yabanje', // TODO(native-review)
    descriptionPersonal: 'Amatangazo yawe · iminsi 30 ishize ugereranyije n’iminsi 30 yabanje', // TODO(native-review)
    publicProfile: 'Reba umwirondoro rusange', // TODO(native-review)
    kpis: 'Imibare y’ingenzi', // TODO(native-review)
    kpi: {
      inventory: 'Reba ububiko', // TODO(native-review)
      pending: 'Reba ategerejwe isuzuma', // TODO(native-review)
      views: 'Reba imikorere', // TODO(native-review)
      taps: 'Reba ubusabe', // TODO(native-review)
    },
    attention: {
      description: 'Amatangazo yo gukosora, kongerera igihe cyangwa kuzuza', // TODO(native-review)
      empty: 'Nta kintu gikeneye kwitabwaho', // TODO(native-review)
      emptyBody:
        'Amatangazo asabwa impinduka, ari hafi kurangira n’ibikoresho bigiye gushira bigaragara hano.', // TODO(native-review)
      stale: 'Umubare waherukaga kwemezwa {date}', // TODO(native-review)
      fix: 'Kosora wongere wohereze', // TODO(native-review)
      more: { one: 'Ikindi {count}', other: 'Ibindi {count}' }, // TODO(native-review)
      viewAll: 'Fungura ububiko', // TODO(native-review)
    },
    enquiries: {
      description: 'Guhamagara, WhatsApp no kureba nimero ku matangazo yawe', // TODO(native-review)
      viewAll: 'Reba byose', // TODO(native-review)
      empty: 'Nta busabe buraza', // TODO(native-review)
      emptyBody:
        'Umuguzi nakanda Hamagara, WhatsApp cyangwa Reba nimero ku itangazo ryawe, bizagaragara hano.', // TODO(native-review)
    },
    quick: {
      title: 'Ibikorwa byihuse', // TODO(native-review)
      addCar: 'Ongeraho imodoka', // TODO(native-review)
      addCarBody: 'Amafoto, ibiyiranga n’igiciro. Irasuzumwa mbere yo kujya ahagaragara.', // TODO(native-review)
      addPart: 'Ongeraho igikoresho', // TODO(native-review)
      addPartBody: 'Nimero y’igikoresho, imodoka gihura nazo, umubare n’igiciro.', // TODO(native-review)
      drafts: 'Komeza inyandiko', // TODO(native-review)
      draftsBody: { one: 'Inyandiko {count} ibitswe', other: 'Inyandiko {count} zibitswe' }, // TODO(native-review)
      noDrafts: 'Nta nyandiko ibitswe', // TODO(native-review)
      stock: 'Suzuma ibiri mu bubiko', // TODO(native-review)
      stockBody: 'Emeza imibare kugira ngo abaguzi babone ibyo ufite.', // TODO(native-review)
      promote: 'Saba kwamamazwa', // TODO(native-review)
      promoteBody: 'Saba ikirango “Byamamajwe” ku itangazo riri ku isoko.', // TODO(native-review)
    },
  },
  inventory: {
    description: 'Imodoka n’ibikoresho byose ushyira ku isoko, uko byaba bihagaze kose.', // TODO(native-review)
    drafts: 'Inyandiko zibitswe', // TODO(native-review)
    tabs: 'Ubwoko bw’itangazo', // TODO(native-review)
    carsTitle: 'Imodoka', // TODO(native-review)
    partsTitle: 'Ibikoresho by’imodoka',
    carsDescription: 'Hagarika, ugaragaze ko yagurishijwe, wongere igihe cyangwa ubike imodoka zawe.', // TODO(native-review)
    partsDescription: 'Hindura imibare n’ibiri mu bubiko, cyangwa uhagarike ubike ibikoresho.', // TODO(native-review)
    allStatuses: 'Uko byose bihagaze', // TODO(native-review)
    sort: {
      updated: 'Ibyahinduwe vuba', // TODO(native-review)
      price_desc: 'Igiciro kinini', // TODO(native-review)
      price_asc: 'Igiciro gito', // TODO(native-review)
      views: 'Ibyarebwe cyane', // TODO(native-review)
      taps: 'Ibyakanzweho cyane', // TODO(native-review)
      title: 'Izina A–Z', // TODO(native-review)
    },
    columns: {
      stock: 'Ububiko', // TODO(native-review)
      views: 'Abarebye', // TODO(native-review)
      taps: 'Abakanze', // TODO(native-review)
      updated: 'Byahinduwe', // TODO(native-review)
    },
    sku: 'SKU {sku}',
    tapsCount: { one: 'Ukanze {count}', other: 'Abakanze {count}' }, // TODO(native-review)
    expiresOn: 'Rirangira {date}', // TODO(native-review)
    moderatorNote: 'Umugenzuzi yasabye impinduka', // TODO(native-review)
    rejectedNote: 'Umugenzuzi ntiyaryemeje', // TODO(native-review)
    stockButton: 'Stock quantity · {count} · {name}', // TODO(native-review)
    empty: {
      cars: 'Nta modoka uraashyiraho', // TODO(native-review)
      carsBody:
        'Shyiraho imodoka yawe ya mbere n’amafoto, ibiyiranga n’igiciro. Umugenzuzi arayisuzuma mbere y’uko ijya ahagaragara.', // TODO(native-review)
      parts: 'Nta gikoresho uraashyiraho', // TODO(native-review)
      partsBody: 'Shyiraho igikoresho na nimero yacyo, imodoka gihura nazo n’umubare ufite.', // TODO(native-review)
    },
    confirm: {
      soldTitle: 'Kwemeza ko {name} yagurishijwe?', // TODO(native-review)
      soldBody: 'Abaguzi ntibazongera kuyibona, kandi itangazo ryagurishijwe ntirihindurwa.', // TODO(native-review)
      archiveTitle: 'Kubika {name}?', // TODO(native-review)
      archiveBody: 'Rivanwa ku isoko no mu bubiko bukora. Itangazo ryabitswe ntirihindurwa.', // TODO(native-review)
      renewTitle: 'Kongerera igihe {name}?', // TODO(native-review)
      renewBody: 'Riguma ku isoko indi minsi {days}.', // TODO(native-review)
      renewExpiredBody: 'Itangazo ryarangiye ribanza gusuzumwa mbere yo kongera kujya ahagaragara.', // TODO(native-review)
    },
    toast: {
      paused: '{name} ryahagaritswe by’agateganyo', // TODO(native-review)
      published: '{name} ryongeye kujya ahagaragara', // TODO(native-review)
      out_of_stock: '{name} ryagaragajwe ko ryashize', // TODO(native-review)
      sold: '{name} ryagaragajwe ko ryagurishijwe', // TODO(native-review)
      archived: '{name} ryabitswe', // TODO(native-review)
      renewed: '{name} ryongerewe igihe', // TODO(native-review)
      resubmitted: '{name} ryongeye koherezwa gusuzumwa', // TODO(native-review)
    },
    bulk: {
      paused: 'Hagarika', // TODO(native-review)
      published: 'Subukura', // TODO(native-review)
      sold: 'Byagurishijwe', // TODO(native-review)
      archived: 'Bika', // TODO(native-review)
      pausedTitle: { one: 'Guhagarika itangazo {count}?', other: 'Guhagarika amatangazo {count}?' }, // TODO(native-review)
      publishedTitle: { one: 'Gusubukura itangazo {count}?', other: 'Gusubukura amatangazo {count}?' }, // TODO(native-review)
      soldTitle: {
        one: 'Kwemeza ko itangazo {count} ryagurishijwe?',
        other: 'Kwemeza ko amatangazo {count} yagurishijwe?',
      }, // TODO(native-review)
      archivedTitle: { one: 'Kubika itangazo {count}?', other: 'Kubika amatangazo {count}?' }, // TODO(native-review)
      pausedBody: 'Amatangazo yahagaritswe ntagaragara ku baguzi kugeza uyasubukuye.', // TODO(native-review)
      publishedBody: 'Amatangazo yasubukuwe yongera kugaragara ku baguzi.', // TODO(native-review)
      soldBody: 'Abaguzi ntibazongera kuyabona, kandi amatangazo yagurishijwe ntahindurwa.', // TODO(native-review)
      archivedBody: 'Avanwa ku isoko no mu bubiko bukora, kandi ntahindurwa.', // TODO(native-review)
      skipped: {
        one: 'Itangazo {count} ryatoranyijwe ntirishobora iri hinduka, rizaguma uko riri.',
        other: 'Amatangazo {count} yatoranyijwe ntashobora iri hinduka, azaguma uko ari.',
      }, // TODO(native-review)
      done: { one: 'Itangazo {count} ryahinduwe', other: 'Amatangazo {count} yahinduwe' }, // TODO(native-review)
      failed: {
        one: 'Itangazo {count} ntiryashoboye guhindurwa',
        other: 'Amatangazo {count} ntiyashoboye guhindurwa',
      }, // TODO(native-review)
    },
  },
  stockDialog: {
    label: 'Umubare uri mu bubiko', // TODO(native-review)
    decrease: 'Gabanya umubare', // TODO(native-review)
    increase: 'Ongera umubare', // TODO(native-review)
    zeroHint: 'Kuri 0, igikoresho kiri ku isoko kigaragara ko cyashize kugeza wongeyeho.', // TODO(native-review)
    saveAria: 'Bika · Stock quantity', // TODO(native-review)
    invalid: 'Andika umubare wuzuye kuva kuri 0 kugeza kuri 1.000.000.', // TODO(native-review)
    saved: '{name}: {count} mu bubiko', // TODO(native-review)
  },
  detail: {
    backToInventory: 'Subira mu bubiko', // TODO(native-review)
    notFound: 'Iri tangazo ntiryabonetse', // TODO(native-review)
    notFoundBody: 'Rishobora kuba ryarasibwe, cyangwa ari iry’undi mucuruzi.', // TODO(native-review)
    moderation: {
      changes: 'Hasabwe impinduka', // TODO(native-review)
      rejected: 'Ntiryemejwe', // TODO(native-review)
      note: 'Icyo umugenzuzi yanditse, {date}', // TODO(native-review)
    },
    performance: {
      title: 'Imikorere', // TODO(native-review)
      views: 'Abarebye mu minsi 30', // TODO(native-review)
      taps: 'Abakanze mu minsi 30', // TODO(native-review)
      enquiries: 'Ubusabe', // TODO(native-review)
      enquiriesNew: { one: 'Bushya {count}', other: 'Bushya {count}' }, // TODO(native-review)
      lifetime: 'Abarebye {views} n’abakanze {taps} kuva ryashyirwaho', // TODO(native-review)
      rate: 'Ijanisha ry’abakanze {rate}', // TODO(native-review)
    },
    summary: {
      title: 'Incamake', // TODO(native-review)
      photos: { one: 'Ifoto {count}', other: 'Amafoto {count}' }, // TODO(native-review)
    },
    specs: {
      year: 'Umwaka', // TODO(native-review)
      mileage: 'Ibilometero', // TODO(native-review)
      engine: 'Moteri', // TODO(native-review)
      fuel: 'Ibicanwa', // TODO(native-review)
      transmission: 'Garebox', // TODO(native-review)
      drive: 'Imikorere y’amapine', // TODO(native-review)
      body: 'Ubwoko bw’imodoka', // TODO(native-review)
      location: 'Aho iherereye', // TODO(native-review)
      condition: 'Uko imeze', // TODO(native-review)
      brand: 'Ikirango', // TODO(native-review)
      oem: 'Nimero ya OEM', // TODO(native-review)
      category: 'Icyiciro', // TODO(native-review)
      quantity: 'Umubare', // TODO(native-review)
      sku: 'SKU',
      origin: 'Inkomoko', // TODO(native-review)
      fitment: 'Imodoka gihura nazo', // TODO(native-review)
      vehicles: { one: 'Gihura n’imodoka {count}', other: 'Gihura n’imodoka {count}' }, // TODO(native-review)
      warranty: 'Garanti', // TODO(native-review)
      delivery: 'Kugeza ku muguzi', // TODO(native-review)
      deliveryYes: 'Birashoboka', // TODO(native-review)
      viewing: 'Aho isurwa', // TODO(native-review)
    },
    private: {
      title: 'Amakuru y’ibanga', // TODO(native-review)
      body: 'Ni wowe, itsinda ryawe n’abagenzuzi ba AUTOCROSS gusa mubibona. Abaguzi babona “Bihishwe ku bw’umutekano”.', // TODO(native-review)
      vin: 'VIN',
      plate: 'Pulaki', // TODO(native-review)
    },
    dates: {
      title: 'Amatariki', // TODO(native-review)
      created: 'Ryakozwe', // TODO(native-review)
      published: 'Ryagiye ahagaragara', // TODO(native-review)
      expires: 'Rirangira', // TODO(native-review)
      featuredUntil: 'Ryamamazwa kugeza', // TODO(native-review)
      updated: 'Riherutse guhindurwa', // TODO(native-review)
      stock: 'Ububiko bwemejwe', // TODO(native-review)
    },
    history: {
      title: 'Amateka y’uko ryagiye rihagaze', // TODO(native-review)
      description: 'Buri hinduka rigaragaza uwarikoze, igihe n’impamvu.', // TODO(native-review)
      change: '{from} → {to}',
      created: 'Ryakozwe ari {to}', // TODO(native-review)
      you: 'Wowe', // TODO(native-review)
      system: 'AUTOCROSS, mu buryo bwikora', // TODO(native-review)
      moderator: 'Umugenzuzi wa AUTOCROSS', // TODO(native-review)
      team: 'Umunyamuryango w’itsinda', // TODO(native-review)
      empty: 'Nta hinduka riraba', // TODO(native-review)
    },
    enquiries: {
      title: 'Ubusabe kuri iri tangazo', // TODO(native-review)
      empty: 'Nta busabe kuri iri tangazo buraza', // TODO(native-review)
      emptyBody: 'Abaguzi bakanda Hamagara, WhatsApp cyangwa Reba nimero bagaragara hano.', // TODO(native-review)
    },
  },
  drafts: {
    description:
      'Amafishi yo kugurisha abika uko wuzuza. Komeza inyandiko cyangwa usibe izo utagikeneye.', // TODO(native-review)
    title: 'Inyandiko zibitswe', // TODO(native-review)
    columns: {
      draft: 'Inyandiko', // TODO(native-review)
      progress: 'Aho igeze', // TODO(native-review)
      saved: 'Iheruka kubikwa', // TODO(native-review)
    },
    untitled: 'Inyandiko itagira izina', // TODO(native-review)
    editing: 'Impinduka ku itangazo risanzwe', // TODO(native-review)
    step: 'Intambwe {current} kuri {total} · {step}', // TODO(native-review)
    resume: 'Komeza', // TODO(native-review)
    deleteTitle: 'Gusiba iyi nyandiko?', // TODO(native-review)
    deleteBody: '“{name}” irakurwa mu nyandiko zawe. Ntibishobora gusubizwaho.', // TODO(native-review)
    deleted: 'Inyandiko yasibwe', // TODO(native-review)
    empty: 'Nta nyandiko', // TODO(native-review)
    emptyBody: 'Iyo utangiye itangazo ukarivamo utaraaryohereza, ribikwa hano.', // TODO(native-review)
  },
  stock: {
    description:
      'Komeza imibare igezweho. Abaguzi babona “Banza ubaze umucuruzi niba gihari” ku bikoresho bitemejwe mu minsi {days}.', // TODO(native-review)
    title: 'Ibikoresho biri mu bubiko', // TODO(native-review)
    tableDescription: 'Hindura umubare, hanyuma ubike. Kubika binemeza ububiko uyu munsi.', // TODO(native-review)
    quantity: 'Umubare mu bubiko', // TODO(native-review)
    update: 'Hindura ububiko', // TODO(native-review)
    confirmed: 'Byemejwe bwa nyuma', // TODO(native-review)
    tiles: {
      tracked: 'Ibikoresho bikurikiranwa', // TODO(native-review)
      low: 'Bigiye gushira', // TODO(native-review)
      lowHint: 'Bitatu cyangwa munsi yaho', // TODO(native-review)
      stale: 'Bikeneye kwemezwa', // TODO(native-review)
      staleHint: 'Bitemejwe mu minsi {days}', // TODO(native-review)
      out: 'Byashize', // TODO(native-review)
      outHint: 'Byagaragajwe ko byashize cyangwa ari 0', // TODO(native-review)
    },
    filter: {
      label: 'Erekana', // TODO(native-review)
      all: 'Ibikoresho byose', // TODO(native-review)
      low: 'Bigiye gushira', // TODO(native-review)
      stale: 'Bikeneye kwemezwa', // TODO(native-review)
      out: 'Byashize', // TODO(native-review)
    },
    columns: {
      part: 'Igikoresho', // TODO(native-review)
      quantity: 'Umubare', // TODO(native-review)
      inStock: 'Birahari',
    },
    stale: 'Bishaje', // TODO(native-review)
    quantityAria: 'Umubare wa {name}', // TODO(native-review)
    saveAria: 'Bika umubare wa {name}', // TODO(native-review)
    undo: 'Kuraho impinduka kuri {name}', // TODO(native-review)
    saved: '{name}: {count} mu bubiko', // TODO(native-review)
    markChecked: 'Emeza ko byasuzumwe uyu munsi', // TODO(native-review)
    markCheckedAria: 'Emeza ko {name} yasuzumwe uyu munsi', // TODO(native-review)
    bulkChecked: 'Emeza ububiko uyu munsi', // TODO(native-review)
    checkedToast: {
      one: 'Ububiko bwemejwe ku gikoresho {count}',
      other: 'Ububiko bwemejwe ku bikoresho {count}',
    }, // TODO(native-review)
    inStockAria: 'Birahari · {name}', // TODO(native-review)
    backInStock: '{name} cyongeye kuboneka', // TODO(native-review)
    empty: 'Nta bikoresho byo gukurikirana', // TODO(native-review)
    emptyBody: 'Shyiraho igikoresho kugira ngo ucunge umubare wacyo hano.', // TODO(native-review)
  },
  enquiries: {
    description: 'Abaguzi bakanze Hamagara, WhatsApp cyangwa Reba nimero ku matangazo yawe.', // TODO(native-review)
    title: 'Ubusabe bwose', // TODO(native-review)
    intent: 'Gukanda kuri WhatsApp bigaragaza ubushake bwo kuvugana, si igurisha ryarangiye.', // TODO(native-review)
    intentBody:
      'Vugana n’umuguzi, hanyuma uhindure uko bihagaze kugira ngo itsinda ryawe rimenye uwo mwavuganye.', // TODO(native-review)
    tabs: 'Uko ubusabe buhagaze', // TODO(native-review)
    all: 'Byose', // TODO(native-review)
    channel: 'Uburyo', // TODO(native-review)
    allChannels: 'Uburyo bwose', // TODO(native-review)
    type: 'Ubwoko bw’itangazo', // TODO(native-review)
    allTypes: 'Imodoka n’ibikoresho', // TODO(native-review)
    columns: {
      channel: 'Uburyo', // TODO(native-review)
      buyer: 'Umuguzi', // TODO(native-review)
      time: 'Igihe', // TODO(native-review)
    },
    taps: { one: '· inshuro {count}', other: '· inshuro {count}' }, // TODO(native-review)
    statusAria: 'Uko ubusabe kuri {name} buhagaze', // TODO(native-review)
    statusSaved: 'Ubusabe bwashyizwe kuri {status}', // TODO(native-review)
    listingGone: 'Itangazo ntirikiboneka', // TODO(native-review)
    empty: 'Nta busabe buraza', // TODO(native-review)
    emptyBody:
      'Umuguzi nakanda Hamagara, WhatsApp cyangwa Reba nimero ku itangazo ryawe, bizagaragara hano.', // TODO(native-review)
  },
  performance: {
    description: 'Uko abaguzi bitabira buri tangazo ryawe.', // TODO(native-review)
    rateHint: 'Abakanze kuri buri 100 barebye', // TODO(native-review)
    vsPrevious: 'ugereranyije n’iminsi {days} yabanje', // TODO(native-review)
    tableDescription: 'Abarebye n’abakanze kuri buri tangazo mu gihe cyatoranyijwe', // TODO(native-review)
    columns: {
      views: 'Abarebye', // TODO(native-review)
      taps: 'Abakanze', // TODO(native-review)
      rate: 'Ijanisha', // TODO(native-review)
      trend: 'Abarebye buri munsi', // TODO(native-review)
      promotion: 'Kwamamazwa', // TODO(native-review)
    },
    sort: {
      views: 'Ibyarebwe cyane', // TODO(native-review)
      taps: 'Ibyakanzweho cyane', // TODO(native-review)
      rate: 'Ijanisha riri hejuru', // TODO(native-review)
    },
    promote: 'Saba kwamamazwa', // TODO(native-review)
    trendAria: 'Abarebye {name} buri munsi', // TODO(native-review)
    empty: 'Nta bikorwa ku matangazo biraba', // TODO(native-review)
    emptyBody: 'Abarebye n’abakanze bazagaragara hano amatangazo yawe nagera ku isoko.', // TODO(native-review)
  },
  promotions: {
    description:
      'Saba ikirango “Byamamajwe” ku itangazo riri ku isoko. Umuyobozi wa AUTOCROSS yemeza buri busabe.', // TODO(native-review)
    how: {
      title: 'Uko kwamamaza bikora', // TODO(native-review)
      step1Title: 'Hitamo itangazo', // TODO(native-review)
      step1: 'Itangazo ryose riri ku isoko ridafite ubundi busabe rishobora kwamamazwa iminsi 7, 14 cyangwa 30.', // TODO(native-review)
      step2Title: 'Umuyobozi arabisuzuma', // TODO(native-review)
      step2: 'Uhabwa ubutumwa iyo ubusabe bwemejwe cyangwa bwanzwe.', // TODO(native-review)
      step3Title: 'Abaguzi babona ikirango', // TODO(native-review)
      step3: 'Amatangazo yemejwe agira ikirango “Byamamajwe” kandi ashobora kugaragara mu murongo w’ibyamamajwe ku Ahabanza.', // TODO(native-review)
    },
    form: {
      title: 'Saba kwamamazwa', // TODO(native-review)
      description: 'Hitamo itangazo rimwe riri ku isoko n’igihe rizamara ryamamazwa.', // TODO(native-review)
      listing: 'Itangazo', // TODO(native-review)
      choose: 'Hitamo itangazo', // TODO(native-review)
      search: 'Shakisha mu matangazo yawe ari ku isoko', // TODO(native-review)
      noMatch: 'Nta tangazo rihuye n’ibyo ushaka', // TODO(native-review)
      duration: 'Igihe', // TODO(native-review)
      period: 'Igihe gisabwe: kuva {from} kugeza {to}', // TODO(native-review)
      submit: 'Ohereza ubusabe', // TODO(native-review)
      sent: 'Ubusabe bwoherejwe kuri {name}', // TODO(native-review)
      none: 'Nta tangazo rishobora kwamamazwa ubu', // TODO(native-review)
      noneBody: 'Amatangazo ari ku isoko adafite ubusabe cyangwa kwamamazwa birimo gukorwa ni yo yemerewe.', // TODO(native-review)
    },
    table: {
      title: 'Byamamajwe n’ibyasabwe', // TODO(native-review)
      description: 'Ubusabe butarasubizwa n’ibyamamajwe ubu', // TODO(native-review)
    },
    columns: {
      period: 'Igihe', // TODO(native-review)
      left: 'Igihe gisigaye', // TODO(native-review)
    },
    daysLeft: { one: 'Hasigaye umunsi {count}', other: 'Hasigaye iminsi {count}' }, // TODO(native-review)
    waiting: 'Bitegereje umuyobozi', // TODO(native-review)
    until: 'Kugeza {date}', // TODO(native-review)
    empty: 'Nta kiramamazwa', // TODO(native-review)
    emptyBody: 'Ubusabe wohereje bugaragara hano kugeza burangiye.', // TODO(native-review)
  },
  business: {
    description: 'Ibyo abaguzi babona ku ipaji yawe y’umucuruzi.', // TODO(native-review)
    readOnly: 'Nyir’ubucuruzi cyangwa umuyobozi ni bo bonyine bashobora guhindura umwirondoro.', // TODO(native-review)
    viewPublic: 'Reba ipaji rusange', // TODO(native-review)
    sections: {
      identity: 'Umwirondoro', // TODO(native-review)
      identityHint: 'Uko ubucuruzi bwawe bugaragara ku makarita, ku ipaji y’umucuruzi no mu busabe.', // TODO(native-review)
      about: 'Ibyerekeye', // TODO(native-review)
      aboutHint: 'Bigaragara ku ipaji yawe, mu Cyongereza no mu Kinyarwanda.', // TODO(native-review)
      location: 'Aho muherereye n’amasaha', // TODO(native-review)
      locationHint: 'Aho abaguzi babasanga, n’igihe.', // TODO(native-review)
      contact: 'Uko mwavugana', // TODO(native-review)
      contactHint: 'Nimero abaguzi babonaho. Uburyo wafunguye ni bwo bugaragara.', // TODO(native-review)
      private: 'Amakuru y’ibanga', // TODO(native-review)
      privateHint: 'Itsinda ryawe n’abakozi ba AUTOCROSS gusa ni bo babibona.', // TODO(native-review)
    },
    logo: 'Ikirango', // TODO(native-review)
    logoHint: 'Inyuguti zawe, zigaragara mu ruziga.', // TODO(native-review)
    name: 'Izina ry’ubucuruzi', // TODO(native-review)
    nameHint: 'Izina ryanditswe. Vugana na AUTOCROSS kugira ngo urihindure.', // TODO(native-review)
    type: 'Ubwoko bw’ubucuruzi', // TODO(native-review)
    descriptionEn: 'Ibisobanuro (Icyongereza)', // TODO(native-review)
    descriptionRw: 'Ibisobanuro (Ikinyarwanda)', // TODO(native-review)
    descriptionHint:
      'Interuro ebyiri cyangwa eshatu: ibyo mugurisha, ibirango muzi neza, uko babasura.', // TODO(native-review)
    addressHint: 'urugero: KG 11 Ave, hafi y’ihuriro rya Kacyiru', // TODO(native-review)
    location: 'Akarere n’umurenge', // TODO(native-review)
    locationChoose: 'Hitamo akarere cyangwa umurenge', // TODO(native-review)
    locationSearch: 'Shakisha uturere n’imirenge', // TODO(native-review)
    locationNone: 'Nta karere cyangwa umurenge bihuye', // TODO(native-review)
    hours: 'Amasaha yo gukora', // TODO(native-review)
    hoursHint: 'Isaha ya Kigali. Iminsi wazimije igaragara ko mufunze.', // TODO(native-review)
    open: 'Hafunguye', // TODO(native-review)
    opens: 'Hafungura', // TODO(native-review)
    closes: 'Hafunga', // TODO(native-review)
    dayAria: 'Hafunguye ku {day}', // TODO(native-review)
    hoursInvalid: 'Isaha yo gufunga igomba kuba nyuma y’iyo gufungura.', // TODO(native-review)
    phone: 'Nimero ya telefoni', // TODO(native-review)
    whatsapp: 'Nimero ya WhatsApp', // TODO(native-review)
    channelsHint: 'Siga nibura bumwe bufunguye.', // TODO(native-review)
    channelCall: 'Guhamagara', // TODO(native-review)
    channelWhatsapp: 'WhatsApp',
    channelsRequired: 'Siga nibura uburyo bumwe bwo kuvugana bugaragara.', // TODO(native-review)
    tin: 'TIN',
    tinHint: 'Nimero y’umusoro ya RRA, imibare 9.', // TODO(native-review)
    tinInvalid: 'TIN igira imibare 9.', // TODO(native-review)
    addressInvalid: 'Koresha inyuguti 3 kugeza kuri 160.', // TODO(native-review)
    descriptionInvalid: 'Koresha inyuguti zitarenze 2.000.', // TODO(native-review)
    discard: 'Kuraho impinduka', // TODO(native-review)
    saved: 'Umwirondoro w’ubucuruzi wabitswe', // TODO(native-review)
    individualTitle: 'Umwirondoro w’ubucuruzi ugenewe abacuruzi n’amaduka', // TODO(native-review)
    individualBody: 'Ugurisha nk’umuntu ku giti cye. Izina ryawe n’akarere kawe bigaragara ku matangazo yawe.', // TODO(native-review)
    goAccount: 'Fungura konti yawe', // TODO(native-review)
  },
  team: {
    description: 'Abantu bashobora gucunga amatangazo n’ubusabe bya {name}.', // TODO(native-review)
    title: 'Abagize itsinda', // TODO(native-review)
    inviteTitle: 'Tumira umunyamuryango', // TODO(native-review)
    inviteBody: 'Bazabona uburenganzira nibinjira bakoresheje iyi nimero.', // TODO(native-review)
    phoneHint: 'Nimero ya telefoni yo mu Rwanda, urugero 078 123 4567', // TODO(native-review)
    role: 'Inshingano', // TODO(native-review)
    roleHint: {
      manager: 'Ahindura amatangazo, umwirondoro w’ubucuruzi n’itsinda.', // TODO(native-review)
      staff: 'Acunga amatangazo, ububiko n’ubusabe.', // TODO(native-review)
    },
    send: 'Ohereza ubutumire', // TODO(native-review)
    invited: 'Ubutumire bwoherejwe kuri {phone}', // TODO(native-review)
    columns: {
      member: 'Umunyamuryango', // TODO(native-review)
      joined: 'Yinjiye', // TODO(native-review)
    },
    pending: 'Ubutumire butarakirwa', // TODO(native-review)
    roleAria: 'Inshingano za {name}', // TODO(native-review)
    roleTitle: 'Guhindura inshingano za {name} zikaba {role}?', // TODO(native-review)
    roleBody: 'Uburenganzira bwe burahinduka ako kanya.', // TODO(native-review)
    roleChanged: '{name} ubu ni {role}', // TODO(native-review)
    removeTitle: 'Gukura {name} muri {business}?', // TODO(native-review)
    removeBody: 'Ahita atakaza uburenganzira ku matangazo n’ubusabe by’ubu bucuruzi.', // TODO(native-review)
    removed: '{name} yakuwe mu itsinda', // TODO(native-review)
    ownerNote: 'Nyir’ubucuruzi ni we wenyine ushobora kugira umuntu umuyobozi.', // TODO(native-review)
    staffNote: 'Nyir’ubucuruzi cyangwa umuyobozi ni bo bonyine bashobora guhindura itsinda.', // TODO(native-review)
    individualTitle: 'Amatsinda agenewe ubucuruzi', // TODO(native-review)
    invitedOn: 'Yatumiwe {date}', // TODO(native-review)
    empty: 'Ni wowe wenyine kugeza ubu', // TODO(native-review)
    emptyBody: 'Tumira abakozi kugira ngo bacunge amatangazo kandi basubize ubusabe.', // TODO(native-review)
  },
  verification: {
    description: 'Ibyo AUTOCROSS yagenzuye kuri {name}.', // TODO(native-review)
    statusTitle: 'Uko igenzura rihagaze', // TODO(native-review)
    scopeTitle: 'Ibyagenzuwe', // TODO(native-review)
    noScope: 'Nta kiragenzurwa.', // TODO(native-review)
    pendingBody: 'Umugenzuzi arimo gusuzuma inyandiko zawe. Uzabona ubutumwa nafata icyemezo.', // TODO(native-review)
    rejectedBody: 'Ibyo woherereje ubushize ntibyemejwe. Soma icyo umugenzuzi yanditse, hanyuma wohereze izindi nyandiko.', // TODO(native-review)
    unverifiedBody: 'Ohereza inyandiko kugira ngo abaguzi babone ibyo AUTOCROSS yagenzuye.', // TODO(native-review)
    limits:
      'Kugenzurwa ntibivuze ko AUTOCROSS yasuzumye imodoka cyangwa igikoresho. Abaguzi basabwa gusuzuma buri kintu mbere yo kwishyura.', // TODO(native-review)
    case: {
      title: 'Ibyoherejwe vuba', // TODO(native-review)
      submitted: 'Byoherejwe {date}', // TODO(native-review)
      decided: 'Byafashweho icyemezo {date}', // TODO(native-review)
      note: 'Icyo umugenzuzi yanditse', // TODO(native-review)
    },
    documents: {
      title: 'Inyandiko zoherejwe', // TODO(native-review)
      empty: 'Nta nyandiko iroherezwa', // TODO(native-review)
      private: 'Inyandiko ni ibanga. Abagenzuzi bazifungura bakoresheje umuyoboro urangira nyuma y’iminota 5.', // TODO(native-review)
    },
    form: {
      title: 'Ohereza inyandiko', // TODO(native-review)
      resubmitTitle: 'Ohereza inyandiko nshya', // TODO(native-review)
      business: 'Ongeraho icyemezo cy’iyandikwa cya RDB n’inyandiko yerekana aderesi y’aho mukorera.', // TODO(native-review)
      user: 'Ongeraho indangamuntu yawe.', // TODO(native-review)
      document: 'Inyandiko {index}', // TODO(native-review)
      label: 'Izina ry’inyandiko', // TODO(native-review)
      labelPlaceholder: 'urugero: Icyemezo cy’iyandikwa cya RDB', // TODO(native-review)
      file: 'Dosiye', // TODO(native-review)
      add: 'Ongeraho indi nyandiko', // TODO(native-review)
      remove: 'Kuraho inyandiko {index}', // TODO(native-review)
      submitted: 'Inyandiko zoherejwe gusuzumwa', // TODO(native-review)
      invalid: 'Ha buri nyandiko izina ry’inyuguti 2 kugeza kuri 80 kandi uhitemo dosiye.', // TODO(native-review)
    },
    cannotSubmit: 'Nyir’ubucuruzi cyangwa umuyobozi ni bo bonyine bashobora kohereza inyandiko.', // TODO(native-review)
  },
}
