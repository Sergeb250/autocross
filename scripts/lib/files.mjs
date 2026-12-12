/**
 * Paths and file helpers shared by the image pipeline scripts.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
export const SELECTION_DIR = path.join(ROOT, 'scripts', 'image-selection')
export const TARGETS_FILE = path.join(ROOT, 'scripts', 'image-targets.json')
/** Original downloads, not served (D-017). */
export const SRC_DIR = path.join(ROOT, 'images-src')
export const METADATA_FILE = path.join(SRC_DIR, 'metadata.json')
/** Which Commons file and URL each local file came from, so re-runs skip what is already in. */
export const DOWNLOADS_FILE = path.join(SRC_DIR, 'downloads.json')
export const PUBLIC_DIR = path.join(ROOT, 'public')
/** Served derivatives, /images/<id>-<width>.webp */
export const OUT_DIR = path.join(PUBLIC_DIR, 'images')
export const OUT_URL = '/images'
export const FAVICON_FILE = path.join(PUBLIC_DIR, 'favicon.svg')
export const TOUCH_ICON_FILE = path.join(PUBLIC_DIR, 'apple-touch-icon.png')
export const MANIFEST_FILE = path.join(ROOT, 'src', 'mocks', 'image-manifest.ts')
export const CREDITS_FILE = path.join(ROOT, 'src', 'mocks', 'image-credits.ts')
/** Encoder cache of scripts/optimize-images.mjs (.cache/ is git-ignored pipeline scratch). */
export const OPTIMIZE_CACHE_FILE = path.join(ROOT, '.cache', 'optimize-images.json')

/** Image keys (VehicleModel ids, part category keys) and photo ids are lowercase slugs. */
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Local originals: images-src/<key>/<NN>.jpg */
export const SOURCE_FILE = /^images-src\/[a-z0-9]+(?:-[a-z0-9]+)*\/\d{2,}\.jpg$/

/** Mirrors MediaKind in src/types/listing.ts. */
export const MEDIA_KINDS = [
  'exterior',
  'interior',
  'engine',
  'odometer',
  'cutout',
  'spin',
  'part_number',
  'packaging',
]

/** An expected stop (bad input files, nothing to do): printed as a message, without a stack. */
export class PipelineError extends Error {}

/** Repository-relative POSIX path, as stored in metadata.json. */
export const relToRoot = (file) => path.relative(ROOT, file).split(path.sep).join('/')
export const fromRoot = (relative) => path.join(ROOT, ...relative.split('/'))

export function readJson(file, fallback) {
  if (!fs.existsSync(file)) return fallback
  // files saved by Windows PowerShell start with a byte order mark (U+FEFF)
  const raw = fs.readFileSync(file, 'utf8')
  const text = raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw
  try {
    return JSON.parse(text)
  } catch (error) {
    throw new PipelineError(`${relToRoot(file)} is not valid JSON: ${error.message}`, {
      cause: error,
    })
  }
}

/** Key → position in scripts/image-targets.json (cars, then parts): the order of the manifest. */
export function targetOrder() {
  const targets = readJson(TARGETS_FILE, {})
  const keys = [...(targets.cars ?? []), ...(targets.parts ?? [])].map((target) => target.key)
  return new Map(keys.map((key, index) => [key, index]))
}

/** Unique keys in target order; keys missing from the targets follow in their first-seen order. */
export function sortKeys(keys, order = targetOrder()) {
  const unique = [...new Set(keys)]
  const rank = new Map(unique.map((key, index) => [key, order.get(key) ?? order.size + index]))
  return unique.sort((a, b) => rank.get(a) - rank.get(b))
}

const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)

/** Replaces a file in one step; retries briefly when Windows holds the target open. */
function replaceFile(from, to) {
  for (let attempt = 1; ; attempt++) {
    try {
      fs.renameSync(from, to)
      return
    } catch (error) {
      if (attempt >= 5 || !['EPERM', 'EBUSY', 'EACCES'].includes(error.code)) {
        fs.rmSync(from, { force: true })
        throw error
      }
      pause(100 * attempt)
    }
  }
}

/** Writes through a temporary file, so an interrupted run never leaves a half-written file. */
export function writeFileAtomic(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const temp = `${file}.${process.pid}.tmp`
  fs.writeFileSync(temp, data)
  replaceFile(temp, file)
}

export function writeJson(file, value) {
  writeFileAtomic(file, `${JSON.stringify(value, null, 2)}\n`)
}

/** Writes only when the content differs, so watchers do not rebuild for nothing. */
export function writeIfChanged(file, data) {
  const next = Buffer.isBuffer(data) ? data : Buffer.from(data)
  if (fs.existsSync(file) && fs.readFileSync(file).equals(next)) return false
  writeFileAtomic(file, next)
  return true
}

export const fileSize = (file) => (fs.existsSync(file) ? fs.statSync(file).size : -1)

/** Number and total size of the files under `dir` whose name matches `pattern`. */
export function dirStats(dir, pattern = /./) {
  const stats = { files: 0, bytes: 0 }
  if (!fs.existsSync(dir)) return stats
  for (const entry of fs.readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (!entry.isFile() || !pattern.test(entry.name)) continue
    stats.files++
    stats.bytes += fs.statSync(path.join(entry.parentPath, entry.name)).size
  }
  return stats
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return formatMB(bytes)
}

export const formatMB = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MB`

export const plural = (count, one, other = `${one}s`) => `${count} ${count === 1 ? one : other}`

/** Runs `task` over `items` with at most `limit` in flight; results keep the input order. */
export async function mapLimit(items, limit, task) {
  const results = new Array(items.length)
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const index = next++
      results[index] = await task(items[index], index)
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
  return results
}
