import type {
  BodyType,
  BusinessType,
  CarSearchParams,
  Condition,
  Drive,
  Fuel,
  ID,
  Transmission,
} from '@/types'
import {
  generationCoversYear,
  indexCatalogue,
  litresToCcRange,
  type CatalogueIndex,
  type VehicleCatalogue,
} from './catalogue'
import { MAX_YEAR, MIN_YEAR, carSearchString } from './search-params'

/**
 * Search box parser (BRIEF §9 Home): recognises model names, years, engine sizes, a few keywords
 * and part numbers, and keeps the rest as free text.
 *
 *   "rav 4 2019", "rav4", "RAV-4"     → Toyota RAV4, 2019
 *   "land cruiser prado", "prado 2019 diesel" → Toyota Land Cruiser Prado (2019, diesel)
 *   "hilux 2.8"                         → Toyota Hilux, engine 2750–2849 cc
 *   "c class"                           → Mercedes-Benz C-Class
 *   "04465-42180", "04465", "90915YZZE1", "0 986 494 …" → part numbers (dashes, dots and spaces removed)
 *
 * Model names come from the catalogue only. Matching is done on "compact" text (lowercase letters
 * and digits), so spacing and dashes never matter.
 */

export interface MakeMatch {
  id: ID
  slug: string
  name: string
}

export interface ModelMatch {
  makeId: ID
  makeSlug: string
  makeName: string
  /** nameplate slug shared by every generation, e.g. "rav4" */
  slug: string
  name: string
  /** generations (VehicleModel ids), narrowed by the year when one was given */
  modelIds: ID[]
  /** variants of those generations with the given engine size, when one was given */
  variantIds?: ID[]
  /** set when the text named a generation code, e.g. "xa50" */
  generationId?: ID
}

export interface EngineMatch {
  /** litres as typed, e.g. 2.8 (absent when typed in cc) */
  litres?: number
  ccMin: number
  ccMax: number
}

export interface ParsedQuery {
  text: string
  makes: MakeMatch[]
  models: ModelMatch[]
  yearMin?: number
  yearMax?: number
  engine?: EngineMatch
  fuel?: Fuel
  transmission?: Transmission
  drive?: Drive
  body?: BodyType
  condition?: Condition
  /** normalised part numbers: uppercase letters and digits only, e.g. "0446542180" */
  partNumbers: string[]
  /** words that were not recognised, lowercase, in order */
  restTokens: string[]
  /** restTokens joined with spaces ("" when everything was recognised) */
  rest: string
}

