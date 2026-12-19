import type { Dict } from '@/lib/i18n/types'

/** English copy for this namespace. Keys are referenced as t('pages.<path>'). */
export const pagesEn = {
  meta: {
    about: 'About',
    contact: 'Contact',
    help: 'Help',
    safety: 'Buy safely',
    terms: 'Terms',
    privacy: 'Privacy',
    credits: 'Image credits',
    notFound: 'Page not found',
    trust: 'Trust and verification',
    listingPolicy: 'Listing rules',
    cookies: 'Cookies and storage',
  },
  common: {
    updated: 'Updated {date}',
    onThisPage: 'On this page',
    stillStuck: 'Still need help?',
    stillStuckBody:
      'Our support team answers on weekdays from 08:00 to 18:00 and on Saturdays until 13:00.',
    contactSupport: 'Contact support',
    readSafety: 'Read the safety guide',
  },
  about: {
    eyebrow: 'About',
    title: 'One marketplace for cars and the parts that keep them running.',
    intro:
      'AUTOCROSS lists cars for sale and spare parts from dealers, parts shops, wholesalers and private sellers across Rwanda. Buyers browse for free and contact sellers directly by phone or WhatsApp.',
    how: {
      title: 'How it works',
      browse:
        'Search cars by make, model, year and district, or find parts that have a fitment record for your vehicle.',
      contact:
        'Call or message the seller directly. We do not take payments, deposits or bookings.',
      meet: 'Meet the seller, check the car or part in person, and agree the deal between you.',
    },
    verification: {
      title: 'What “verified” means',
      body: 'A verified seller has had their business registration (or, for private sellers, their national ID) checked by our team. The badge always says exactly what was checked and when. Verification never means that a vehicle or part was inspected by AUTOCROSS.',
    },
    moderation: {
      title: 'Moderation and reports',
      body: 'Every new listing is reviewed before it goes live. Moderators check that photos match the listing, that the price is plausible and that the contact details work. Anyone signed in can report a listing; reports go to the moderation queue.',
    },
    privacy: {
      title: 'Private details stay private',
      body: 'Sellers give us the VIN and plate number so moderators can check a listing. Buyers never see them on the site; ask the seller to show you the documents when you meet.',
    },
    ctaCars: 'Browse cars',
    ctaParts: 'Browse spare parts',
    demo: {
      title: 'About this demo',
      body: 'This is a working demonstration of AUTOCROSS. Nothing on it is a real offer.',
      points: {
        catalogue:
          'The 500 cars and 500 spare parts are generated sample listings built on real models and freely licensed photos. Part photos show the type of part, not the item for sale.',
        people:
          'Sellers, businesses, prices, phone numbers, reviews, stock, fitment declarations and activity are illustrative. They do not represent real people or companies.',
        contact: 'Call and WhatsApp buttons show the number in a notice instead of dialling.',
        storage:
          'What you do here (favorites, drafts, decisions) stays in this browser. A live service needs a real backend for sign-in, storage, verification and messaging.',
      },
    },
  },
  contact: {
    eyebrow: 'Contact',
    title: 'Talk to the AUTOCROSS team',
    intro:
      'For questions about a listing, contact the seller from the listing page. For your account, a report or a seller verification, reach us here.',
    channels: {
      title: 'Support channels',
      phone: 'Phone',
      whatsapp: 'WhatsApp',
      email: 'Email',
      office: 'Office',
      officeValue: 'KG 7 Ave, Kacyiru, Kigali',
      hours: 'Hours',
      hoursValue: 'Mon–Fri 08:00–18:00 · Sat 08:00–13:00',
    },
    form: {
      title: 'Send us a message',
      name: 'Your name',
      phone: 'Phone number',
      phoneHint: 'We reply by phone or WhatsApp.',
      topic: 'Topic',
      topics: {
        account: 'My account',
        listing: 'A listing I posted',
        report: 'A report or safety concern',
        verification: 'Seller verification',
        other: 'Something else',
      },
      message: 'Message',
      messagePlaceholder:
        'Tell us what happened and include the listing reference (AX-… or PX-…) if there is one.',
      submit: 'Send message',
      sending: 'Sending…',
      sent: 'Message sent. Your reference is {reference}.',
      errors: {
        name: 'Enter your name.',
        phone: 'Enter a Rwandan mobile number, for example 078 812 3456.',
        message: 'Write at least 20 characters.',
      },
    },
  },
  help: {
    eyebrow: 'Help',
    title: 'Answers to common questions',
    intro:
      'Short answers for buyers, sellers and parts shops. If yours is not here, contact support.',
    groups: {
      buying: 'Buying',
      selling: 'Selling',
      parts: 'Spare parts',
      account: 'Your account',
    },
    q: {
      contactSeller: {
        q: 'How do I contact a seller?',
        a: 'Open the listing and tap Call, WhatsApp or Show contacts. You do not need an account to contact a seller.',
      },
      payments: {
        q: 'Can I pay through AUTOCROSS?',
        a: 'No. AUTOCROSS does not take payments, deposits or bookings. Agree the price and payment directly with the seller, and never pay before you have seen the car or part.',
      },
      negotiable: {
        q: 'What does “Negotiable” mean?',
        a: 'The seller is open to offers. Prices are shown in the currency the seller chose, RWF or USD.',
      },
      history: {
        q: 'Who writes the history of a car?',
        a: 'The seller. Accident, service and import details are marked “Seller-provided” because AUTOCROSS does not inspect vehicles.',
      },
      startSelling: {
        q: 'How do I sell a car or a part?',
        a: 'Tap Sell, log in with your phone number and follow the steps. Your draft is saved as you go, and you can finish it later from your dashboard.',
      },
      review: {
        q: 'Why is my listing not live yet?',
        a: 'Every new listing is checked by a moderator first. If something needs fixing, you will see the moderator’s reason in your dashboard.',
      },
      photos: {
        q: 'What photos can I upload?',
        a: 'JPG, PNG, WebP or AVIF files up to 8 MB each, between 4 and 20 photos per car. Photos are resized on your phone before upload.',
      },
      fitment: {
        q: 'How do I know a part fits my car?',
        a: 'Choose your vehicle on the Spare parts page. A part shows “Fits” only when it has a fitment record for that model and year, and the badge always names where the record comes from.',
      },
      stale: {
        q: 'Why does a part say “Confirm availability with seller”?',
        a: 'The seller has not updated the stock figure for more than 7 days. Ask them before you travel to collect it.',
      },
      language: {
        q: 'Can I use AUTOCROSS in Kinyarwanda?',
        a: 'Yes. Switch between English and Kinyarwanda from the language button at any time.',
      },
      delete: {
        q: 'How do I delete my account?',
        a: 'Go to Account, then Privacy, and request deletion. We confirm with a reference number.',
      },
    },
  },
  safety: {
    eyebrow: 'Buy safely',
    title: 'Check the car, the papers and the seller before you pay.',
    intro: 'Most deals go well. These checks help you avoid the ones that do not.',
    tips: {
      meet: {
        title: 'Meet in a public place',
        body: 'Meet in daylight at the seller’s showroom or a busy public place, and bring someone with you.',
      },
      vin: {
        title: 'Match the VIN to the papers',
        body: 'Ask to see the registration certificate and check that the VIN and plate on it match the car in front of you.',
      },
      deposit: {
        title: 'Never pay a deposit unseen',
        body: 'Do not send money by mobile money or bank transfer for a car or part you have not seen. AUTOCROSS never asks for payments.',
      },
      inspect: {
        title: 'Get an independent inspection',
        body: 'Ask a mechanic you trust to check the engine, the chassis and the service history before you agree a price.',
      },
      parts: {
        title: 'Check part numbers',
        body: 'Compare the OEM number on the part, or on its packaging, with the number for your vehicle. Genuine parts carry the manufacturer’s marking.',
      },
      verified: {
        title: 'Read the verification badge',
        body: 'A verified badge tells you what was checked about the seller and when. It does not mean the vehicle or part was inspected.',
      },
    },
    report: {
      title: 'Something looks wrong?',
      body: 'Use Report on the listing. Moderators review every report and can take a listing down.',
    },
    emergency: 'If you are in danger or have been robbed, call the Rwanda National Police on 112.',
  },
  terms: {
    eyebrow: 'Terms',
    title: 'Terms of use',
    intro: 'A plain-language summary of the rules for using AUTOCROSS. Version {version}.',
    sections: {
      service: {
        title: 'What AUTOCROSS is',
        body: 'AUTOCROSS is a listings marketplace. We do not own, inspect, buy or sell the cars and parts listed, and we are not part of any deal between a buyer and a seller.',
      },
      accounts: {
        title: 'Your account',
        body: 'You need a phone number to save favorites, report listings or sell. Keep your login to yourself; you are responsible for what is posted from your account.',
      },
      listings: {
        title: 'Listings',
        body: 'Sellers must describe cars and parts truthfully, use their own photos, and give a VIN and plate number for every car. Moderators may ask for changes, reject a listing or take it down.',
      },
      prohibited: {
        title: 'Not allowed',
        body: 'Stolen vehicles, counterfeit parts sold as genuine, misleading prices, duplicate listings and offensive content are not allowed and lead to suspension.',
      },
      contact: {
        title: 'Contacting sellers',
        body: 'When you tap Call, WhatsApp or Show contacts, we record that you showed interest so the seller can follow up. Do not use contact details for spam.',
      },
      liability: {
        title: 'Responsibility',
        body: 'Buyers and sellers deal with each other directly and at their own risk. Follow the safety guide and check every car and part in person.',
      },
      changes: {
        title: 'Changes',
        body: 'We may update these terms. When we do, we change the version number and ask you to agree again.',
      },
    },
  },
  privacy: {
    eyebrow: 'Privacy',
    title: 'Privacy notice',
    intro: 'What we collect, why, and what you can ask us to do with it. Version {version}.',
    sections: {
      collect: {
        title: 'What we collect',
        body: 'Your phone number and name, your language, the listings you save and view, your saved searches, your contact taps and any reports you send. Sellers also give us listing details, photos, the VIN and the plate number.',
      },
      use: {
        title: 'Why we use it',
        body: 'To run your account, show sellers who is interested, alert you about new matches, moderate listings and keep the marketplace safe.',
      },
      private: {
        title: 'What stays private',
        body: 'The VIN and plate number are shown only to the seller and to moderators. Sellers choose which of their contact channels are public.',
      },
      share: {
        title: 'Who we share it with',
        body: 'We do not sell your data. Sellers see your name only when you contact them while signed in; otherwise you appear as a visitor.',
      },
      rights: {
        title: 'Your choices',
        body: 'You can change your notification settings, block sellers and request deletion of your account at any time from Account.',
      },
    },
  },
  credits: {
    eyebrow: 'Image credits',
    title: 'Photo credits',
    intro:
      'The car and part photos on AUTOCROSS are freely licensed images from Wikimedia Commons, used under the licences below. Seller-uploaded photos belong to their sellers.',
    count: { one: '{count} photo', other: '{count} photos' },
    author: 'Author',
    license: 'Licence',
    source: 'Source',
    derived: 'Derived from the original under the same licence',
    empty: 'No credited images yet.',
  },
  trust: {
    eyebrow: 'Trust',
    title: 'How trust works on AUTOCROSS',
    intro:
      'What a verified badge means, what reviewers check before a listing goes live, and how private details stay private.',
    sections: {
      verified: {
        title: 'What "verified" means',
        body: 'A verified badge means our team checked the seller: an ID and a phone number for individual sellers, and the business registration, TIN and phone number for dealers and parts shops. The badge always says exactly what was checked.',
      },
      notInspected: {
        title: 'What it does not mean',
        body: 'AUTOCROSS does not inspect, test or own the cars and parts listed. A verified seller can still list a car with problems, so check every car and part in person before you pay.',
      },
      review: {
        title: 'Listing review',
        body: 'Listings are reviewed before they go live. Reviewers check that the photos match the listing, the price is plausible, the plate number is present and matches the photos, and the contact details work. Nobody can approve their own listing.',
      },
      plate: {
        title: 'Plate and VIN checks',
        body: 'Sellers give the VIN and plate number of every car. Reviewers compare the plate with the photos and return the listing with a reason when they differ. The VIN and plate are never shown to the public.',
      },
      documents: {
        title: 'Private documents',
        body: 'Verification documents are stored privately. Only authorised staff can open them, through a link that expires after a few minutes, and every opening is recorded.',
      },
      fitment: {
        title: 'Part compatibility and stock',
        body: 'A part is shown as fitting your vehicle only when there is a fitment record for it, and the source is named: manufacturer catalogue, verified supplier or seller-provided. Stock that has not been updated for a while shows "Confirm availability with seller".',
      },
      reports: {
        title: 'Reports and moderation',
        body: 'Anyone signed in can report a listing once. Moderators dismiss the report, ask the seller to fix the listing, warn the seller or take the listing down.',
      },
      audit: {
        title: 'Every decision is recorded',
        body: 'Approvals, returns, take-downs, suspensions, role changes and setting changes are written to an audit log with who did it, when and why.',
      },
    },
  },
  listingPolicy: {
    eyebrow: 'Sellers',
    title: 'Listing rules',
    intro: 'The rules every car and spare-part listing follows. Listings that break them are returned, rejected or taken down.',
    sections: {
      what: {
        title: 'What you can list',
        body: 'Cars and spare parts that you own or are authorised to sell, located in Rwanda. Dealers, parts shops and wholesalers list under their verified business; individuals list under their own name.',
      },
      accurate: {
        title: 'Accurate details',
        body: 'Give the real make, model, year, mileage and condition, OEM and part numbers exactly as printed, the compatible vehicles you know, and any known defects. Prices are in RWF or USD and must be the real asking price.',
      },
      photos: {
        title: 'Photos',
        body: 'Use your own photos of the item: 4 to 20 for a car, at least one for a part (add the part-number label when you can). JPG, PNG, WebP or AVIF up to 8 MB each. No other website’s watermark, no phone numbers in photos, and no faces.',
      },
      private: {
        title: 'Private details',
        body: 'Every car needs its VIN and plate number. They are used for review only and are never shown publicly. Choose which contact channels buyers can see.',
      },
      prohibited: {
        title: 'Not allowed',
        body: 'Stolen vehicles or parts, cars presented as customs-cleared when they are not, counterfeit parts sold as genuine, duplicate listings, deposit requests before viewing, and misleading prices.',
      },
      review: {
        title: 'Review, expiry and renewal',
        body: 'New and edited listings go to review. A returned listing comes back with the reason; fix it and submit again. Published listings expire after the listing period and can be renewed from your dashboard.',
      },
      stock: {
        title: 'Spare-part stock',
        body: 'Keep quantities up to date. When stock has not been confirmed for longer than the stale-stock period, buyers are asked to confirm availability with you.',
      },
      featured: {
        title: 'Featured placement',
        body: 'Sellers can request featured placement for a published listing. Featured listings are always labelled, and an admin approves each request.',
      },
      enforcement: {
        title: 'Enforcement',
        body: 'Breaking these rules can lead to a returned or removed listing, a warning, or a suspended account. To disagree with a decision, contact support with the listing reference.',
      },
    },
  },
  cookies: {
    eyebrow: 'Privacy',
    title: 'Cookies and local storage',
    intro: 'What this demo stores in your browser, why, and how to clear it.',
    sections: {
      what: {
        title: 'What we store',
        body: 'This demo keeps your language, your agreement to the terms, favorites, saved searches, recently viewed listings, drafts and uploaded photos in your browser (local storage and IndexedDB). It does not set advertising or tracking cookies.',
      },
      why: {
        title: 'Why',
        body: 'So you can browse without an account and your choices are still there when you come back.',
      },
      thirdParty: {
        title: 'No third-party trackers',
        body: 'There are no analytics, advertising or social media trackers in this demo.',
      },
      clear: {
        title: 'How to clear it',
        body: 'Use Reset demo in Account › Demo tools, or clear this site’s data in your browser settings.',
      },
      production: {
        title: 'In a live service',
        body: 'A live AUTOCROSS service would add essential cookies for signing in. Any optional analytics would be listed here and switched off until you agree.',
      },
    },
  },
  notFound: {
    code: '404',
    title: 'This page does not exist',
    body: 'The link may be broken, or the listing may have been sold or removed.',
    home: 'Go to the home page',
    cars: 'Browse cars',
    parts: 'Browse spare parts',
  },
} satisfies Dict
