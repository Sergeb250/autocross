#!/usr/bin/env node
/**
 * Downloads the curated Wikimedia Commons photos into images-src/ (not served, D-017).
 *
 *   npm run fetch-images                         every scripts/image-selection/*.json
 *   npm run fetch-images -- --only toyota-1      one curator group (repeatable or comma-separated)
 *   npm run fetch-images -- --selection <file>   any selection file (repeatable)
 *   npm run fetch-images -- --dry-run            look up and check licences, download nothing
 *
 * A selection file is an array of { key, kind, title: 'File:…', subject, license, author, notes }.
 * For every photo the script
 * 1. looks the file up on Commons (imageinfo, up to 50 titles per request, following renames)
 *    and re-checks its licence: public domain, CC0, CC BY and CC BY-SA pass; anything else is
 *    dropped with a warning, as are missing files, non-photo formats and repeats within a key;
 * 2. downloads the 1600px rendition, or the original when that is smaller, to
 *    images-src/<key>/<NN>.jpg, where NN is the photo's place within its key in curator order.
 *    Commons serves standard thumbnail steps (a 1600px request returns the 1920px file), so a
 *    wider download is scaled to 1600px here, and PNG, WebP or TIFF files are saved as JPEG;
 * 3. writes images-src/metadata.json, the input of scripts/optimize-images.mjs.
 *
 * Re-runs only fetch what changed: images-src/downloads.json records the Commons file version
 * behind every local file, a photo that moved to another place is copied locally, and files no
 * longer selected are removed. A run limited with --only or --selection rewrites the keys it
 * covers and keeps the rest of metadata.json. Requests are sequential, at least 600ms apart, and
 * retried with exponential backoff (connection resets, timeouts, truncated bodies, 429, 5xx).
 */
import fs from 'node:fs'
import path from 'node:path'
import {
  authorText,
  checkLicence,
  fileTitle,
  lookupFiles,
  sameLicence,
  stripTracking,
} from './lib/commons.mjs'
import { createClient, describeError, readComplete } from './lib/http.mjs'
import { prepareSource } from './lib/images.mjs'
import {
  DOWNLOADS_FILE,
  MEDIA_KINDS,
  METADATA_FILE,
  PipelineError,
  SELECTION_DIR,
  SLUG,
  SOURCE_FILE,
  SRC_DIR,
  dirStats,
  fileSize,
  formatBytes,
  formatMB,
  fromRoot,
  plural,
  readJson,
  relToRoot,
  sortKeys,
  targetOrder,
  writeFileAtomic,
  writeIfChanged,
} from './lib/files.mjs'

/** Width asked of the Commons thumbnailer, and the widest original kept in images-src. */
const SOURCE_WIDTH = 1600
/** The widest derivative scripts/optimize-images.mjs makes. */
const LARGEST_DERIVATIVE = 1440
const JPEG_QUALITY = 90
const REQUEST_GAP_MS = 600
const API_TIMEOUT_MS = 60_000
const DOWNLOAD_TIMEOUT_MS = 180_000
const PHOTO_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/tiff'])

const DROP_REASONS = {
  invalid: 'invalid entry',
  missing: 'not on Commons',
  format: 'not a photo',
  licence: 'licence',
  duplicate: 'repeat',
}

const USAGE = `Usage: npm run fetch-images -- [options]

  (no options)         every scripts/image-selection/*.json
  --only <group>       scripts/image-selection/<group>.json (repeatable, or comma-separated)
  --selection <file>   any selection file (repeatable)
  --dry-run            look files up and check licences; download and write nothing`

class UsageError extends Error {}

const dropped = Object.fromEntries(Object.keys(DROP_REASONS).map((reason) => [reason, 0]))

function drop(reason, message) {
  dropped[reason]++
  console.warn(`  ! ${message}`)
}

const note = (message) => console.log(`  - ${message}`)

const tidy = (text) => String(text).replace(/\s+/g, ' ').trim()