/** Lowercase letters and digits only: "RAV-4" → "rav4", "C-Class" → "cclass". */
export function compactText(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

/** Part number normalisation: "04465-42180" → "0446542180", "0 986 494 104" → "0986494104". */
export function normalizePartNumber(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

/** Matches a typed (possibly partial) part number against a listing's numbers. */
export function partNumberMatch(
  candidate: string,
  numbers: readonly string[],
): 'exact' | 'prefix' | null {
  const wanted = normalizePartNumber(candidate)
  if (wanted.length === 0) return null
  let prefix = false
  for (const number of numbers) {
    const n = normalizePartNumber(number)
    if (n === wanted) return 'exact'
    if (n.startsWith(wanted)) prefix = true
  }
  return prefix ? 'prefix' : null
}

/** Well-known short names for makes in the catalogue (keyed by make slug). */
const MAKE_ALIASES: Record<string, readonly string[]> = {
  volkswagen: ['vw'],
  'mercedes-benz': ['mercedes', 'benz', 'merc'],
  'land-rover': ['landrover'],
}

/** Words that never identify a model on their own. */
const STOP_WORDS = new Set(['class', 'series', 'sport', 'cruiser', 'land', 'range', 'cab', 'double', 'single', 'plus', 'new'])

const KEYWORDS: {
  fuel: Record<string, Fuel>
  transmission: Record<string, Transmission>
  drive: Record<string, Drive>
  body: Record<string, BodyType>
  condition: Record<string, Condition>
} = {
  fuel: {
    diesel: 'diesel',
    petrol: 'petrol',
    gasoline: 'petrol',
    essence: 'petrol',
    hybrid: 'hybrid',
    phev: 'plug_in_hybrid',
    electric: 'electric',
    ev: 'electric',
  },
  transmission: { automatic: 'automatic', auto: 'automatic', manual: 'manual', cvt: 'cvt' },
  drive: { '4x4': '4x4', '4wd': '4x4', awd: 'awd', '4x2': '4x2', '2wd': '4x2' },
  body: {
    suv: 'suv',
    sedan: 'sedan',
    saloon: 'sedan',
    hatchback: 'hatchback',
    hatch: 'hatchback',
    pickup: 'pickup',
    wagon: 'wagon',
    van: 'van',
    coupe: 'coupe',
    minibus: 'minibus',
  },
  condition: { new: 'new', used: 'used' },
}

type Alias =
  | { kind: 'make'; makeId: ID }
  | { kind: 'model'; makeId: ID; slug: string }
  | { kind: 'generation'; makeId: ID; slug: string; modelId: ID }

interface Nameplate {
  makeId: ID
  slug: string
  name: string
  compact: string
  makeCompact: string
  words: string[]
}

interface ParserIndex {
  catalogue: CatalogueIndex
  exact: Map<string, Alias[]>
  nameplates: Nameplate[]
  nameplateByKey: Map<string, Nameplate>
}

const MAX_SPAN = 4
const parserCache = new WeakMap<VehicleCatalogue, ParserIndex>()

function nameplateKey(makeId: ID, slug: string): string {
  return `${makeId}|${slug}`
}

function aliasKey(alias: Alias): string {
  if (alias.kind === 'make') return 'make:' + alias.makeId
  if (alias.kind === 'model') return 'model:' + alias.makeId + '|' + alias.slug
  return 'generation:' + alias.modelId
}

function addAlias(map: Map<string, Alias[]>, compact: string, alias: Alias) {
  if (!compact) return
  const list = map.get(compact) ?? []
  if (!list.some((a) => aliasKey(a) === aliasKey(alias))) list.push(alias)
  map.set(compact, list)
}

function buildIndex(catalogueInput: VehicleCatalogue): ParserIndex {
  const cached = parserCache.get(catalogueInput)
  if (cached) return cached
  const catalogue = indexCatalogue(catalogueInput)
  const exact = new Map<string, Alias[]>()
  const makeCompacts = new Set<string>()

  for (const make of catalogue.makes) {
    const forms = [make.name, make.slug, ...(MAKE_ALIASES[make.slug] ?? [])].map(compactText)
    for (const form of forms) {
      addAlias(exact, form, { kind: 'make', makeId: make.id })
      makeCompacts.add(form)
    }
  }

  const nameplates: Nameplate[] = []
  const nameplateByKey = new Map<string, Nameplate>()
  for (const model of catalogue.models) {
    const key = nameplateKey(model.makeId, model.slug)
    if (nameplateByKey.has(key)) continue
    const make = catalogue.makeById.get(model.makeId)
    const plate: Nameplate = {
      makeId: model.makeId,
      slug: model.slug,
      name: model.name,
      compact: compactText(model.name),
      makeCompact: make ? compactText(make.name) : '',
      words: model.name
        .toLowerCase()
        .split(/[\s-]+/)
        .map(compactText)
        .filter(Boolean),
    }
    nameplates.push(plate)
    nameplateByKey.set(key, plate)
  }

  // words that appear in exactly one nameplate (e.g. "prado") identify it on their own
  const wordCount = new Map<string, number>()
  for (const plate of nameplates) {
    for (const word of new Set(plate.words)) wordCount.set(word, (wordCount.get(word) ?? 0) + 1)
  }

  for (const plate of nameplates) {
    const alias: Alias = { kind: 'model', makeId: plate.makeId, slug: plate.slug }
    addAlias(exact, plate.compact, alias)
    addAlias(exact, compactText(plate.slug), alias)
    for (const makeForm of [plate.makeCompact, ...(MAKE_ALIASES[catalogue.makeById.get(plate.makeId)?.slug ?? ''] ?? []).map(compactText)]) {
      if (makeForm) addAlias(exact, makeForm + plate.compact, alias)
    }
    if (plate.words.length > 1) {
      for (const word of plate.words) {
        if (word.length >= 4 && !STOP_WORDS.has(word) && wordCount.get(word) === 1 && !makeCompacts.has(word)) {
          addAlias(exact, word, alias)
        }
      }
    }
  }

  // generation codes with a digit, e.g. "xa50", "j150", "an120" (short codes like "TL" are skipped)
  for (const model of catalogue.models) {
    const code = compactText(model.generation)
    if (code.length >= 3 && /\d/.test(code)) {
      addAlias(exact, code, { kind: 'generation', makeId: model.makeId, slug: model.slug, modelId: model.id })
      addAlias(exact, compactText(model.name) + code, {
        kind: 'generation',
        makeId: model.makeId,
        slug: model.slug,
        modelId: model.id,
      })
    }
  }

  const index: ParserIndex = { catalogue, exact, nameplates, nameplateByKey }
  parserCache.set(catalogueInput, index)
  return index
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[–—]/g, '-')
    .split(/[\s,;/]+/)
    .map((t) => t.trim())
    .filter(Boolean)
}

function digitCount(value: string): number {
  return value.replace(/\D/g, '').length
}

const CURRENT_YEAR_CAP = MAX_YEAR

export function parseQuery(text: string, catalogueInput: VehicleCatalogue): ParsedQuery {
  const index = buildIndex(catalogueInput)
  const { catalogue } = index
  const tokens = tokenize(text)
  const used = tokens.map(() => false)
  const parsed: ParsedQuery = {
    text,
    makes: [],
    models: [],
    partNumbers: [],
    restTokens: [],
    rest: '',
  }

  const makeIds = new Set<ID>()
  const plateKeys = new Set<string>()
  const generationByPlate = new Map<string, ID>()

  // 1. makes, models and generation codes: longest span of tokens whose compact form is an alias
  for (let i = 0; i < tokens.length; i++) {
    if (used[i]) continue
    for (let span = Math.min(MAX_SPAN, tokens.length - i); span >= 1; span--) {
      if (used.slice(i, i + span).some(Boolean)) continue
      const compact = tokens.slice(i, i + span).map(compactText).join('')
      if (!compact) continue
      let aliases = index.exact.get(compact)
      if (!aliases && span >= 2 && compact.length >= 6) {
        // a multi-word prefix such as "land cruiser" matches every nameplate it starts
        const prefixed = index.nameplates.filter(
          (p) => p.compact.startsWith(compact) || (p.makeCompact + p.compact).startsWith(compact),
        )
        if (prefixed.length > 0) {
          aliases = prefixed.map((p) => ({ kind: 'model' as const, makeId: p.makeId, slug: p.slug }))
        }
      }
      if (!aliases) continue
      for (const alias of aliases) {
        if (alias.kind === 'make') makeIds.add(alias.makeId)
        else {
          const key = nameplateKey(alias.makeId, alias.slug)
          plateKeys.add(key)
          if (alias.kind === 'generation') generationByPlate.set(key, alias.modelId)
        }
      }
      for (let k = i; k < i + span; k++) used[k] = true
      i += span - 1
      break
    }
  }

  // 2. years: "2019", "2015-2019", "2018+"
  for (let i = 0; i < tokens.length; i++) {
    if (used[i]) continue
    const token = tokens[i]!
    let match = /^(\d{4})$/.exec(token)
    if (match) {
      const year = Number(match[1])
      if (year >= MIN_YEAR && year <= CURRENT_YEAR_CAP) {
        parsed.yearMin = parsed.yearMin === undefined ? year : Math.min(parsed.yearMin, year)
        parsed.yearMax = parsed.yearMax === undefined ? year : Math.max(parsed.yearMax, year)
        used[i] = true
      }
      continue
    }
    match = /^(\d{4})-(\d{4})$/.exec(token)
    if (match) {
      const a = Number(match[1])
      const b = Number(match[2])
      if (a >= MIN_YEAR && b >= MIN_YEAR && a <= CURRENT_YEAR_CAP && b <= CURRENT_YEAR_CAP) {
        parsed.yearMin = Math.min(a, b)
        parsed.yearMax = Math.max(a, b)
        used[i] = true
      }
      continue
    }
    match = /^(\d{4})\+$/.exec(token)
    if (match) {
      const year = Number(match[1])
      if (year >= MIN_YEAR && year <= CURRENT_YEAR_CAP) {
        parsed.yearMin = year
        used[i] = true
      }
    }
  }

  // 3. engine size: "2.8", "2.8l", "2,8", "2800cc"
  for (let i = 0; i < tokens.length; i++) {
    if (used[i] || parsed.engine) continue
    const token = tokens[i]!
    let match = /^(\d)[.,](\d)l?$/.exec(token)
    if (match) {
      const litres = Number(`${match[1]}.${match[2]}`)
      if (litres >= 0.6 && litres <= 8) {
        parsed.engine = { litres, ...litresToCcRange(litres) }
        used[i] = true
      }
      continue
    }
    match = /^(\d{3,4})cc$/.exec(token)
    if (match) {
      const cc = Number(match[1])
      if (cc >= 500 && cc <= 8000) {
        parsed.engine = { ccMin: cc, ccMax: cc }
        used[i] = true
      }
    }
  }

  // 4. keywords
  for (let i = 0; i < tokens.length; i++) {
    if (used[i]) continue
    const word = compactText(tokens[i]!) === '4x4' ? '4x4' : tokens[i]!.replace(/[^a-z0-9]/g, '')
    const pickup = word === 'pick' && tokens[i + 1] === 'up' && !used[i + 1]
    if (pickup) {
      parsed.body ??= 'pickup'
      used[i] = used[i + 1] = true
      continue
    }
    if (KEYWORDS.fuel[word] && !parsed.fuel) parsed.fuel = KEYWORDS.fuel[word]
    else if (KEYWORDS.transmission[word] && !parsed.transmission) parsed.transmission = KEYWORDS.transmission[word]
    else if (KEYWORDS.drive[word] && !parsed.drive) parsed.drive = KEYWORDS.drive[word]
    else if (KEYWORDS.body[word] && !parsed.body) parsed.body = KEYWORDS.body[word]
    else if (KEYWORDS.condition[word] && !parsed.condition) parsed.condition = KEYWORDS.condition[word]
    else continue
    used[i] = true
  }

  // 5. part numbers: single tokens with 5+ letters/digits of which 3+ digits, and runs of short
  //    digit groups ("0 986 494 104")
  for (let i = 0; i < tokens.length; i++) {
    if (used[i]) continue
    const token = tokens[i]!
    const normalised = normalizePartNumber(token)
    if (normalised.length >= 5 && digitCount(normalised) >= 3) {
      parsed.partNumbers.push(normalised)
      used[i] = true
      continue
    }
    if (/^\d+$/.test(token)) {
      let j = i
      while (j < tokens.length && !used[j] && /^\d+$/.test(tokens[j]!)) j++
      const run = tokens.slice(i, j)
      const joined = run.join('')
      if (run.length >= 2 && joined.length >= 5 && run.some((t) => t.length <= 3)) {
        parsed.partNumbers.push(joined)
        for (let k = i; k < j; k++) used[k] = true
        i = j - 1
      }
    }
  }

  // matches: models (narrowed by year and engine), then makes (explicit or implied by a model)
  for (const key of plateKeys) {
    const plate = index.nameplateByKey.get(key)
    const make = plate ? catalogue.makeById.get(plate.makeId) : undefined
    if (!plate || !make) continue
    const generations = (catalogue.generationsBySlug.get(plate.slug) ?? []).filter((m) => m.makeId === plate.makeId)
    const generationId = generationByPlate.get(key)
    let modelIds = generationId ? [generationId] : generations.map((m) => m.id)
    if (!generationId && (parsed.yearMin !== undefined || parsed.yearMax !== undefined)) {
      const min = parsed.yearMin ?? MIN_YEAR
      const max = parsed.yearMax ?? CURRENT_YEAR_CAP
      const inRange = generations.filter(
        (m) => m.startYear <= max && (m.endYear === null || m.endYear >= min) && (min !== max || generationCoversYear(m, min)),
      )
      if (inRange.length > 0) modelIds = inRange.map((m) => m.id)
    }
    const match: ModelMatch = {
      makeId: make.id,
      makeSlug: make.slug,
      makeName: make.name,
      slug: plate.slug,
      name: plate.name,
      modelIds,
      ...(generationId ? { generationId } : {}),
    }
    if (parsed.engine) {
      const { ccMin, ccMax } = parsed.engine
      const variantIds = modelIds.flatMap((id) =>
        (catalogue.variantsByModel.get(id) ?? [])
          .filter((v) => v.engineCc !== null && v.engineCc >= ccMin && v.engineCc <= ccMax)
          .map((v) => v.id),
      )
      if (variantIds.length > 0) match.variantIds = variantIds
    }
    parsed.models.push(match)
    makeIds.add(make.id)
  }
  for (const id of makeIds) {
    const make = catalogue.makeById.get(id)
    if (make) parsed.makes.push({ id: make.id, slug: make.slug, name: make.name })
  }

  parsed.restTokens = tokens.filter((_, i) => !used[i])
  parsed.rest = parsed.restTokens.join(' ')
  return parsed
}

/**
 * Structured /cars filters for a parsed query, e.g. "rav 4 2019" →
 * { make: 'toyota', model: 'rav4', yearMin: 2019, yearMax: 2019 }. Unrecognised words stay in `q`.
 */
export function toCarFilters(parsed: ParsedQuery): CarSearchParams {
  const out: CarSearchParams = {}
  const makes = new Set(parsed.makes.map((m) => m.slug))
  if (makes.size === 1) out.make = parsed.makes[0]!.slug
  if (parsed.models.length === 1) {
    const model = parsed.models[0]!
    out.make = model.makeSlug
    out.model = model.slug
    if (model.generationId) out.generation = model.generationId
  }
  if (parsed.yearMin !== undefined) out.yearMin = parsed.yearMin
  if (parsed.yearMax !== undefined) out.yearMax = parsed.yearMax
  if (parsed.engine) {
    out.engineMin = parsed.engine.ccMin
    out.engineMax = parsed.engine.ccMax
  }
  if (parsed.fuel) out.fuel = [parsed.fuel]
  if (parsed.transmission) out.transmission = [parsed.transmission]
  if (parsed.drive) out.drive = [parsed.drive]
  if (parsed.body) out.body = [parsed.body]
  if (parsed.condition) out.condition = parsed.condition
  const leftover = [
    ...parsed.restTokens,
    ...(parsed.models.length > 1 ? parsed.models.map((m) => m.name.toLowerCase()) : []),
  ].join(' ')
  if (leftover) out.q = leftover
  return out
}

// ---------------------------------------------------------------------------------------------
// grouped suggestions (models, parts, sellers)

export type SuggestScope = 'cars' | 'parts' | 'all'

export interface Suggestion {
  kind: 'make' | 'model' | 'part' | 'seller'
  id: string
  /** "Toyota RAV4", "Front brake pad set", "Kacyiru Auto Studio" */
  label: string
  /** part suggestions: "Toyota Genuine · 04465-42180" */
  sublabel?: string
  /** in-app link, e.g. "/cars?make=toyota&model=rav4" */
  href: string
  /** published cars (make, model), active listings (seller) */
  count?: number
  /** seller suggestions */
  businessType?: BusinessType
  verified?: boolean
}

export interface SuggestionGroups {
  models: Suggestion[]
  parts: Suggestion[]
  sellers: Suggestion[]
}

export interface SuggestPart {
  id: ID
  slug: string
  name: string
  brand: string
  oemNumber: string
  altNumbers: readonly string[]
}

export interface SuggestSeller {
  /** business id or individual seller user id */
  id: ID
  slug: string
  name: string
  businessType?: BusinessType
  verified: boolean
  activeCars: number
  activeParts: number
}

export interface SuggestionSources {
  catalogue: VehicleCatalogue
  /** published cars for a make slug, optional nameplate slug and year range */
  countCars: (filter: { make: string; model?: string; yearMin?: number; yearMax?: number }) => number
  /** published parts */
  parts: readonly SuggestPart[]
  /** sellers with at least one active listing */
  sellers: readonly SuggestSeller[]
}

function stem(word: string): string {
  if (word.length > 4 && word.endsWith('es')) return word.slice(0, -2)
  if (word.length > 3 && word.endsWith('s')) return word.slice(0, -1)
  return word
}

function foldText(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

function modelSuggestions(text: string, parsed: ParsedQuery, sources: SuggestionSources, limit: number): Suggestion[] {
  const index = buildIndex(sources.catalogue)
  const out: Suggestion[] = []
  const years = { yearMin: parsed.yearMin, yearMax: parsed.yearMax }
  const yearText =
    parsed.yearMin !== undefined
      ? parsed.yearMax !== undefined && parsed.yearMax !== parsed.yearMin
        ? ` ${parsed.yearMin}–${parsed.yearMax}`
        : parsed.yearMax === undefined
          ? ` ${parsed.yearMin}+`
          : ` ${parsed.yearMin}`
      : ''

  const plateSuggestion = (plate: { makeId: ID; slug: string; name: string }): Suggestion | null => {
    const make = index.catalogue.makeById.get(plate.makeId)
    if (!make) return null
    const filter = { make: make.slug, model: plate.slug, ...years }
    const count = sources.countCars(filter)
    if (count === 0) return null
    return {
      kind: 'model',
      id: `${make.slug}/${plate.slug}`,
      label: `${make.name} ${plate.name}${yearText}`,
      href: `/cars${carSearchString({ make: make.slug, model: plate.slug, ...years })}`,
      count,
    }
  }

  if (parsed.models.length > 0) {
    for (const model of parsed.models) {
      const suggestion = plateSuggestion({ makeId: model.makeId, slug: model.slug, name: model.name })
      if (suggestion) out.push(suggestion)
    }
  } else if (parsed.makes.length > 0) {
    for (const make of parsed.makes) {
      const count = sources.countCars({ make: make.slug, ...years })
      if (count > 0) {
        out.push({
          kind: 'make',
          id: make.slug,
          label: `${make.name}${yearText}`,
          href: `/cars${carSearchString({ make: make.slug, ...years })}`,
          count,
        })
      }
      const plates = index.nameplates.filter((p) => p.makeId === make.id)
      const ranked = plates
        .map(plateSuggestion)
        .filter((s): s is Suggestion => s !== null)
        .sort((a, b) => (b.count ?? 0) - (a.count ?? 0) || a.label.localeCompare(b.label))
      out.push(...ranked)
    }
  } else {
    const query = compactText(text)
    if (query.length >= 2) {
      const words = tokenize(text).map(compactText).filter(Boolean)
      const ranked = index.nameplates
        .filter(
          (p) =>
            p.compact.startsWith(query) ||
            (p.makeCompact + p.compact).startsWith(query) ||
            (words.length === 1 && p.words.some((w) => w.startsWith(query))),
        )
        .map(plateSuggestion)
        .filter((s): s is Suggestion => s !== null)
        .sort((a, b) => (b.count ?? 0) - (a.count ?? 0) || a.label.localeCompare(b.label))
      out.push(...ranked)
      for (const make of index.catalogue.makes) {
        if (!compactText(make.name).startsWith(query) && !compactText(make.slug).startsWith(query)) continue
        const count = sources.countCars({ make: make.slug })
        if (count > 0) {
          out.push({ kind: 'make', id: make.slug, label: make.name, href: `/cars${carSearchString({ make: make.slug })}`, count })
        }
      }
    }
  }
  return out.slice(0, limit)
}

function partSuggestions(parsed: ParsedQuery, text: string, sources: SuggestionSources, limit: number): Suggestion[] {
  const toSuggestion = (part: SuggestPart): Suggestion => ({
    kind: 'part',
    id: part.id,
    label: part.name,
    sublabel: `${part.brand} · ${part.oemNumber}`,
    href: `/parts/${part.slug}`,
  })

  if (parsed.partNumbers.length > 0) {
    const scored = sources.parts
      .map((part) => {
        const numbers = [part.oemNumber, ...part.altNumbers]
        let best = 0
        for (const candidate of parsed.partNumbers) {
          const match = partNumberMatch(candidate, numbers)
          best = Math.max(best, match === 'exact' ? 2 : match === 'prefix' ? 1 : 0)
        }
        return { part, best }
      })
      .filter((s) => s.best > 0)
      .sort((a, b) => b.best - a.best || a.part.name.localeCompare(b.part.name))
    return scored.slice(0, limit).map((s) => toSuggestion(s.part))
  }

  const words = tokenize(text).map(stem).filter((w) => w.length >= 2)
  if (words.length === 0) return []
  const scored = sources.parts
    .map((part) => {
      const name = foldText(part.name)
      const haystack = `${name} ${foldText(part.brand)}`
      if (!words.every((w) => haystack.includes(w))) return null
      return { part, score: name.startsWith(words[0]!) ? 2 : 1 }
    })
    .filter((s): s is { part: SuggestPart; score: number } => s !== null)
    .sort((a, b) => b.score - a.score || a.part.name.localeCompare(b.part.name))
  return scored.slice(0, limit).map((s) => toSuggestion(s.part))
}

function sellerSuggestions(text: string, scope: SuggestScope, sources: SuggestionSources, limit: number): Suggestion[] {
  const query = foldText(text).trim()
  if (query.length < 2) return []
  return sources.sellers
    .filter((s) => (scope === 'cars' ? s.activeCars > 0 : scope === 'parts' ? s.activeParts > 0 : true))
    .map((seller) => {
      const name = foldText(seller.name)
      const score = name.startsWith(query) ? 3 : name.split(/\s+/).some((w) => w.startsWith(query)) ? 2 : name.includes(query) ? 1 : 0
      return { seller, score }
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.seller.name.localeCompare(b.seller.name))
    .slice(0, limit)
    .map(({ seller }) => ({
      kind: 'seller' as const,
      id: seller.id,
      label: seller.name,
      href: `/sellers/${seller.slug}`,
      count: scope === 'cars' ? seller.activeCars : scope === 'parts' ? seller.activeParts : seller.activeCars + seller.activeParts,
      verified: seller.verified,
      ...(seller.businessType ? { businessType: seller.businessType } : {}),
    }))
}

/**
 * Grouped suggestions for the search box. Scope 'cars' returns models and sellers, 'parts' returns
 * parts and sellers, 'all' returns every group. At most `limit` (default 5) per group.
 */
export function buildSuggestions(
  text: string,
  scope: SuggestScope,
  sources: SuggestionSources,
  options: { limit?: number } = {},
): SuggestionGroups {
  const limit = options.limit ?? 5
  const trimmed = text.trim()
  if (trimmed.length === 0) return { models: [], parts: [], sellers: [] }
  const parsed = parseQuery(trimmed, sources.catalogue)
  return {
    models: scope === 'parts' ? [] : modelSuggestions(trimmed, parsed, sources, limit),
    parts: scope === 'cars' ? [] : partSuggestions(parsed, trimmed, sources, limit),
    sellers: sellerSuggestions(trimmed, scope, sources, limit),
  }
}

/** Stemmed free-text words for matching ("pads" → "pad"). */
export function textTokens(rest: string): string[] {
  return tokenize(rest)
    .map((t) => stem(foldText(t).replace(/[^a-z0-9]/g, '')))
    .filter((t) => t.length > 0)
}

/** Lowercase, accent-free text for substring matching. */
export function searchableText(...parts: (string | undefined | null)[]): string {
  return foldText(parts.filter(Boolean).join(' '))
}
