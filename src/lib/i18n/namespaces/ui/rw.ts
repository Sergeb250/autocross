import type { Translation } from '@/lib/i18n/types'
import type { uiEn } from './en'

export const uiRw: Translation<typeof uiEn> = {
  table: {
    selectAll: 'Hitamo imirongo yose kuri iyi paji', // TODO(native-review)
    selectRow: 'Hitamo {name}', // TODO(native-review)
    selected: { one: '{count} cyatoranyijwe', other: '{count} byatoranyijwe' }, // TODO(native-review)
    clearSelection: 'Kuraho ibyatoranyijwe', // TODO(native-review)
    sortAscending: 'Bitondetse uhereye ku gito', // TODO(native-review)
    sortDescending: 'Bitondetse uhereye ku kinini', // TODO(native-review)
    sortBy: 'Tondeka ukurikije {column}', // TODO(native-review)
    rowActions: 'Ibikorwa kuri {name}', // TODO(native-review)
    empty: 'Nta kintu kirimo.', // TODO(native-review)
    emptyFiltered: 'Nta byanditswe bihuye n’ibi bishungura.', // TODO(native-review)
    clearFilters: 'Kuraho ibishungura', // TODO(native-review)
    showing: 'Biragaragaza {from}–{to} kuri {total}', // TODO(native-review)
    loading: 'Turimo gufungura', // TODO(native-review)
  },
  pagination: {
    label: 'Impapuro', // TODO(native-review)
    previous: 'Ibibanza', // TODO(native-review)
    next: 'Ibikurikira', // TODO(native-review)
    page: 'Paji {page}', // TODO(native-review)
    pageOf: 'Paji {page} kuri {pages}', // TODO(native-review)
    perPage: 'Imirongo kuri paji', // TODO(native-review)
  },
  filters: {
    search: 'Shakisha',
    searchPlaceholder: 'Shakisha',
    all: 'Byose', // TODO(native-review)
    status: 'Imimerere', // TODO(native-review)
    type: 'Ubwoko', // TODO(native-review)
    period: 'Igihe', // TODO(native-review)
    last7: 'Iminsi 7 ishize', // TODO(native-review)
    last30: 'Iminsi 30 ishize', // TODO(native-review)
    last90: 'Iminsi 90 ishize', // TODO(native-review)
    allTime: 'Igihe cyose', // TODO(native-review)
    apply: 'Emeza', // TODO(native-review)
    reset: 'Subiramo', // TODO(native-review)
  },
  confirm: {
    reason: 'Impamvu', // TODO(native-review)
    reasonHint: 'Byandikwa mu gitabo cy’ibikorwa hamwe n’izina ryawe n’igihe.', // TODO(native-review)
    reasonRequired: 'Andika impamvu nibura y’inyuguti {min}.', // TODO(native-review)
    cancel: 'Reka', // TODO(native-review)
    confirm: 'Emeza', // TODO(native-review)
    failed: 'Ntibyakunze. Reba ibyo wanditse wongere ugerageze.', // TODO(native-review)
  },
  metric: {
    vsPrevious: 'ugereranyije n’iminsi {days} ibanza', // TODO(native-review)
    noPrevious: 'Nta makuru ya mbere', // TODO(native-review)
    up: 'Byazamutse {value}', // TODO(native-review)
    down: 'Byamanutse {value}', // TODO(native-review)
    noChange: 'Nta gihindutse', // TODO(native-review)
  },
  demo: {
    banner: 'Isoko ry’igerageza: amatangazo, abacuruzi, ibiciro na nimero ni iby’icyitegererezo.', // TODO(native-review)
    learnMore: 'Ibyerekeye iri gerageza', // TODO(native-review)
    sample: 'Itangazo ry’icyitegererezo', // TODO(native-review)
    sampleSeller: 'Ugurisha w’icyitegererezo', // TODO(native-review)
  },
  misc: {
    lastUpdated: 'Byavuguruwe {time}', // TODO(native-review)
    viewAll: 'Reba byose', // TODO(native-review)
    openMenu: 'Fungura menu', // TODO(native-review)
    copyId: 'Koporora nimero', // TODO(native-review)
    yes: 'Yego',
    no: 'Oya',
    on: 'Birakora', // TODO(native-review)
    off: 'Ntibikora', // TODO(native-review)
    none: 'Nta na kimwe', // TODO(native-review)
  },
}