function parseArgs(argv) {
  const args = { only: [], selections: [], dryRun: false, help: false }
  for (let i = 0; i < argv.length; i++) {
    const [flag, inline] = argv[i].split(/=(.*)/s, 2)
    const value = () => {
      const next = inline ?? argv[++i]
      if (!next || next.startsWith('--')) throw new UsageError(`${flag} needs a value`)
      return next
    }
    if (flag === '--only') {
      args.only.push(
        ...value()
          .split(',')
          .map((group) => group.trim())
          .filter(Boolean),
      )
    } else if (flag === '--selection') args.selections.push(value())
    else if (flag === '--dry-run') args.dryRun = true
    else if (flag === '--help' || flag === '-h') args.help = true
    else throw new UsageError(`unknown option ${argv[i]}`)
  }
  return args
}

/** The selection files to read; a run limited with --only or --selection is partial. */
function selectionFiles(args) {
  for (const group of args.only) {
    if (!SLUG.test(group)) throw new UsageError(`--only takes a group name such as toyota-1`)
  }
  const named = [
    ...args.only.map((group) => path.join(SELECTION_DIR, `${group}.json`)),
    ...args.selections.map((file) => path.resolve(file)),
  ]
  if (named.length) {
    for (const file of named) {
      if (!fs.existsSync(file)) throw new UsageError(`${relToRoot(file)} does not exist`)
    }
    return { files: [...new Set(named)], partial: true }
  }
  const files = fs.existsSync(SELECTION_DIR)
    ? fs
        .readdirSync(SELECTION_DIR)
        .filter((name) => name.endsWith('.json'))
        .sort()
        .map((name) => path.join(SELECTION_DIR, name))
    : []
  if (!files.length) throw new PipelineError('scripts/image-selection/ has no selection files yet')
  return { files, partial: false }
}

function entryProblem(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return 'not an object'
  if (typeof raw.key !== 'string' || !SLUG.test(raw.key)) {
    return `key ${JSON.stringify(raw.key)} is not a lowercase slug`
  }
  if (!MEDIA_KINDS.includes(raw.kind)) {
    return `kind ${JSON.stringify(raw.kind)} is not one of ${MEDIA_KINDS.join(', ')}`
  }
  if (typeof raw.title !== 'string' || !fileTitle(raw.title)) {
    return `title ${JSON.stringify(raw.title)} is not a Commons file title`
  }
  if (typeof raw.subject !== 'string' || !raw.subject.trim()) return 'subject is missing'
  return ''
}

/** Every valid selection entry, in curator order (file by file, then array order). */
function readSelection(files) {
  const entries = []
  for (const file of files) {
    const list = readJson(file)
    if (!Array.isArray(list)) {
      throw new PipelineError(`${relToRoot(file)} must hold a JSON array of photos`)
    }
    list.forEach((raw, index) => {
      const where = `${path.basename(file)} #${index + 1}`
      const problem = entryProblem(raw)
      if (problem) {
        drop('invalid', `${where}: ${problem}`)
        return
      }
      entries.push({
        key: raw.key,
        kind: raw.kind,
        title: fileTitle(raw.title),
        subject: tidy(raw.subject),
        curatorLicense: typeof raw.license === 'string' ? tidy(raw.license) : '',
        curatorAuthor: typeof raw.author === 'string' ? raw.author : '',
        where,
      })
    })
  }
  return entries
}

/**
 * Applies the Commons answers to the selection: drops what fails, numbers the rest within each
 * key, and picks the rendition to download.
 */
