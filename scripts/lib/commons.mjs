/**
 * Wikimedia Commons helpers for the image pipeline: file lookups (imageinfo in batches), the
 * licence rules and plain-text attribution.
 *
 * Only public domain, CC0, CC BY and CC BY-SA files are allowed (BRIEF section 8): no NC or ND
 * variants, no GFDL-only, Free Art Licence or "attribution" templates, nothing marked non-free.
 */
import { FatalError, TransientError, retryAfterMs } from './http.mjs'

export const COMMONS_API = 'https://commons.wikimedia.org/w/api.php'

/** Most titles the API accepts in one query, and a cap that keeps the URL short. */
const MAX_TITLES = 50
const MAX_TITLE_CHARS = 3000
const EXTMETADATA = ['Artist', 'Credit', 'LicenseShortName', 'License', 'LicenseUrl', 'NonFree']
const TRANSIENT_API_ERRORS = new Set(['maxlag', 'ratelimited', 'readonly', 'internal_api_error'])
/** Characters MediaWiki never allows in a page title. */
const ILLEGAL_TITLE_CHARS = /[#<>[\]{}|]/

/** "file:Foo_bar.jpg" → "File:Foo bar.jpg" (the form Commons shows); "" when unusable. */
export function fileTitle(title) {
  const name = String(title ?? '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(file|image)\s*:\s*/i, '')
  if (!name || ILLEGAL_TITLE_CHARS.test(name)) return ''
  return `File:${name.charAt(0).toUpperCase()}${name.slice(1)}`
}

/** Commons appends utm_* parameters to file URLs; they are dropped so stored URLs stay stable. */
export function stripTracking(url) {
  if (!url) return ''
  const parsed = new URL(url, 'https://commons.wikimedia.org')
  for (const name of [...parsed.searchParams.keys()]) {
    if (name.startsWith('utm_')) parsed.searchParams.delete(name)
  }
  return parsed.toString()
}

const ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  copy: '©',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
}

function decodeEntity(match, entity) {
  if (entity[0] === '#') {
    const hex = entity[1] === 'x' || entity[1] === 'X'
    const code = hex ? parseInt(entity.slice(2), 16) : Number(entity.slice(1))
    return Number.isInteger(code) && code > 0 && code <= 0x10ffff
      ? String.fromCodePoint(code)
      : match
  }
  return ENTITIES[entity.toLowerCase()] ?? match
}

/** Plain text from the HTML fragments Commons returns in extmetadata. */
export function htmlToText(html) {
  return String(html ?? '')
    .replace(/<br\s*\/?>|<\/(?:p|div|li|td|tr)>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, decodeEntity)
    .replace(/\p{Cc}/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const MAX_AUTHOR_CHARS = 160

/**
 * The photographer as plain text: the Artist field without HTML or signature links such as
 * "(talk)", falling back to the curator's note and then to "Unknown author".
 */
export function authorText(artistHtml, curatorAuthor) {
  const fromCommons = htmlToText(artistHtml)
    .replace(
      /\s*\((?:talk|contribs?|discussion)(?:\s*[·|•]\s*(?:talk|contribs?|discussion))*\)/gi,
      '',
    )
    .trim()
  const author = fromCommons || htmlToText(curatorAuthor) || 'Unknown author'
  if (author.length <= MAX_AUTHOR_CHARS) return { author, shortened: false }
  const cut = author.slice(0, MAX_AUTHOR_CHARS - 1)
  const space = cut.lastIndexOf(' ')
  return { author: `${space > 80 ? cut.slice(0, space) : cut}…`, shortened: true }
}

function licenceUrl(value) {
  let url = htmlToText(value)
  if (!url) return ''
  if (url.startsWith('//')) url = `https:${url}`
  return url.replace(/^http:\/\/(\w+\.)?creativecommons\.org/i, 'https://$1creativecommons.org')
}

/**
 * Checks a file's licence from its extmetadata.
 * @returns {{ ok: true, family: string, label: string, url: string } | { ok: false, reason: string }}
 */
export function checkLicence(extmetadata = {}) {
  const field = (name) => htmlToText(extmetadata[name]?.value)
  const shortName = field('LicenseShortName')
  const code = field('License').toLowerCase()
  const url = licenceUrl(extmetadata.LicenseUrl?.value)
  const name = shortName || code

  if (/^(true|1|yes)$/i.test(field('NonFree'))) return { ok: false, reason: 'marked non-free' }
  if (!name) return { ok: false, reason: 'no licence in the file description' }
  if (/(^|[\s-])(nc|nd)([\s-]|$)|non-?commercial|no ?deriv/i.test(`${shortName} ${code}`)) {
    return { ok: false, reason: `${name} restricts commercial use or derivatives` }
  }
  if (/^(public domain|pd)\b/i.test(shortName) || code === 'pd' || code.startsWith('pd-')) {
    return { ok: true, family: 'Public domain', label: 'Public domain', url }
  }
  if (/^cc[ -]?(0|zero)\b/i.test(shortName) || code === 'cc0') {
    return { ok: true, family: 'CC0', label: 'CC0', url }
  }
  // "CC BY-SA 4.0", "CC-BY-SA-3.0", "CC BY 2.0", "CC BY-SA 3.0 de"; else the code "cc-by-sa-3.0-de"
  const fromName = /^cc[ -]by(?<sa>-sa)?(?:[ -](?<version>\S.*))?$/i.exec(shortName)
  const fromCode = /^cc-by(?<sa>-sa)?(?:-(?<version>.+))?$/.exec(code)
  const cc = fromName ?? fromCode
  if (cc) {
    const family = cc.groups.sa ? 'CC BY-SA' : 'CC BY'
    const version = fromName
      ? (cc.groups.version ?? '')
      : (cc.groups.version ?? '').replace(/-/g, ' ')
    return { ok: true, family, label: `${family} ${version}`.trim(), url }
  }
  return { ok: false, reason: `${name} is not public domain, CC0, CC BY or CC BY-SA` }
}

/** "CC-BY-SA-4.0" and "cc by-sa 4.0" name the same licence. */
export const sameLicence = (a, b) => {
  const normal = (text) =>
    String(text ?? '')
      .toLowerCase()
      .replace(/[\s-]+/g, ' ')
      .trim()
  return normal(a) === normal(b)
}

/** Splits titles into API-sized batches. */
function* batches(titles) {
  let batch = []
  let chars = 0
  for (const title of titles) {
    const length = encodeURIComponent(title).length + 3
    if (batch.length && (batch.length >= MAX_TITLES || chars + length > MAX_TITLE_CHARS)) {
      yield batch
      batch = []
      chars = 0
    }
    batch.push(title)
    chars += length
  }
  if (batch.length) yield batch
}

async function apiQuery(client, params) {
  const query = new URLSearchParams({ format: 'json', formatversion: '2', ...params })
  return client.request(`${COMMONS_API}?${query}`, async (response) => {
    const data = await response.json()
    if (data.error) {
      const { code = 'unknown', info = '' } = data.error
      if (TRANSIENT_API_ERRORS.has(code) || code.startsWith('internal_api_error')) {
        throw new TransientError(`Commons API ${code}`, retryAfterMs(response) ?? 5000)
      }
      throw new FatalError(`Commons API error ${code}: ${info}`)
    }
    return data
  })
}

/**
 * Looks up files on Commons, following title normalisation and file redirects (renamed files).
 * @param {ReturnType<import('./http.mjs').createClient>} client
 * @param {string[]} titles "File:…" titles
 * @param {{ thumbWidth: number, onBatch?: (done: number, total: number) => void }} options
 * @returns {Promise<Map<string, { found: true, title: string, info: object } | { found: false, reason: string }>>}
 *   keyed by the requested title
 */
export async function lookupFiles(client, titles, { thumbWidth, onBatch }) {
  const results = new Map()
  const unique = [...new Set(titles)]
  let done = 0
  for (const batch of batches(unique)) {
    const normalized = new Map()
    const redirects = new Map()
    const pages = new Map()
    let next = {}
    do {
      const data = await apiQuery(client, {
        action: 'query',
        prop: 'imageinfo',
        iiprop: 'url|size|mime|extmetadata',
        iiurlwidth: String(thumbWidth),
        iiextmetadatafilter: EXTMETADATA.join('|'),
        iiextmetadatalanguage: 'en',
        redirects: '1',
        maxlag: '5',
        titles: batch.join('|'),
        ...next,
      })
      for (const { from, to } of data.query?.normalized ?? []) normalized.set(from, to)
      for (const { from, to } of data.query?.redirects ?? []) redirects.set(from, to)
      for (const page of data.query?.pages ?? []) {
        if (!pages.get(page.title)?.imageinfo) pages.set(page.title, page)
      }
      next = data.continue ?? null
    } while (next)

    for (const requested of batch) {
      const normal = normalized.get(requested) ?? requested
      const page = pages.get(redirects.get(normal) ?? normal)
      const info = page?.imageinfo?.[0]
      if (info?.url && !info.filemissing) {
        results.set(requested, { found: true, title: page.title, info })
      } else if (info) {
        results.set(requested, { found: false, reason: 'has no current file version' })
      } else if (page?.invalid) {
        results.set(requested, { found: false, reason: 'is not a valid file title' })
      } else {
        results.set(requested, { found: false, reason: 'is not on Commons' })
      }
    }
    done += batch.length
    onBatch?.(done, unique.length)
  }
  return results
}
