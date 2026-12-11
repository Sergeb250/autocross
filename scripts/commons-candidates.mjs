#!/usr/bin/env node
/**
 * Curation helper: lists freely licensed Wikimedia Commons photos and downloads small previews
 * so a curator can open each one before choosing it.
 *
 *   node scripts/commons-candidates.mjs --category "Toyota RAV4 (XA50)" --out <dir> [--limit 40]
 *   node scripts/commons-candidates.mjs --search "Toyota RAV4 XA50 interior" --out <dir>
 *   node scripts/commons-candidates.mjs --subcats "Toyota RAV4 (XA50)"
 *
 * Writes <out>/candidates.json and <out>/NN.jpg previews (640px wide). Only public domain,
 * CC0, CC BY and CC BY-SA files are kept (no NC/ND, no GFDL-only). Requests are sequential and
 * throttled, with a descriptive User-Agent, as the Commons API etiquette asks.
 */
import fs from 'node:fs'
import path from 'node:path'

const API = 'https://commons.wikimedia.org/w/api.php'
const UA = 'AutocrossDemoImageCurator/1.0 (frontend demo build; Wikimedia Commons API etiquette)'
const DELAY_MS = 600

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function parseArgs(argv) {
  const args = { limit: 40, minWidth: 1000 }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    const next = () => argv[++i]
    if (a === '--category') args.category = next()
    else if (a === '--search') args.search = next()
    else if (a === '--subcats') args.subcats = next()
    else if (a === '--out') args.out = next()
    else if (a === '--limit') args.limit = Number(next())
    else if (a === '--min-width') args.minWidth = Number(next())
    else if (a === '--no-previews') args.noPreviews = true
  }
  return args
}

async function api(params, attempt = 1) {
  const url = `${API}?${new URLSearchParams({ format: 'json', formatversion: '2', ...params })}`
  await sleep(DELAY_MS)
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA } })
    if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch (err) {
    if (attempt >= 4) throw err
    await sleep(1500 * attempt)
    return api(params, attempt + 1)
  }
}

const stripHtml = (s = '') =>
  s
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()

export function licenseAllowed(short = '') {
  const s = short.trim()
  if (!s) return false
  if (/\b(NC|ND)\b|noncommercial|no derivatives/i.test(s)) return false
  if (/^(public domain|pd\b|pd-|cc0|cc zero)/i.test(s)) return true
  if (/^cc[ -]by(-sa)?[ -]?\d/i.test(s) || /^cc[ -]by(-sa)?$/i.test(s)) return true
  return false
}

async function categoryFiles(category, limit) {
  const title = category.startsWith('Category:') ? category : `Category:${category}`
  const out = []
  let cont
  do {
    const data = await api({
      action: 'query',
      list: 'categorymembers',
      cmtitle: title,
      cmtype: 'file',
      cmlimit: '200',
      ...(cont ? { cmcontinue: cont } : {}),
    })
    for (const m of data.query?.categorymembers ?? []) out.push(m.title)
    cont = data.continue?.cmcontinue
  } while (cont && out.length < limit * 4)
  return out
}

async function searchFiles(query, limit) {
  const data = await api({
    action: 'query',
    list: 'search',
    srsearch: query,
    srnamespace: '6',
    srlimit: String(Math.min(100, limit * 3)),
  })
  return (data.query?.search ?? []).map((s) => s.title)
}

async function subcategories(category) {
  const title = category.startsWith('Category:') ? category : `Category:${category}`
  const data = await api({
    action: 'query',
    list: 'categorymembers',
    cmtitle: title,
    cmtype: 'subcat',
    cmlimit: '200',
  })
  return (data.query?.categorymembers ?? []).map((m) => m.title)
}

async function fileInfo(titles) {
  const out = []
  for (let i = 0; i < titles.length; i += 40) {
    const batch = titles.slice(i, i + 40)
    const data = await api({
      action: 'query',
      titles: batch.join('|'),
      prop: 'imageinfo',
      iiprop: 'url|size|mime|extmetadata',
      iiurlwidth: '640',
    })
    for (const p of data.query?.pages ?? []) {
      const ii = p.imageinfo?.[0]
      if (!ii) continue
      const meta = ii.extmetadata ?? {}
      out.push({
        title: p.title,
        width: ii.width,
        height: ii.height,
        mime: ii.mime,
        license: stripHtml(meta.LicenseShortName?.value),
        licenseUrl: meta.LicenseUrl?.value ?? '',
        author: stripHtml(meta.Artist?.value) || stripHtml(meta.Credit?.value) || 'Unknown',
        description: stripHtml(meta.ImageDescription?.value).slice(0, 240),
        sourceUrl: ii.descriptionurl,
        previewUrl: ii.thumburl,
      })
    }
  }
  return out
}

async function download(url, file, attempt = 1) {
  await sleep(DELAY_MS)
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()))
  } catch (err) {
    if (attempt >= 4) throw err
    await sleep(2000 * attempt)
    return download(url, file, attempt + 1)
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  if (args.subcats) {
    for (const c of await subcategories(args.subcats)) console.log(c)
    return
  }
  if (!args.out || (!args.category && !args.search)) {
    console.error('usage: --category <name> | --search <query>  --out <dir>  [--limit n]')
    process.exit(1)
  }
  const titles = args.category
    ? await categoryFiles(args.category, args.limit)
    : await searchFiles(args.search, args.limit)
  const infos = (await fileInfo(titles)).filter(
    (f) =>
      /image\/(jpeg|png|webp)/.test(f.mime) && f.width >= args.minWidth && licenseAllowed(f.license),
  )
  const picked = infos.slice(0, args.limit)
  fs.mkdirSync(args.out, { recursive: true })
  const file = path.join(args.out, 'candidates.json')
  const existing = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : []
  const seen = new Set(existing.map((r) => r.title))
  const fresh = picked.filter((f) => !seen.has(f.title))
  const rows = []
  for (let i = 0; i < fresh.length; i++) {
    const f = fresh[i]
    const n = String(existing.length + i + 1).padStart(3, '0')
    const preview = path.join(args.out, `${n}.jpg`)
    if (!args.noPreviews && f.previewUrl) {
      try {
        await download(f.previewUrl, preview)
      } catch (err) {
        console.error(`preview failed for ${f.title}: ${err.message}`)
      }
    }
    rows.push({ n, ...f, preview })
    console.log(`${n}  ${f.width}x${f.height}  ${f.license.padEnd(14)}  ${f.title}`)
  }
  fs.writeFileSync(file, JSON.stringify([...existing, ...rows], null, 2))
  console.log(`\n${rows.length} candidates (of ${titles.length} files) → ${args.out}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