function planPhotos(entries, lookups) {
  const order = targetOrder()
  const byKey = new Map()
  for (const entry of entries) {
    if (!byKey.has(entry.key)) byKey.set(entry.key, [])
    byKey.get(entry.key).push(entry)
  }
  const keys = sortKeys([...byKey.keys()], order)
  for (const key of keys) {
    if (!order.has(key)) note(`${key} is not a key in scripts/image-targets.json`)
  }

  const photos = []
  for (const key of keys) {
    const seen = new Set()
    let count = 0
    for (const entry of byKey.get(key)) {
      const lookup = lookups.get(entry.title)
      if (!lookup?.found) {
        drop('missing', `${entry.where}: ${entry.title} ${lookup?.reason ?? 'was not looked up'}`)
        continue
      }
      const { title, info } = lookup
      if (seen.has(title)) {
        drop('duplicate', `${entry.where}: ${title} is already in ${key}`)
        continue
      }
      seen.add(title)
      if (!PHOTO_MIME.has(info.mime)) {
        drop('format', `${entry.where}: ${title} is ${info.mime}`)
        continue
      }
      const licence = checkLicence(info.extmetadata)
      if (!licence.ok) {
        drop('licence', `${entry.where}: ${title}: ${licence.reason}`)
        continue
      }
      if (entry.curatorLicense && !sameLicence(entry.curatorLicense, licence.label)) {
        note(
          `${entry.where}: Commons gives ${licence.label}, the selection says ${entry.curatorLicense}`,
        )
      }
      const { author, shortened } = authorText(info.extmetadata?.Artist?.value, entry.curatorAuthor)
      if (shortened) note(`${entry.where}: author shortened to "${author}"`)

      const nn = String(++count).padStart(2, '0')
      const useThumb = info.width > SOURCE_WIDTH && Boolean(info.thumburl)
      photos.push({
        id: `${key}-${nn}`,
        key,
        kind: entry.kind,
        subject: entry.subject,
        file: `images-src/${key}/${nn}.jpg`,
        title,
        author,
        license: licence.label,
        licenseUrl: licence.url,
        sourceUrl: stripTracking(info.descriptionurl),
        url: stripTracking(useThumb ? info.thumburl : info.url),
        // the Commons file version and the local size limit; a new upload changes it
        source: `${info.size}:${info.width}x${info.height}@${SOURCE_WIDTH}`,
      })
    }
  }
  return { keys, photos }
}

/** Download records whose local file is still there, untouched. */
function loadRecords() {
  const stored = readJson(DOWNLOADS_FILE, {})
  const records = {}
  for (const [file, record] of Object.entries(stored && typeof stored === 'object' ? stored : {})) {
    if (!SOURCE_FILE.test(file) || typeof record?.title !== 'string') continue
    if (fileSize(fromRoot(file)) === record.bytes) records[file] = record
  }
  return records
}

function saveRecords(records) {
  const sorted = Object.keys(records)
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map((file) => [file, records[file]])
  return writeIfChanged(DOWNLOADS_FILE, `${JSON.stringify(Object.fromEntries(sorted), null, 2)}\n`)
}

/** Downloads one rendition; a body that is cut short or does not decode is fetched again. */
function download(client, url) {
  return client.request(
    url,
    async (response) =>
      prepareSource(await readComplete(response), {
        maxWidth: SOURCE_WIDTH,
        quality: JPEG_QUALITY,
      }),
    { timeout: DOWNLOAD_TIMEOUT_MS },
  )
}

