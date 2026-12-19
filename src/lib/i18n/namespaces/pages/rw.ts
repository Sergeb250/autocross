import type { Translation } from '@/lib/i18n/types'
import type { pagesEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const pagesRw: Translation<typeof pagesEn> = {
  meta: {
    about: 'Abo turi bo', // TODO(native-review)
    contact: 'Twandikire', // TODO(native-review)
    help: 'Ubufasha', // TODO(native-review)
    safety: 'Gura utekanye', // TODO(native-review)
    terms: 'Amategeko', // TODO(native-review)
    privacy: "Ibanga ry'amakuru", // TODO(native-review)
    credits: 'Abafotoye amafoto', // TODO(native-review)
    notFound: 'Iyi paji ntiyabonetse', // TODO(native-review)
    trust: 'Icyizere n’igenzura', // TODO(native-review)
    listingPolicy: 'Amategeko y’amatangazo', // TODO(native-review)
    cookies: 'Cookies n’ububiko bwa mudasobwa', // TODO(native-review)
  },
  common: {
    updated: 'Byavuguruwe {date}', // TODO(native-review)
    onThisPage: 'Kuri iyi paji', // TODO(native-review)
    stillStuck: 'Uracyakeneye ubufasha?', // TODO(native-review)
    stillStuckBody:
      "Itsinda ry'ubufasha risubiza ku minsi y'akazi kuva 08:00 kugeza 18:00, no ku wa Gatandatu kugeza 13:00.", // TODO(native-review)
    contactSupport: "Vugana n'ubufasha", // TODO(native-review)
    readSafety: "Soma inama z'umutekano", // TODO(native-review)
  },
  about: {
    eyebrow: 'Abo turi bo', // TODO(native-review)
    title: "Isoko rimwe ry'imodoka n'ibikoresho bizikoresha.", // TODO(native-review)
    intro:
      "AUTOCROSS igaragaza imodoka zigurishwa n'ibikoresho by'imodoka by'abacuruzi, amaduka y'ibikoresho, abaranguza n'abantu ku giti cyabo mu Rwanda hose. Abaguzi bareba ku buntu kandi bavugana n'abagurisha bakoresheje telefoni cyangwa WhatsApp.", // TODO(native-review)
    how: {
      title: 'Uko bikora', // TODO(native-review)
      browse:
        "Shakisha imodoka ukurikije ikirango, ubwoko, umwaka n'akarere, cyangwa ushake ibikoresho bifite inyandiko y'uko bihura n'imodoka yawe.", // TODO(native-review)
      contact:
        'Hamagara cyangwa wandikire ugurisha. Ntitwakira amafaranga, ingwate cyangwa kubika.', // TODO(native-review)
      meet: "Hura n'ugurisha, urebe imodoka cyangwa igikoresho imbonankubone, mwumvikane hagati yanyu.", // TODO(native-review)
    },
    verification: {
      title: 'Icyo “yemejwe” bisobanura', // TODO(native-review)
      body: "Ugurisha wemejwe yagenzuwe n'itsinda ryacu kwandikwa kw'ubucuruzi bwe (cyangwa indangamuntu ku bantu ku giti cyabo). Ikimenyetso kivuga neza icyagenzuwe n'igihe. Kwemezwa ntibisobanura ko AUTOCROSS yagenzuye imodoka cyangwa igikoresho.", // TODO(native-review)
    },
    moderation: {
      title: 'Igenzura na raporo', // TODO(native-review)
      body: "Buri tangazo rishya rirasuzumwa mbere yo kujya ahagaragara. Abagenzuzi barebe ko amafoto ahuye n'itangazo, ko igiciro gishoboka kandi ko nimero zikora. Umuntu wese winjiye ashobora gutanga raporo ku itangazo.", // TODO(native-review)
    },
    privacy: {
      title: 'Amakuru bwite aguma ari ibanga', // TODO(native-review)
      body: 'Abagurisha baduha VIN na pulaki kugira ngo abagenzuzi basuzume itangazo. Abaguzi ntibabibona ku rubuga; saba ugurisha akwereke impapuro muhuye.', // TODO(native-review)
    },
    demo: {
      title: 'Ibyerekeye iri gerageza', // TODO(native-review)
      body: 'Iri ni igerageza rikora rya AUTOCROSS. Nta na kimwe kiri hano ari ukugurisha nyakuri.', // TODO(native-review)
      points: {
        catalogue:
          'Imodoka 500 n’ibikoresho 500 ni amatangazo y’icyitegererezo yakozwe hifashishijwe moderi nyazo n’amafoto afite uruhushya rwisanzuye. Amafoto y’ibikoresho yerekana ubwoko bw’igikoresho, si icyo bagurisha nyirizina.', // TODO(native-review)
        people:
          'Abagurisha, ubucuruzi, ibiciro, nimero za telefoni, ibitekerezo, ububiko, ibihuye n’imodoka n’ibikorwa ni ingero gusa. Ntibihagarariye abantu cyangwa ibigo nyabyo.', // TODO(native-review)
        contact: 'Utubuto two guhamagara na WhatsApp twerekana nimero mu itangazo aho guhamagara.', // TODO(native-review)
        storage:
          'Ibyo ukora hano (ibyo wakunze, ibitarangiye, ibyemezo) biguma muri iyi mudasobwa. Serivisi nyakuri ikenera seriveri yo kwinjira, kubika, kugenzura no kohereza ubutumwa.', // TODO(native-review)
      },
    },
    ctaCars: 'Reba imodoka', // TODO(native-review)
    ctaParts: "Reba ibikoresho by'imodoka", // TODO(native-review)
  },
  contact: {
    eyebrow: 'Twandikire', // TODO(native-review)
    title: "Vugana n'itsinda rya AUTOCROSS", // TODO(native-review)
    intro:
      "Ku bibazo byerekeye itangazo, vugana n'ugurisha uhereye ku paji y'itangazo. Ku bijyanye na konti yawe, raporo cyangwa kwemeza ugurisha, tuvugishe hano.", // TODO(native-review)
    channels: {
      title: 'Uburyo bwo kubona ubufasha', // TODO(native-review)
      phone: 'Telefoni', // TODO(native-review)
      whatsapp: 'WhatsApp',
      email: 'Imeri', // TODO(native-review)
      office: 'Ibiro', // TODO(native-review)
      officeValue: 'KG 7 Ave, Kacyiru, Kigali',
      hours: 'Amasaha', // TODO(native-review)
      hoursValue: 'Kuwa 1–5 08:00–18:00 · Kuwa 6 08:00–13:00', // TODO(native-review)
    },
    form: {
      title: 'Twoherereze ubutumwa', // TODO(native-review)
      name: 'Izina ryawe', // TODO(native-review)
      phone: 'Nimero ya telefoni', // TODO(native-review)
      phoneHint: 'Dusubiza kuri telefoni cyangwa WhatsApp.', // TODO(native-review)
      topic: 'Ingingo', // TODO(native-review)
      topics: {
        account: 'Konti yanjye', // TODO(native-review)
        listing: 'Itangazo nashyizeho', // TODO(native-review)
        report: "Raporo cyangwa ikibazo cy'umutekano", // TODO(native-review)
        verification: 'Kwemeza ugurisha', // TODO(native-review)
        other: 'Ikindi', // TODO(native-review)
      },
      message: 'Ubutumwa', // TODO(native-review)
      messagePlaceholder:
        "Tubwire ibyabaye kandi ushyiremo nimero y'itangazo (AX-… cyangwa PX-…) niba ihari.", // TODO(native-review)
      submit: 'Ohereza ubutumwa', // TODO(native-review)
      sending: 'Biroherezwa…', // TODO(native-review)
      sent: 'Ubutumwa bwoherejwe. Nimero yawe ni {reference}.', // TODO(native-review)
      errors: {
        name: 'Andika izina ryawe.', // TODO(native-review)
        phone: 'Andika nimero ya telefoni yo mu Rwanda, urugero 078 812 3456.', // TODO(native-review)
        message: 'Andika nibura inyuguti 20.', // TODO(native-review)
      },
    },
  },
  help: {
    eyebrow: 'Ubufasha', // TODO(native-review)
    title: 'Ibisubizo ku bibazo bikunze kubazwa', // TODO(native-review)
    intro:
      "Ibisubizo bigufi ku baguzi, abagurisha n'amaduka y'ibikoresho. Niba icyawe kitarimo, vugana n'ubufasha.", // TODO(native-review)
    groups: {
      buying: 'Kugura', // TODO(native-review)
      selling: 'Kugurisha', // TODO(native-review)
      parts: "Ibikoresho by'imodoka",
      account: 'Konti yawe', // TODO(native-review)
    },
    q: {
      contactSeller: {
        q: "Nvugana n'ugurisha nte?", // TODO(native-review)
        a: "Fungura itangazo ukande Hamagara, WhatsApp cyangwa Erekana nimero. Ntukeneye konti kugira ngo uvugane n'ugurisha.", // TODO(native-review)
      },
      payments: {
        q: 'Nshobora kwishyura nkoresheje AUTOCROSS?', // TODO(native-review)
        a: "Oya. AUTOCROSS ntiyakira amafaranga, ingwate cyangwa kubika. Mwumvikane igiciro n'uburyo bwo kwishyura n'ugurisha, kandi ntuzigere wishyura utarabona imodoka cyangwa igikoresho.", // TODO(native-review)
      },
      negotiable: {
        q: 'Ibiganirwaho bisobanura iki?', // TODO(native-review)
        a: 'Ugurisha yemera ibiciro mwaganiraho. Ibiciro bigaragara mu ifaranga ugurisha yahisemo, RWF cyangwa USD.', // TODO(native-review)
      },
      history: {
        q: "Ni nde wandika amateka y'imodoka?", // TODO(native-review)
        a: "Ugurisha. Amakuru y'impanuka, isuzuma n'itumizwa yanditseho “Byatanzwe n'ugurisha” kuko AUTOCROSS idasuzuma imodoka.", // TODO(native-review)
      },
      startSelling: {
        q: 'Ngurisha imodoka cyangwa igikoresho nte?', // TODO(native-review)
        a: 'Kanda Gurisha, winjire ukoresheje nimero ya telefoni ukurikize intambwe. Inyandiko yawe ibikwa uko ugenda, ushobora kuyirangiza nyuma uhereye ku kibaho cyawe.', // TODO(native-review)
      },
      review: {
        q: 'Kuki itangazo ryanjye ritaragaragara?', // TODO(native-review)
        a: "Buri tangazo rishya ribanza gusuzumwa n'umugenzuzi. Niba hari icyo gukosora, uzabona impamvu y'umugenzuzi ku kibaho cyawe.", // TODO(native-review)
      },
      photos: {
        q: 'Ni ayahe mafoto nshobora gushyiraho?', // TODO(native-review)
        a: "Amadosiye ya JPG, PNG, WebP cyangwa AVIF agera kuri MB 8 buri imwe, hagati y'amafoto 4 na 20 kuri buri modoka. Amafoto agabanywa kuri telefoni yawe mbere yo kohereza.", // TODO(native-review)
      },
      fitment: {
        q: "Menya nte ko igikoresho gihura n'imodoka yanjye?", // TODO(native-review)
        a: "Hitamo imodoka yawe ku paji y'ibikoresho. Igikoresho kigaragaza “Gihura” iyo gifite inyandiko y'uko gihura n'ubwo bwoko n'umwaka, kandi ikimenyetso kivuga aho iyo nyandiko ituruka.", // TODO(native-review)
      },
      stale: {
        q: 'Kuki igikoresho cyanditseho “Emeza n’ugurisha ko gihari”?', // TODO(native-review)
        a: "Ugurisha amaze iminsi irenga 7 atavugurura umubare w'ibihari. Mubaze mbere yo kujya kugifata.", // TODO(native-review)
      },
      language: {
        q: 'Nshobora gukoresha AUTOCROSS mu Kinyarwanda?', // TODO(native-review)
        a: "Yego. Hindura hagati y'Icyongereza n'Ikinyarwanda ukoresheje akabuto k'ururimi igihe icyo ari cyo cyose.", // TODO(native-review)
      },
      delete: {
        q: 'Nsiba konti yanjye nte?', // TODO(native-review)
        a: 'Jya kuri Konti, hanyuma Ibanga, usabe gusiba. Tubyemeza tuguha nimero yihariye.', // TODO(native-review)
      },
    },
  },
  safety: {
    eyebrow: 'Gura utekanye', // TODO(native-review)
    title: "Genzura imodoka, impapuro n'ugurisha mbere yo kwishyura.", // TODO(native-review)
    intro: 'Amasezerano menshi agenda neza. Iri genzura rigufasha kwirinda atagenda neza.', // TODO(native-review)
    tips: {
      meet: {
        title: 'Muhurire ahantu hahurira abantu benshi', // TODO(native-review)
        body: 'Muhure ku manywa aho ugurisha akorera cyangwa ahantu hahurira abantu benshi, kandi uzane undi muntu.', // TODO(native-review)
      },
      vin: {
        title: 'Huza VIN n’impapuro', // TODO(native-review)
        body: "Saba kureba icyemezo cy'iyandikwa, urebe ko VIN na pulaki biriho bihura n'imodoka iri imbere yawe.", // TODO(native-review)
      },
      deposit: {
        title: 'Ntukishyure ingwate utarabona', // TODO(native-review)
        body: 'Ntukohereze amafaranga kuri mobile money cyangwa banki ku modoka cyangwa igikoresho utarabona. AUTOCROSS ntijya isaba kwishyura.', // TODO(native-review)
      },
      inspect: {
        title: 'Shaka usuzuma wigenga', // TODO(native-review)
        body: "Saba umukanishi wizeye gusuzuma moteri, ikaramu n'amateka y'isuzuma mbere yo kumvikana igiciro.", // TODO(native-review)
      },
      parts: {
        title: "Genzura nimero z'ibikoresho", // TODO(native-review)
        body: "Gereranya nimero ya OEM iri ku gikoresho, cyangwa ku gipfunyika cyacyo, n'iy'imodoka yawe. Ibikoresho by'umwimerere biba bifite ikimenyetso cy'uwabikoze.", // TODO(native-review)
      },
      verified: {
        title: "Soma ikimenyetso cy'ugurisha wemejwe", // TODO(native-review)
        body: "Ikimenyetso cyo kwemezwa kikubwira icyagenzuwe ku gurisha n'igihe. Ntibisobanura ko imodoka cyangwa igikoresho byagenzuwe.", // TODO(native-review)
      },
    },
    report: {
      title: 'Hari ikitagenda neza?', // TODO(native-review)
      body: 'Koresha Tanga raporo ku itangazo. Abagenzuzi basuzuma buri raporo kandi bashobora gukuraho itangazo.', // TODO(native-review)
    },
    emergency: "Niba uri mu kaga cyangwa wibwe, hamagara Polisi y'u Rwanda kuri 112.", // TODO(native-review)
  },
  terms: {
    eyebrow: 'Amategeko', // TODO(native-review)
    title: 'Amategeko yo gukoresha', // TODO(native-review)
    intro: "Incamake yoroshye y'amategeko yo gukoresha AUTOCROSS. Verisiyo {version}.", // TODO(native-review)
    sections: {
      service: {
        title: 'AUTOCROSS ni iki', // TODO(native-review)
        body: "AUTOCROSS ni isoko ry'amatangazo. Ntidutunze, ntidusuzuma, ntitugura kandi ntitugurisha imodoka n'ibikoresho bigaragara, kandi ntituri mu masezerano y'umuguzi n'ugurisha.", // TODO(native-review)
      },
      accounts: {
        title: 'Konti yawe', // TODO(native-review)
        body: 'Ukeneye nimero ya telefoni kugira ngo ubike ibyo ukunda, utange raporo cyangwa ugurishe. Ntuhe abandi uburyo bwo kwinjira; ni wowe ubazwa ibyoherejwe na konti yawe.', // TODO(native-review)
      },
      listings: {
        title: 'Amatangazo', // TODO(native-review)
        body: "Abagurisha bagomba gusobanura ukuri ku modoka n'ibikoresho, gukoresha amafoto yabo, no gutanga VIN na pulaki kuri buri modoka. Abagenzuzi bashobora gusaba impinduka, kwanga itangazo cyangwa kurikuraho.", // TODO(native-review)
      },
      prohibited: {
        title: 'Ibitemewe', // TODO(native-review)
        body: "Imodoka zibwe, ibikoresho by'amiganano bigurishwa nk'iby'umwimerere, ibiciro bishuka, amatangazo yisubiramo n'ibitutsi ntibyemewe kandi bituma konti ihagarikwa.", // TODO(native-review)
      },
      contact: {
        title: 'Kuvugana n’abagurisha', // TODO(native-review)
        body: 'Iyo ukanze Hamagara, WhatsApp cyangwa Erekana nimero, tubika ko wagaragaje ubushake kugira ngo ugurisha agukurikirane. Ntukoreshe nimero mu kohereza ubutumwa butifuzwa.', // TODO(native-review)
      },
      liability: {
        title: 'Inshingano', // TODO(native-review)
        body: "Abaguzi n'abagurisha bavugana ubwabo kandi ku bushake bwabo. Kurikiza inama z'umutekano kandi usuzume buri modoka n'igikoresho imbonankubone.", // TODO(native-review)
      },
      changes: {
        title: 'Impinduka', // TODO(native-review)
        body: 'Dushobora kuvugurura aya mategeko. Iyo tubikoze, duhindura nimero ya verisiyo kandi tukagusaba kongera kwemera.', // TODO(native-review)
      },
    },
  },
  privacy: {
    eyebrow: "Ibanga ry'amakuru", // TODO(native-review)
    title: "Itangazo ku ibanga ry'amakuru", // TODO(native-review)
    intro: "Ibyo dukusanya, impamvu, n'ibyo ushobora kudusaba kubikoraho. Verisiyo {version}.", // TODO(native-review)
    sections: {
      collect: {
        title: 'Ibyo dukusanya', // TODO(native-review)
        body: "Nimero ya telefoni n'izina ryawe, ururimi rwawe, amatangazo ubika n'ayo ureba, ibyo washakishije ukabika, gukanda kwawe ku nimero na raporo wohereje. Abagurisha kandi baduha amakuru y'itangazo, amafoto, VIN na pulaki.", // TODO(native-review)
      },
      use: {
        title: 'Impamvu tubikoresha', // TODO(native-review)
        body: "Gukoresha konti yawe, kwereka abagurisha abashishikajwe, kukumenyesha ibishya bihura n'ibyo ushaka, kugenzura amatangazo no kurinda umutekano w'isoko.", // TODO(native-review)
      },
      private: {
        title: 'Ibiguma ari ibanga', // TODO(native-review)
        body: "VIN na pulaki byerekwa gusa ugurisha n'abagenzuzi. Abagurisha bahitamo uburyo bwabo bwo kuvugana bugaragara.", // TODO(native-review)
      },
      share: {
        title: 'Abo tubiha', // TODO(native-review)
        body: "Ntitugurisha amakuru yawe. Abagurisha babona izina ryawe gusa iyo ubavugishije winjiye; bitabaye ibyo ugaragara nk'umushyitsi.", // TODO(native-review)
      },
      rights: {
        title: 'Amahitamo yawe', // TODO(native-review)
        body: "Ushobora guhindura igenamiterere ry'amatangazo, guhagarika abagurisha no gusaba gusiba konti yawe igihe icyo ari cyo cyose uhereye kuri Konti.", // TODO(native-review)
      },
    },
  },
  credits: {
    eyebrow: 'Abafotoye amafoto', // TODO(native-review)
    title: 'Abafotoye amafoto', // TODO(native-review)
    intro:
      "Amafoto y'imodoka n'ibikoresho kuri AUTOCROSS ni amafoto afite uburenganzira bufunguye yo kuri Wikimedia Commons, akoreshwa hakurikijwe impushya ziri hasi. Amafoto yashyizweho n'abagurisha ni ayabo.", // TODO(native-review)
    count: { one: 'Ifoto {count}', other: 'Amafoto {count}' }, // TODO(native-review)
    author: 'Uwayifotoye', // TODO(native-review)
    license: 'Uruhushya', // TODO(native-review)
    source: 'Inkomoko', // TODO(native-review)
    derived: "Yakomotse ku ifoto y'umwimerere ku ruhushya rumwe", // TODO(native-review)
    empty: 'Nta mafoto arashyirwaho.', // TODO(native-review)
  },
  trust: {
    eyebrow: 'Icyizere', // TODO(native-review)
    title: 'Uko icyizere gikora kuri AUTOCROSS', // TODO(native-review)
    intro:
      'Icyo ikimenyetso "cyemejwe" bisobanura, ibyo abagenzuzi basuzuma mbere y’uko itangazo rijya ahagaragara, n’uko amakuru y’ibanga arindwa.', // TODO(native-review)
    sections: {
      verified: {
        title: 'Icyo "cyemejwe" bisobanura', // TODO(native-review)
        body: 'Ikimenyetso cyemejwe gisobanura ko itsinda ryacu ryagenzuye ugurisha: indangamuntu na nimero ya telefoni ku bagurisha ku giti cyabo, n’icyemezo cy’ubucuruzi, TIN na nimero ya telefoni ku bacuruzi b’imodoka n’amaduka y’ibikoresho. Ikimenyetso kigaragaza neza ibyagenzuwe.', // TODO(native-review)
      },
      notInspected: {
        title: 'Icyo bitavuze', // TODO(native-review)
        body: 'AUTOCROSS ntisuzuma, ntigerageza kandi ntitunga imodoka n’ibikoresho bitangazwa. Ugurisha wemejwe ashobora gutangaza imodoka ifite ibibazo, bityo suzuma imodoka cyangwa igikoresho ubwawe mbere yo kwishyura.', // TODO(native-review)
      },
      review: {
        title: 'Isuzuma ry’amatangazo', // TODO(native-review)
        body: 'Amatangazo asuzumwa mbere yo kujya ahagaragara. Abagenzuzi barareba ko amafoto ahuye n’itangazo, ko igiciro gishoboka, ko nimero y’icyapa ihari kandi ihuye n’amafoto, no ko nimero zo guhamagara zikora. Nta muntu wemeza itangazo rye bwite.', // TODO(native-review)
      },
      plate: {
        title: 'Igenzura ry’icyapa na VIN', // TODO(native-review)
        body: 'Abagurisha batanga VIN na nimero y’icyapa bya buri modoka. Abagenzuzi bagereranya icyapa n’amafoto, bagasubiza itangazo bavuga impamvu iyo bidahuye. VIN n’icyapa ntibigaragazwa ku mugaragaro.', // TODO(native-review)
      },
      documents: {
        title: 'Inyandiko z’ibanga', // TODO(native-review)
        body: 'Inyandiko z’igenzura zibikwa mu ibanga. Abakozi babyemerewe bonyine ni bo bazifungura, bakoresheje umurongo urangira nyuma y’iminota mike, kandi buri gufungura kwandikwa.', // TODO(native-review)
      },
      fitment: {
        title: 'Guhuza kw’ibikoresho n’ububiko', // TODO(native-review)
        body: 'Igikoresho kigaragazwa nk’igihuye n’imodoka yawe gusa iyo hari inyandiko ibyemeza, kandi isoko ryayo rivugwa: kataloge y’uruganda, umucuruzi wemejwe cyangwa ugurisha. Ububiko butavuguruwe igihe kinini bugaragaza "Baza ugurisha niba bigihari".', // TODO(native-review)
      },
      reports: {
        title: 'Raporo n’igenzura', // TODO(native-review)
        body: 'Umuntu wese winjiye ashobora kurega itangazo rimwe. Abagenzuzi bakuraho raporo, basaba ugurisha gukosora itangazo, baburira ugurisha cyangwa bakuraho itangazo.', // TODO(native-review)
      },
      audit: {
        title: 'Buri cyemezo kirandikwa', // TODO(native-review)
        body: 'Kwemeza, gusubiza, gukuraho, guhagarika, guhindura inshingano n’igenamiterere byandikwa mu gitabo cy’ibikorwa hamwe n’uwabikoze, igihe n’impamvu.', // TODO(native-review)
      },
    },
  },
  listingPolicy: {
    eyebrow: 'Abagurisha', // TODO(native-review)
    title: 'Amategeko y’amatangazo', // TODO(native-review)
    intro: 'Amategeko buri tangazo ry’imodoka n’iry’igikoresho rikurikiza. Amatangazo ayarenga arasubizwa, akangwa cyangwa agakurwaho.', // TODO(native-review)
    sections: {
      what: {
        title: 'Ibyo ushobora gutangaza', // TODO(native-review)
        body: 'Imodoka n’ibikoresho utunze cyangwa wemerewe kugurisha, biri mu Rwanda. Abacuruzi, amaduka n’abarangura batangaza bakoresheje ubucuruzi bwabo bwemejwe; abantu ku giti cyabo batangaza mu mazina yabo.', // TODO(native-review)
      },
      accurate: {
        title: 'Amakuru y’ukuri', // TODO(native-review)
        body: 'Tanga ubwoko, moderi, umwaka, ibirometero n’imimerere by’ukuri, nimero za OEM uko zanditse, imodoka uzi ko bihuye, n’inenge uzi. Ibiciro biri mu RWF cyangwa USD kandi bigomba kuba igiciro nyacyo.', // TODO(native-review)
      },
      photos: {
        title: 'Amafoto', // TODO(native-review)
        body: 'Koresha amafoto yawe bwite y’icyo ugurisha: kuva kuri 4 kugeza kuri 20 ku modoka, nibura imwe ku gikoresho. JPG, PNG, WebP cyangwa AVIF kugeza kuri MB 8 buri imwe. Nta kimenyetso cy’urundi rubuga, nta nimero za telefoni ku mafoto, nta maso y’abantu.', // TODO(native-review)
      },
      private: {
        title: 'Amakuru y’ibanga', // TODO(native-review)
        body: 'Buri modoka ikenera VIN na nimero y’icyapa. Bikoreshwa mu isuzuma gusa kandi ntibigaragazwa ku mugaragaro. Hitamo uburyo abaguzi bashobora kukuvugisha.', // TODO(native-review)
      },
      prohibited: {
        title: 'Ibitemewe', // TODO(native-review)
        body: 'Imodoka cyangwa ibikoresho byibwe, imodoka zivugwa ko zarangije gasutamo kandi atari byo, ibikoresho by’impimbano bivugwa ko ari umwimerere, amatangazo asubiramo, gusaba ingwate mbere yo kureba, n’ibiciro bishuka.', // TODO(native-review)
      },
      review: {
        title: 'Isuzuma, igihe n’ivugurura', // TODO(native-review)
        body: 'Amatangazo mashya n’ayahinduwe ajya mu isuzuma. Itangazo risubijwe rizana impamvu; rikosore wongere urisubize. Amatangazo yatangajwe arangira nyuma y’igihe cyagenwe kandi ashobora kuvugururwa uhereye ku mbonerahamwe yawe.', // TODO(native-review)
      },
      stock: {
        title: 'Ububiko bw’ibikoresho', // TODO(native-review)
        body: 'Vugurura umubare w’ibiri mu bubiko. Iyo ububiko butemejwe igihe kirenze icyagenwe, abaguzi basabwa kukubaza niba bigihari.', // TODO(native-review)
      },
      featured: {
        title: 'Kwamamazwa', // TODO(native-review)
        body: 'Abagurisha bashobora gusaba ko itangazo ryatangajwe ryamamazwa. Amatangazo yamamazwa ahora agaragazwa, kandi umuyobozi yemeza buri busabe.', // TODO(native-review)
      },
      enforcement: {
        title: 'Ingamba', // TODO(native-review)
        body: 'Kurenga aya mategeko bishobora gutuma itangazo risubizwa cyangwa rikurwaho, uburirwa, cyangwa konti igahagarikwa. Niba utemeranya n’icyemezo, vugana n’ubufasha utanga nimero y’itangazo.', // TODO(native-review)
      },
    },
  },
  cookies: {
    eyebrow: 'Ibanga', // TODO(native-review)
    title: 'Cookies n’ububiko bwa mudasobwa', // TODO(native-review)
    intro: 'Ibyo iri gerageza ribika muri mudasobwa yawe, impamvu, n’uko wabisiba.', // TODO(native-review)
    sections: {
      what: {
        title: 'Ibyo tubika', // TODO(native-review)
        body: 'Iri gerageza ribika ururimi rwawe, kwemera amategeko, ibyo wakunze, ubushakashatsi wabitse, amatangazo warebye vuba, ibitarangiye n’amafoto washyizeho muri mudasobwa yawe (local storage na IndexedDB). Ntirishyiraho cookies zo kwamamaza cyangwa zo gukurikirana.', // TODO(native-review)
      },
      why: {
        title: 'Impamvu', // TODO(native-review)
        body: 'Kugira ngo ushobore kureba nta konti ufite kandi ibyo wahisemo bikomeze kuboneka ugarutse.', // TODO(native-review)
      },
      thirdParty: {
        title: 'Nta bagukurikirana bo hanze', // TODO(native-review)
        body: 'Muri iri gerageza nta bipimo by’imikoreshereze, nta kwamamaza kandi nta mbuga nkoranyambaga bigukurikirana.', // TODO(native-review)
      },
      clear: {
        title: 'Uko wabisiba', // TODO(native-review)
        body: 'Koresha "Subiramo igerageza" muri Konti › Ibikoresho by’igerageza, cyangwa usibe amakuru y’uru rubuga mu igenamiterere rya mudasobwa yawe.', // TODO(native-review)
      },
      production: {
        title: 'Mu serivisi nyakuri', // TODO(native-review)
        body: 'Serivisi nyakuri ya AUTOCROSS yakongeraho cookies z’ingenzi zo kwinjira. Ibipimo byose bitari ngombwa byashyirwa hano kandi bigafungwa kugeza ubyemeye.', // TODO(native-review)
      },
    },
  },
  notFound: {
    code: '404',
    title: 'Iyi paji ntibaho', // TODO(native-review)
    body: 'Umurongo ushobora kuba wangiritse, cyangwa itangazo ryagurishijwe cyangwa ryakuweho.', // TODO(native-review)
    home: 'Jya ahabanza', // TODO(native-review)
    cars: 'Reba imodoka', // TODO(native-review)
    parts: "Reba ibikoresho by'imodoka", // TODO(native-review)
  },
}
