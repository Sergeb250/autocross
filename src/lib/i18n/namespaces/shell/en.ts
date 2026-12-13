import type { Dict } from '@/lib/i18n/types'

/**
 * English copy for the app shell (top nav, bottom nav, footer, dashboard and admin chrome).
 * Keys are referenced as t('shell.<path>'). Shared words (Cars, Sell, Log in…) live in core.
 */
export const shellEn = {
  brand: {
    home: '{brand} home',
  },
  search: {
    placeholder: 'Search cars, models or part numbers',
    placeholderCars: 'Make, model or year, e.g. RAV4 2019',
    placeholderParts: 'Part name or number, e.g. 04465-42180',
    /** short placeholders for the top-nav pill, where the scope select already says Cars or Spare parts */
    hintCars: 'Try “RAV4 2019”',
    hintParts: 'Try “04465-42180”',
    scope: 'Search in',
    open: 'Open search',
    title: 'Search {brand}',
    description: 'Find cars by make, model or year, and parts by name or part number.',
  },
  district: {
    current: 'District: {district}',
    title: 'Choose your district',
    hint: 'Saved in this browser.',
    filter: 'Find a district',
    empty: 'No district matches',
  },
  favorites: {
    count: { one: '{count} saved', other: '{count} saved' },
  },
  notifications: {
    emptyBody: 'Replies, saved search matches and updates on your listings appear here.',
    visitorBody: 'Log in to get alerts for saved searches and your listings.',
  },
  account: {
    menu: 'Account menu',
  },
  language: {
    switchToEnglish: 'Switch to English',
    switchToKinyarwanda: 'Switch to Kinyarwanda',
  },
  footer: {
    marketplace: 'Marketplace',
    support: 'Support',
    company: 'Company',
    supportLine: 'Questions about a listing or your account?',
    callOrWhatsapp: 'Call or WhatsApp {phone}',
  },
  portal: {
    viewSite: 'View marketplace',
    newListing: 'New listing',
    newCar: 'Car',
    newPart: 'Spare part',
  },
  dashboardNav: {
    overview: 'Overview',
    inventory: 'Inventory',
    enquiries: 'Enquiries',
    performance: 'Performance',
    business: 'Business profile',
    team: 'Team',
    verification: 'Verification',
  },
  adminNav: {
    dashboard: 'Dashboard',
    review: 'Review queue',
    reports: 'Reports',
    verification: 'Verification',
    users: 'Users',
    businesses: 'Businesses',
    catalogue: 'Catalogue',
    promotions: 'Promotions',
    localization: 'Localization',
    audit: 'Audit log',
    settings: 'Settings',
  },
  routeError: {
    body: 'This page did not load. Check your connection, then try again.',
    notFoundBody: 'The link may be old, or the page has moved.',
    code: 'Error {code}',
  },
} satisfies Dict