/** Brings images-src/<key>/<NN>.jpg in line with the plan, one file at a time. */
async function fetchPhotos(photos, client, records, dryRun) {
  const counts = { present: 0, copied: 0, downloaded: 0, failed: 0, bytes: 0 }
  const failed = new Set()
  /** The Commons file version a photo or a download record stands for. */
  const sourceOf = (item) => `${item.title}\n${item.source}`
  const isCurrent = (photo) => {
    const record = records[photo.file]
    return Boolean(record) && sourceOf(record) === sourceOf(photo)
  }

  // local files that hold a photo planned elsewhere are read before anything is written,
  // because photos can swap places
  const copies = new Map()
  for (const photo of photos) {
    const source = sourceOf(photo)
    if (isCurrent(photo) || copies.has(source)) continue
    const from = Object.keys(records).find((file) => sourceOf(records[file]) === source)
    if (from) copies.set(source, { data: fs.readFileSync(fromRoot(from)), ...records[from] })
  }
  /** Files written by this run, by source: a Commons file chosen for two keys is fetched once. */
  const written = new Map()

  const digits = String(photos.length).length
  for (const [index, photo] of photos.entries()) {
    if (isCurrent(photo)) {
      counts.present++
      continue
    }
    const source = sourceOf(photo)
    const label = `${String(index + 1).padStart(digits)}/${photos.length}  ${photo.id}`
    if (dryRun) {
      counts[copies.has(source) || written.has(source) ? 'copied' : 'downloaded']++
      written.set(source, photo.file)
      continue
    }
    try {
      // a file this run already wrote is final, so it can be read again safely
      const earlier = written.get(source)
      let result = earlier
        ? { data: fs.readFileSync(fromRoot(earlier)), ...records[earlier] }
        : copies.get(source)
      if (result) {
        counts.copied++
        console.log(`  ${label}  copied from ${earlier ?? 'an earlier download'}`)
      } else {
        result = await download(client, photo.url)
        counts.downloaded++
        counts.bytes += result.data.length
        const size = `${result.width}x${result.height}`
        console.log(`  ${label}  ${size}  ${formatBytes(result.data.length)}`)
        if (result.width < LARGEST_DERIVATIVE) {
          note(
            `${photo.id} is ${result.width}px wide, so it gets no ${LARGEST_DERIVATIVE}px derivative`,
          )
        }
      }
      writeFileAtomic(fromRoot(photo.file), result.data)
      records[photo.file] = {
        title: photo.title,
        source: photo.source,
        url: result.url ?? photo.url,
        width: result.width,
        height: result.height,
        bytes: result.data.length,
      }
      written.set(source, photo.file)
      saveRecords(records)
    } catch (error) {
      counts.failed++
      failed.add(photo.id)
      console.warn(`  ! ${label}: download failed (${describeError(error)})`)
    }
  }
  return { counts, failed }
}

/** New metadata: this run's photos, plus (in a partial run) the keys it did not cover. */
function buildMetadata(photos, failed, records, covered, partial) {
  const fresh = photos
    .filter((photo) => !failed.has(photo.id))
    .map((photo) => ({
      id: photo.id,
      key: photo.key,
      kind: photo.kind,
      subject: photo.subject,
      file: photo.file,
      title: photo.title,
      author: photo.author,
      license: photo.license,
      licenseUrl: photo.licenseUrl,
      sourceUrl: photo.sourceUrl,
      width: records[photo.file].width,
      height: records[photo.file].height,
    }))
  const previous = partial ? readJson(METADATA_FILE, []) : []
  const kept = (Array.isArray(previous) ? previous : []).filter(
    (entry) =>
      !covered.has(entry.key) &&
      SOURCE_FILE.test(entry.file) &&
      fs.existsSync(fromRoot(entry.file)),
  )
  const all = [...kept, ...fresh]
  const rank = new Map(sortKeys(all.map((entry) => entry.key)).map((key, index) => [key, index]))
  return all.sort(
    (a, b) =>
      rank.get(a.key) - rank.get(b.key) || a.id.localeCompare(b.id, 'en', { numeric: true }),
  )
}

