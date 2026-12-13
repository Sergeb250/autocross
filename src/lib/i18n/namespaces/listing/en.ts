import type { Dict } from '@/lib/i18n/types'

/** English copy for this namespace. Keys are referenced as t('listing.<path>'). */
export const listingEn = {
  card: {
    openListing: 'Open {title}',
    yearTrim: '{year} · {trim}',
    featuredYear: 'Featured · {year}',
    noPhoto: 'No photo yet',
    photoOf: 'Photo of {title}',
    viewsCount: { one: '{count} view', other: '{count} views' },
  },
  price: {
    was: 'Was {price}',
    discount: '−{pct}%',
    discountLabel: '{pct}% off, was {price}',
  },
  verified: {
    whatWeChecked: 'What AUTOCROSS checked',
    showScope: 'Verified seller: show what was checked',
    checkedOn: 'Checked {date}',
  },
  rating: {
    label: {
      one: 'Rated {avg} out of 5 from {count} review',
      other: 'Rated {avg} out of 5 from {count} reviews',
    },
  },
  favorite: {
    added: 'Saved to favorites',
    removed: 'Removed from favorites',
    failed: "We couldn't update your favorites. Try again.",
  },
  share: {
    text: '{title} on AUTOCROSS',
    failed: "We couldn't copy the link. Copy it from the address bar.",
  },
  contact: {
    callSeller: 'Call seller',
    whatsappSeller: 'WhatsApp seller',
    callNumber: 'Call {number}',
    whatsappNumber: 'WhatsApp {number}',
    sellerContacts: 'Contacts of {name}',
    failed: "We couldn't load the seller's contacts. Try again.",
  },
  report: {
    title: 'Report this listing',
    description: 'Tell us what is wrong. Only AUTOCROSS moderators see your report.',
    reason: 'Reason',
    note: 'Details',
    notePlaceholder: 'What did you notice? Dates, messages or prices help.',
    noteHint: 'Optional, up to 1,000 characters.',
    submit: 'Send report',
    sent: 'Report sent. A moderator will review it.',
    alreadyReported: 'You have already reported this listing. A moderator will review it.',
    ownListing: 'You cannot report your own listing.',
    reasonRequired: 'Choose a reason',
  },
  menu: {
    label: 'More actions for {title}',
  },
  gallery: {
    label: 'Photos of {title}',
    sections: 'Photo sections',
    thumbnails: 'All photos',
    thumb: 'Show photo {index} of {total}',
    counter: 'Photo {index} of {total}',
  },
  part: {
    oem: 'OEM',
    copyNumber: 'Copy part number {number}',
    numberCopied: 'Part number {number} copied',
    copyFailed: "We couldn't copy the part number.",
  },
  seller: {
    view: 'View seller',
    viewNamed: 'View {name}',
    openUntil: 'Open now · until {time}',
    opensAt: 'Closed now · opens {day} at {time}',
    closedToday: 'Closed today',
    privateSeller: 'Private seller',
  },
  kpi: {
    vsPrevious: 'vs previous 30 days',
    noChange: 'No change',
    up: 'Up {value}',
    down: 'Down {value}',
    trend: 'Daily trend',
    noPrevious: 'No earlier data',
  },
} satisfies Dict
