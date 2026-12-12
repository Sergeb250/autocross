/**
 * URL state for /cars and /parts (BRIEF §5 "URL state"): filters, sort, view and page live in the
 * search params so results are shareable and the back button works.
 *
 * Rules: lists are comma-separated; defaults are omitted (sort=newest|relevance, view=grid,
 * page=1, cur=RWF, flags off); invalid values are dropped; keys and list values come out in a
 * stable order; parse(serialize(state)) returns the same state (round-trip safe).
 *
 * Car params:  q make model gen variant cond pmin pmax cur ymin ymax kmin kmax fuel tx emin emax
 *              body drive col dist seller verified=1 neg=1 featured=1 sort view page
 * Part params: q cat sub brand pcond origin pmin pmax cur avail seller verified=1 dist
 *              vmake vmodel vyear vvariant univ=1 sort view page
 * Prices are in MAJOR units of `cur` (RWF by default).
 *
 * The code lives in ./search-params/{clean,cars,parts,chips,labels}.ts; import from this module.
 */
export {
  AVAILABILITIES,
  CAR_SELLER_KINDS,
  CAR_SORTS,
  CONDITIONS,
  DEFAULT_CAR_SORT,
  DEFAULT_PART_SORT,
  MAX_PAGE,
  MAX_PAGE_SIZE,
  MAX_YEAR,
  MIN_YEAR,
  PART_CONDITIONS,
  PART_ORIGINS,
  PART_SELLER_KINDS,
  PART_SORTS,
  RESULT_VIEWS,
  type CarUrlState,
  type PartUrlState,
  type ResultsView,
  type SearchInput,
} from './search-params/clean'
export {
  carQueryOf,
  carSearchString,
  normalizeCarSearch,
  parseCarSearch,
  patchCarSearch,
  resetCarFilters,
  serializeCarSearch,
} from './search-params/cars'
export {
  normalizePartSearch,
  parsePartSearch,
  partQueryOf,
  partSearchString,
  patchPartSearch,
  resetPartFilters,
  serializePartSearch,
} from './search-params/parts'
export {
  carFilterChips,
  countCarFilters,
  countPartFilters,
  createSearchNames,
  partFilterChips,
  removeCarFilter,
  removePartFilter,
  type CarChipKey,
  type CarFilterChip,
  type FilterChip,
  type PartChipKey,
  type PartFilterChip,
  type RangeField,
  type SearchNames,
} from './search-params/chips'
export { describeCarSearch, describePartSearch } from './search-params/labels'
