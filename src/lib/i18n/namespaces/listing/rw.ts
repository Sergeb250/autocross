import type { Translation } from '@/lib/i18n/types'
import type { listingEn } from './en'

/** Kinyarwanda copy. Mark every string that is not one of the brief's exact terms with TODO(native-review). */
export const listingRw: Translation<typeof listingEn> = {
  card: {
    openListing: 'Fungura {title}', // TODO(native-review)
    yearTrim: '{year} · {trim}',
    featuredYear: 'Byatoranyijwe · {year}', // TODO(native-review)
    noPhoto: 'Nta foto irashyirwaho', // TODO(native-review)
    photoOf: 'Ifoto ya {title}', // TODO(native-review)
    viewsCount: { one: 'Yarebwe inshuro {count}', other: 'Yarebwe inshuro {count}' }, // TODO(native-review)
  },
  price: {
    was: 'Cyari {price}', // TODO(native-review)
    discount: '−{pct}%',
    discountLabel: 'Igabanuka rya {pct}%, cyari {price}', // TODO(native-review)
  },
  verified: {
    whatWeChecked: 'Ibyo AUTOCROSS yagenzuye', // TODO(native-review)
    showScope: 'Ugurisha wemejwe: reba ibyagenzuwe', // TODO(native-review)
    checkedOn: 'Byagenzuwe ku wa {date}', // TODO(native-review)
  },
  rating: {
    label: {
      one: 'Amanota {avg} kuri 5 ku gitekerezo {count}', // TODO(native-review)
      other: 'Amanota {avg} kuri 5 ku bitekerezo {count}', // TODO(native-review)
    },
  },
  favorite: {
    added: 'Byongewe mu byo ukunda', // TODO(native-review)
    removed: 'Byakuwe mu byo ukunda', // TODO(native-review)
    failed: 'Ntitwashoboye guhindura ibyo ukunda. Ongera ugerageze.', // TODO(native-review)
  },
  share: {
    text: '{title} kuri AUTOCROSS', // TODO(native-review)
    failed: 'Ntitwashoboye gukoporora umurongo. Wukoporore hejuru muri aderesi.', // TODO(native-review)
  },
  contact: {
    callSeller: 'Hamagara ugurisha', // TODO(native-review)
    whatsappSeller: 'Andikira ugurisha kuri WhatsApp', // TODO(native-review)
    callNumber: 'Hamagara {number}', // TODO(native-review)
    whatsappNumber: 'WhatsApp {number}',
    sellerContacts: 'Nimero za {name}', // TODO(native-review)
    failed: "Ntitwashoboye kubona nimero z'ugurisha. Ongera ugerageze.", // TODO(native-review)
  },
  report: {
    title: 'Menyesha ikibazo kuri iri tangazo', // TODO(native-review)
    description: 'Tubwire ikitagenda. Abagenzuzi ba AUTOCROSS ni bo bonyine babona raporo yawe.', // TODO(native-review)
    reason: 'Impamvu', // TODO(native-review)
    note: 'Ibisobanuro', // TODO(native-review)
    notePlaceholder: 'Wabonye iki? Amatariki, ubutumwa cyangwa ibiciro bifasha.', // TODO(native-review)
    noteHint: 'Si ngombwa, kugeza ku nyuguti 1.000.', // TODO(native-review)
    submit: 'Ohereza raporo', // TODO(native-review)
    sent: 'Raporo yoherejwe. Umugenzuzi azayisuzuma.', // TODO(native-review)
    alreadyReported: 'Wamaze gutanga raporo kuri iri tangazo. Umugenzuzi azayisuzuma.', // TODO(native-review)
    ownListing: 'Ntushobora gutanga raporo ku itangazo ryawe.', // TODO(native-review)
    reasonRequired: 'Hitamo impamvu', // TODO(native-review)
  },
  menu: {
    label: 'Ibindi bikorwa kuri {title}', // TODO(native-review)
  },
  gallery: {
    label: 'Amafoto ya {title}', // TODO(native-review)
    sections: "Ibice by'amafoto", // TODO(native-review)
    thumbnails: 'Amafoto yose', // TODO(native-review)
    thumb: 'Erekana ifoto {index} kuri {total}', // TODO(native-review)
    counter: 'Ifoto {index} kuri {total}', // TODO(native-review)
  },
  part: {
    oem: 'OEM',
    copyNumber: 'Koporora nimero {number}', // TODO(native-review)
    numberCopied: 'Nimero {number} yakoporowe', // TODO(native-review)
    copyFailed: "Ntitwashoboye gukoporora nimero y'igikoresho.", // TODO(native-review)
  },
  seller: {
    view: 'Reba ugurisha', // TODO(native-review)
    viewNamed: 'Reba {name}', // TODO(native-review)
    openUntil: 'Harafunguye · kugeza {time}', // TODO(native-review)
    opensAt: 'Harafunze · hazafungura {day} saa {time}', // TODO(native-review)
    closedToday: 'Harafunze uyu munsi', // TODO(native-review)
    privateSeller: 'Ugurisha ku giti cye', // TODO(native-review)
  },
  kpi: {
    vsPrevious: "ugereranyije n'iminsi 30 ishize", // TODO(native-review)
    noChange: 'Nta cyahindutse', // TODO(native-review)
    up: 'Byazamutse {value}', // TODO(native-review)
    down: 'Byamanutse {value}', // TODO(native-review)
    trend: 'Uko byagenze buri munsi', // TODO(native-review)
    noPrevious: 'Nta makuru ya mbere', // TODO(native-review)
  },
}
