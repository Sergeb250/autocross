import type { Dict } from '@/lib/i18n/types'

/** English copy for this namespace. Keys are referenced as t('discovery.<path>'). */
export const discoveryEn = {
  meta: {
    home: 'Home',
    cars: 'Cars for sale',
    carDetail: 'Car details',
    showroom: 'Showroom',
  },
  home: {
    headline: 'Find your next car or the exact part.',
    subline: 'Verified dealers and parts shops across Rwanda.',
    searchLabel: 'Search',
    searchCars: 'Try RAV4 2019 or Hilux',
    searchParts: 'Try brake pads or 04465',
    searchButton: 'Search',
    openFilters: 'Open filters',
    scopeLabel: 'What are you looking for',
    bodyTypes: 'Body type',
    allCars: 'All cars',
    browseByMake: 'Browse by make',
    moreMakes: 'More',
    seeAllCars: 'See all cars',
    shopByVehicle: {
      title: 'Shop parts by vehicle',
      body: 'Choose the make, model and year of your car. Parts with a fitment record for it are marked, with the source of that record.',
      cta: 'Find parts',
    },
    sell: {
      title: 'Selling a car or parts?',
      body: 'Create a listing in a few minutes. Buyers call or message you on WhatsApp directly.',
      cta: 'Start selling',
    },
    safety: {
      title: 'Buy safely',
      tip1: 'Meet in a public place in daylight and bring someone with you.',
      tip2: 'Check the VIN against the registration card before you pay anything.',
      tip3: 'Never pay a deposit for a car or part you have not seen.',
      cta: 'More safety tips',
    },
    signedInAs: 'Signed in',
  },
} satisfies Dict
