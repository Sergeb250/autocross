#!/usr/bin/env node
/**
 * Writes src/lib/i18n/needs-review.ts: the dotted dictionary keys whose Kinyarwanda entry carries a
 * `// TODO(native-review)` marker. The admin Localization screen flags these rows as "needs review".
 *
 * Scans src/lib/i18n/**\/rw.ts (core and lead namespaces) and src/features/*\/i18n/rw.ts. Key
 * prefixes follow src/lib/i18n/registry.ts: core keys have no prefix; every namespace is merged
 * under its folder name (shell., listing., filters., pages., discovery., parts., account., sell.,
 * dashboard., admin.). A plural entry ({ one, other }) is one key; it needs review when any of
 * its forms carries the marker.
 *
 * Run: node scripts/needs-review.mjs (re-run whenever dictionary files change).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(root, 'src', 'lib', 'i18n', 'needs-review.ts')
const MARK = /\/\/\s*TODO\(native-review\)/
const PLURAL = new Set(['zero', 'one', 'two', 'few', 'many', 'other'])
const KEY = String.raw`(?:'([^']+)'|"([^"]+)"|([A-Za-z_$][\w$-]*))`

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else if (entry.name === 'rw.ts') out.push(full)
  }
  return out
}

/** Dictionary files with their key prefix ('' for core). */
function dictionaryFiles() {
  const files = []
  for (const file of walk(path.join(root, 'src', 'lib', 'i18n'))) {
    const rel = path.relative(path.join(root, 'src', 'lib', 'i18n'), file).replace(/\\/g, '/')
    const ns = rel.match(/^namespaces\/([^/]+)\/rw\.ts$/)
    if (ns) files.push({ file, prefix: `${ns[1]}.` })
    else if (rel === 'core/rw.ts') files.push({ file, prefix: '' })
  }
  const features = path.join(root, 'src', 'features')
  if (fs.existsSync(features)) {
    for (const entry of fs.readdirSync(features, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      const file = path.join(features, entry.name, 'i18n', 'rw.ts')
      if (fs.existsSync(file)) files.push({ file, prefix: `${entry.name}.` })
    }
  }
  return files.sort((a, b) => a.file.localeCompare(b.file))
}

/** The code part of a line (a trailing // comment outside string literals removed). */
function stripComment(line) {
  let quote = null
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (quote) {
      if (ch === '\\') i++
      else if (ch === quote) quote = null
    } else if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch
    } else if (ch === '/' && line[i + 1] === '/') {
      return line.slice(0, i)
    }
  }
  return line
}

function keyOf(match, offset = 1) {
  return match[offset] ?? match[offset + 1] ?? match[offset + 2]
}

/** Keys of an inline object literal such as "{ one: '…', other: '…' }". */
function inlineKeys(body) {
  const keys = []
  const re = new RegExp(`(?:^|[{,])\\s*${KEY}\\s*:`, 'g')
  let quote = null
  let clean = ''
  // blank out string contents so a ":" inside a value is never read as a key
  for (let i = 0; i < body.length; i++) {
    const ch = body[i]
    if (quote) {
      if (ch === '\\') {
        clean += '  '
        i++
        continue
      }
      if (ch === quote) quote = null
      clean += quote ? ' ' : ch
    } else {
      if (ch === "'" || ch === '"' || ch === '`') quote = ch
      clean += ch
    }
  }
  let match
  while ((match = re.exec(clean))) keys.push(keyOf(match))
  return keys
}

