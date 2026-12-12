#!/usr/bin/env node
/**
 * Curation helper: turns a candidates folder (from scripts/commons-candidates.mjs) into numbered
 * contact sheets, so a curator can judge 12 photos with a single image view.
 *
 *   node scripts/contact-sheet.mjs <candidates dir> [--per 12] [--cols 4] [--only front|rear|interior|engine]
 *
 * Writes <dir>/sheet-1.jpg, sheet-2.jpg … (each tile labelled with the candidate number) and
 * prints one line per tile: number, licence, size, title. Hints from the title (front, rear,
 * interior, engine) sort the candidates so each sheet mixes useful angles.
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const TILE_W = 300
const TILE_H = 200

function parseArgs(argv) {
  const args = { per: 12, cols: 4 }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--per') args.per = Number(argv[++i])
    else if (a === '--cols') args.cols = Number(argv[++i])
    else if (a === '--only') args.only = argv[++i]
    else if (!args.dir) args.dir = a
  }
  return args
}

const HINTS = [
  ['front', /front|vorne|avant|frontansicht|\bfr\b|3\/4|three.?quarter/i],
  ['rear', /rear|heck|back|arri[eè]re|hinten/i],
  ['interior', /interior|innenraum|int[eé]rieur|cockpit|dashboard|cabin|inside|armaturen/i],
  ['engine', /engine|motor|moteur|bay|\b[0-9][A-Z]{1,2}-[A-Z]{2,3}\b/i],
]

function hintOf(title) {
  for (const [name, re] of HINTS) if (re.test(title)) return name
  return 'other'
}

function label(n) {
  const svg = `<svg width="${TILE_W}" height="${TILE_H}" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="58" height="28" rx="4" fill="#ffffff" fill-opacity="0.92"/>
    <text x="8" y="20" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#111">${n}</text>
  </svg>`
  return Buffer.from(svg)
}

async function tile(file, n) {
  try {
    const img = await sharp(file)
      .resize(TILE_W, TILE_H, { fit: 'cover', position: 'attention' })
      .composite([{ input: label(n), top: 0, left: 0 }])
      .jpeg({ quality: 70 })
      .toBuffer()
    return img
  } catch {
    return sharp({
      create: { width: TILE_W, height: TILE_H, channels: 3, background: '#dddddd' },
    })
      .composite([{ input: label(n), top: 0, left: 0 }])
      .jpeg()
      .toBuffer()
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  if (!args.dir) {
    console.error('usage: node scripts/contact-sheet.mjs <candidates dir> [--per 12] [--cols 4] [--only front|rear|interior|engine]')
    process.exit(1)
  }
  const file = path.join(args.dir, 'candidates.json')
  const all = JSON.parse(fs.readFileSync(file, 'utf8'))
  const order = { front: 0, rear: 1, interior: 2, engine: 3, other: 4 }
  let rows = all
    .map((c) => ({ ...c, hint: hintOf(c.title), file: path.join(args.dir, `${c.n}.jpg`) }))
    .filter((c) => fs.existsSync(c.file))
  if (args.only) rows = rows.filter((c) => c.hint === args.only)
  rows.sort((a, b) => order[a.hint] - order[b.hint] || a.n.localeCompare(b.n))

  for (const old of fs.readdirSync(args.dir).filter((f) => /^sheet-\d+\.jpg$/.test(f))) {
    fs.unlinkSync(path.join(args.dir, old))
  }

  const pages = Math.ceil(rows.length / args.per)
  for (let p = 0; p < pages; p++) {
    const chunk = rows.slice(p * args.per, (p + 1) * args.per)
    const rowsCount = Math.ceil(chunk.length / args.cols)
    const tiles = await Promise.all(chunk.map((c) => tile(c.file, c.n)))
    const sheet = sharp({
      create: {
        width: args.cols * TILE_W + (args.cols - 1) * 4,
        height: rowsCount * TILE_H + (rowsCount - 1) * 4,
        channels: 3,
        background: '#ffffff',
      },
    }).composite(
      tiles.map((input, i) => ({
        input,
        left: (i % args.cols) * (TILE_W + 4),
        top: Math.floor(i / args.cols) * (TILE_H + 4),
      })),
    )
    const out = path.join(args.dir, `sheet-${p + 1}.jpg`)
    await sheet.jpeg({ quality: 72 }).toFile(out)
    console.log(`\n${out}`)
    for (const c of chunk) {
      console.log(`  ${c.n}  [${c.hint}]  ${c.license}  ${c.width}x${c.height}  ${c.title}`)
    }
  }
  if (!pages) console.log('no previews found')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
