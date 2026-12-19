import type { Dict } from '@/lib/i18n/types'

/**
 * Shared data components (tables, filters, pagination, confirmations, metric cards).
 * Lead-owned; keys are referenced as t('ui.<path>').
 */
export const uiEn = {
  table: {
    selectAll: 'Select all rows on this page',
    selectRow: 'Select {name}',
    selected: { one: '{count} selected', other: '{count} selected' },
    clearSelection: 'Clear selection',
    sortAscending: 'Sorted ascending',
    sortDescending: 'Sorted descending',
    sortBy: 'Sort by {column}',
    rowActions: 'Actions for {name}',
    empty: 'Nothing here yet.',
    emptyFiltered: 'No records match these filters.',
    clearFilters: 'Clear filters',
    showing: 'Showing {from}–{to} of {total}',
    loading: 'Loading records',
  },
  pagination: {
    label: 'Pagination',
    previous: 'Previous',
    next: 'Next',
    page: 'Page {page}',
    pageOf: 'Page {page} of {pages}',
    perPage: 'Rows per page',
  },
  filters: {
    search: 'Search',
    searchPlaceholder: 'Search',
    all: 'All',
    status: 'Status',
    type: 'Type',
    period: 'Period',
    last7: 'Last 7 days',
    last30: 'Last 30 days',
    last90: 'Last 90 days',
    allTime: 'All time',
    apply: 'Apply',
    reset: 'Reset',
  },
  confirm: {
    reason: 'Reason',
    reasonHint: 'Recorded in the audit log with your name and the time.',
    reasonRequired: 'Give a reason of at least {min} characters.',
    cancel: 'Cancel',
    confirm: 'Confirm',
    failed: 'That did not work. Check the details and try again.',
  },
  metric: {
    vsPrevious: 'vs previous {days} days',
    noPrevious: 'No earlier data',
    up: 'Up {value}',
    down: 'Down {value}',
    noChange: 'No change',
  },
  demo: {
    banner: 'Demo marketplace: listings, sellers, prices and contacts are sample data.',
    learnMore: 'About this demo',
    sample: 'Sample listing',
    sampleSeller: 'Sample seller',
  },
  misc: {
    lastUpdated: 'Updated {time}',
    viewAll: 'View all',
    openMenu: 'Open menu',
    copyId: 'Copy ID',
    yes: 'Yes',
    no: 'No',
    on: 'On',
    off: 'Off',
    none: 'None',
  },
} satisfies Dict