/** Every dotted key of one rw.ts file, with whether it carries the marker. */
function extract(file, prefix) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
  const out = new Map()
  /** frames: { key, leaves: { key, marked }[], marked } — frames[0] is the exported object */
  const frames = []
  let pending = null
  let inDoc = false

  const pathOf = (key) => prefix + [...frames.slice(1).map((f) => f.key), key].join('.')
  const addLeaf = (key, marked) => frames[frames.length - 1]?.leaves.push({ key, marked })

  for (const raw of lines) {
    const trimmedRaw = raw.trim()
    if (inDoc) {
      if (trimmedRaw.includes('*/')) inDoc = false
      continue
    }
    if (trimmedRaw.startsWith('/*')) {
      if (!trimmedRaw.includes('*/')) inDoc = true
      continue
    }
    const marked = MARK.test(raw)
    const code = stripComment(raw).trim()
    if (!code) continue

    if (frames.length === 0) {
      if (/^export\s+const\s+\w+[^=]*=\s*\{$/.test(code))
        frames.push({ key: '', leaves: [], marked })
      continue
    }

    if (pending) {
      // value of "key:" written on the following line(s)
      pending.marked ||= marked
      if (/[,]$/.test(code) || /^\}/.test(code)) {
        addLeaf(pending.key, pending.marked)
        pending = null
      }
      if (!/^\}/.test(code)) continue
    }

    let match = code.match(new RegExp(`^${KEY}\\s*:\\s*\\{$`))
    if (match) {
      frames.push({ key: keyOf(match), leaves: [], marked })
      continue
    }

    if (/^\}\s*[,;]?$/.test(code)) {
      const frame = frames.pop()
      const leafKeys = frame.leaves.map((l) => l.key)
      const isPlural =
        frames.length > 0 &&
        leafKeys.length > 0 &&
        leafKeys.includes('other') &&
        leafKeys.every((k) => PLURAL.has(k)) &&
        !frame.hasObjects
      if (isPlural) {
        frames[frames.length - 1].leaves.push({
          key: frame.key,
          marked: frame.marked || marked || frame.leaves.some((l) => l.marked),
        })
      } else {
        frames.push(frame)
        for (const leaf of frame.leaves) {
          const full = pathOf(leaf.key)
          out.set(full, (out.get(full) ?? false) || leaf.marked)
        }
        frames.pop()
        if (frames.length > 0) frames[frames.length - 1].hasObjects = true
      }
      if (frames.length === 0) break
      continue
    }

    match = code.match(new RegExp(`^${KEY}\\s*:\\s*(.*)$`))
    if (match) {
      const key = keyOf(match)
      const rest = match[4].trim()
      if (rest === '') {
        pending = { key, marked }
        continue
      }
      if (rest.startsWith('{')) {
        const keys = inlineKeys(rest.replace(/,?$/, ''))
        if (keys.length > 0 && keys.includes('other') && keys.every((k) => PLURAL.has(k))) {
          addLeaf(key, marked)
        } else {
          frames.push({ key, leaves: keys.map((k) => ({ key: k, marked })), marked })
          for (const leaf of frames[frames.length - 1].leaves) {
            const full = pathOf(leaf.key)
            out.set(full, (out.get(full) ?? false) || leaf.marked)
          }
          frames.pop()
          frames[frames.length - 1].hasObjects = true
        }
        continue
      }
      if (/\+$/.test(rest)) {
        // a value that continues on the next line (string concatenation)
        pending = { key, marked }
      } else {
        addLeaf(key, marked)
      }
    }
  }
  return out
}

const keys = new Set()
let total = 0
for (const { file, prefix } of dictionaryFiles()) {
  for (const [key, marked] of extract(file, prefix)) {
    total += 1
    if (marked) keys.add(key)
  }
}

const sorted = Array.from(keys).sort()
const body = sorted.map((key) => `  ${JSON.stringify(key).replace(/^"|"$/g, "'")},`).join('\n')
const content = `/**
 * GENERATED by scripts/needs-review.mjs — do not edit by hand; re-run the script after changing a
 * dictionary. Dotted keys (plural entries as one key) whose Kinyarwanda text carries a
 * \`// TODO(native-review)\` marker. The admin Localization screen flags these rows.
 */
export const NEEDS_REVIEW_KEYS: readonly string[] = [
${body}
]
`
fs.writeFileSync(OUT, content)
console.log(
  `${path.relative(root, OUT).replace(/\\/g, '/')}: ${sorted.length} of ${total} keys need review`,
)