/** Removes local files no photo uses any more (only in the covered keys for a partial run). */
function prune(metadata, records, covered, partial) {
  if (!fs.existsSync(SRC_DIR)) return 0
  const keep = new Set(metadata.map((entry) => entry.file))
  let removed = 0
  for (const entry of fs.readdirSync(SRC_DIR, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.tmp')) {
      fs.rmSync(path.join(SRC_DIR, entry.name))
      continue
    }
    if (!entry.isDirectory() || !SLUG.test(entry.name)) continue
    if (partial && !covered.has(entry.name)) continue
    const dir = path.join(SRC_DIR, entry.name)
    for (const name of fs.readdirSync(dir)) {
      const file = `images-src/${entry.name}/${name}`
      const stale = SOURCE_FILE.test(file) && !keep.has(file)
      if (!stale && !name.endsWith('.tmp')) continue
      fs.rmSync(path.join(dir, name))
      if (stale) removed++
      delete records[file]
    }
    if (!fs.readdirSync(dir).length) fs.rmdirSync(dir)
  }
  return removed
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  if (args.help) {
    console.log(USAGE)
    return
  }
  const { files, partial } = selectionFiles(args)
  const mode = args.dryRun ? ' (dry run)' : partial ? ' (partial run)' : ''
  console.log(`fetch-images: ${plural(files.length, 'selection file')}${mode}`)
  const entries = readSelection(files)
  if (!entries.length) {
    throw new PipelineError('the selection holds no valid photos; nothing changed')
  }

  const client = createClient({
    gapMs: REQUEST_GAP_MS,
    timeoutMs: API_TIMEOUT_MS,
    log: (line) => console.log(line),
  })
  const titles = entries.map((entry) => entry.title)
  console.log(`  looking up ${plural(new Set(titles).size, 'file')} on Wikimedia Commons`)
  const lookups = await lookupFiles(client, titles, {
    thumbWidth: SOURCE_WIDTH,
    onBatch: (done, total) => total > 50 && console.log(`  looked up ${done}/${total}`),
  })
  const { keys, photos } = planPhotos(entries, lookups)
  const covered = new Set(keys)

  const records = loadRecords()
  const { counts, failed } = await fetchPhotos(photos, client, records, args.dryRun)

  const droppedCount = Object.values(dropped).reduce((sum, count) => sum + count, 0)
  const reasons = Object.entries(dropped)
    .filter(([, count]) => count)
    .map(([reason, count]) => `${DROP_REASONS[reason]} ${count}`)
  const keyCount = new Set(photos.map((photo) => photo.key)).size
  console.log(
    `\n${plural(photos.length, 'photo')} for ${plural(keyCount, 'key')}, ${droppedCount} dropped` +
      (reasons.length ? ` (${reasons.join(', ')})` : ''),
  )

  if (args.dryRun) {
    console.log(
      `would download ${counts.downloaded} and copy ${counts.copied}; ` +
        `${counts.present} already present; ${plural(client.stats.requests, 'request')}`,
    )
    return
  }

  const metadata = buildMetadata(photos, failed, records, covered, partial)
  const removed = prune(metadata, records, covered, partial)
  saveRecords(records)
  const changed = writeIfChanged(METADATA_FILE, `${JSON.stringify(metadata, null, 2)}\n`)
  const stats = dirStats(SRC_DIR, /^\d{2,}\.jpg$/)
  console.log(
    `downloaded ${counts.downloaded} (${formatMB(counts.bytes)}), copied ${counts.copied}, ` +
      `already present ${counts.present}, failed ${counts.failed}, removed ${removed}`,
  )
  console.log(
    `images-src: ${plural(stats.files, 'photo')}, ${formatMB(stats.bytes)}; ` +
      `${relToRoot(METADATA_FILE)} ${changed ? 'updated' : 'unchanged'} ` +
      `(${plural(metadata.length, 'entry', 'entries')}); ` +
      `${plural(client.stats.requests, 'request')}, ${plural(client.stats.retries, 'retry', 'retries')}`,
  )
  if (failed.size) {
    console.error(
      `\n${plural(failed.size, 'download')} failed and ${failed.size === 1 ? 'is' : 'are'} left out ` +
        'of metadata.json. Run the same command again to retry.',
    )
    process.exitCode = 1
  }
}

main().catch((error) => {
  if (error instanceof UsageError) console.error(`fetch-images: ${error.message}\n\n${USAGE}`)
  else if (error instanceof PipelineError) console.error(`fetch-images: ${error.message}`)
  else console.error(`fetch-images failed: ${error.stack ?? error}`)
  process.exitCode = 1
})
