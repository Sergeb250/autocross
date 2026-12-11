#!/usr/bin/env node
/**
 * Visual loop helper: captures a route at 390×844 and 1440×900 into docs/screenshots/.
 *
 *   npm run screenshots -- --route /cars --name cars
 *   npm run screenshots -- --route /cars --name cars-filter --click "[data-testid=open-filters]" --widths 390
 *   npm run screenshots -- --route /dashboard --name dashboard --role dealer
 *   npm run screenshots -- --route / --name home-rw --locale rw
 *   npm run screenshots -- --route / --name gate --gate          (show the first-run gate)
 *   npm run screenshots -- --all                                  (the standard QA set)
 *
 * Options:
 *   --route <path>       route to open (default /)
 *   --name <name>        file prefix (default derived from route)
 *   --widths 390,1440    comma list; heights: 390→844, 375→812, 768→1024, otherwise 900
 *   --role <role>        visitor | buyer | individual_seller | dealer | parts_shop | moderator | admin (default visitor)
 *   --locale en|rw       interface language (default en)
 *   --gate               do not pre-accept the terms (shows the first-run gate)
 *   --click <selector>   click after load (repeatable, runs in order)
 *   --wait <ms>          extra wait after load (default 900)
 *   --viewport-only      capture only the viewport instead of the full page
 *   --url <base>         use an already running server instead of starting Vite
 *   --dpr <n>            device scale factor (default 1)
 *
 * Prints console errors, page errors and failed requests so they can be fixed.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'docs', 'screenshots')

const DEMO_ACCOUNTS = {
  buyer: 'usr-aline-uwase',
  individual_seller: 'usr-eric-niyonzima',
  dealer: 'usr-jean-claude-habimana',
  parts_shop: 'usr-grace-ingabire',
  moderator: 'usr-patrick-nshimiyimana',
  admin: 'usr-diane-mukamana',
}

const STANDARD_SET = [
  { route: '/', name: 'home' },
  { route: '/cars', name: 'cars' },
  { route: '/cars', name: 'cars-filter-sheet', widths: [390], click: ['[data-testid=open-filters]'] },
  { route: '/showroom', name: 'showroom' },
  { route: '/parts', name: 'parts' },
  { route: '/dashboard', name: 'dashboard', role: 'dealer' },
]

function parseArgs(argv) {
  const args = { click: [], widths: [390, 1440], role: 'visitor', locale: 'en', wait: 900 }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    const next = () => argv[++i]
    if (a === '--route') args.route = next()
    else if (a === '--name') args.name = next()
    else if (a === '--widths') args.widths = next().split(',').map(Number)
    else if (a === '--role') args.role = next()
    else if (a === '--locale') args.locale = next()
    else if (a === '--gate') args.gate = true
    else if (a === '--click') args.click.push(next())
    else if (a === '--wait') args.wait = Number(next())
    else if (a === '--viewport-only') args.viewportOnly = true
    else if (a === '--url') args.url = next()
    else if (a === '--dpr') args.dpr = Number(next())
    else if (a === '--all') args.all = true
  }
  return args
}

/**
 * Git Bash (MSYS) rewrites arguments that start with "/" into Windows paths before node sees
 * them ("/cars" → "C:/Program Files/Git/cars"). Undo that, and accept routes without a slash.
 */
function normalizeRoute(route) {
  if (!route) return '/'
  const posix = route.replace(/\\/g, '/')
  const mangled = posix.match(/^[A-Za-z]:\/(?:Program Files\/Git|msys64|usr)(\/.*)?$/i)
  if (mangled) return mangled[1] || '/'
  return posix.startsWith('/') ? posix : `/${posix}`
}

function heightFor(width) {
  if (width === 390) return 844
  if (width === 375) return 812
  if (width === 768) return 1024
  return 900
}

function persistedState({ role, locale, gate }) {
  const userId = role === 'visitor' ? null : (DEMO_ACCOUNTS[role] ?? null)
  return {
    state: {
      locale,
      termsAcceptance: gate
        ? null
        : { phone: '+250788123456', version: '2026-11', acceptedAt: '2026-12-11T15:00:00.000Z', locale },
      session: { role, userId },
    },
    version: 1,
  }
}

async function startVite() {
  const { createServer } = await import('vite')
  const server = await createServer({
    root,
    logLevel: 'error',
    server: { port: 5300 + Math.floor(Math.random() * 400), strictPort: false, host: '127.0.0.1' },
  })
  await server.listen()
  const url = server.resolvedUrls?.local?.[0]?.replace(/\/$/, '')
  if (!url) throw new Error('Vite did not report a local URL')
  return { server, url }
}

async function capture(browser, baseUrl, job, defaults) {
  const opts = { ...defaults, ...job }
  const route = normalizeRoute(opts.route)
  const name = opts.name ?? (route === '/' ? 'home' : route.replace(/^\//, '').replace(/[/:?=&]+/g, '-'))
  const results = []
  for (const width of opts.widths) {
    const context = await browser.newContext({
      viewport: { width, height: heightFor(width) },
      deviceScaleFactor: opts.dpr ?? 1,
      hasTouch: width < 768,
      isMobile: false,
      locale: 'en-US',
      timezoneId: 'Africa/Kigali',
    })
    const state = persistedState(opts)
    await context.addInitScript((value) => {
      if (!sessionStorage.getItem('__shots_seeded')) {
        localStorage.setItem('autocross-demo', value)
        sessionStorage.setItem('__shots_seeded', '1')
      }
    }, JSON.stringify(state))
    const page = await context.newPage()
    const problems = []
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.type() === 'warning') problems.push(`console.${msg.type()}: ${msg.text()}`)
    })
    page.on('pageerror', (err) => problems.push(`pageerror: ${err.message}`))
    page.on('requestfailed', (req) => problems.push(`requestfailed: ${req.url()} (${req.failure()?.errorText})`))
    page.on('response', (res) => {
      if (res.status() >= 400) problems.push(`http ${res.status()}: ${res.url()}`)
    })

    await page.goto(baseUrl + route, { waitUntil: 'networkidle', timeout: 60_000 })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(opts.wait)
    for (const selector of opts.click) {
      await page.locator(selector).first().click({ timeout: 10_000 })
      await page.waitForTimeout(600)
    }
    await page.waitForLoadState('networkidle')
    const file = path.join(outDir, `${name}-${width}.png`)
    await page.screenshot({ path: file, fullPage: !opts.viewportOnly, animations: 'disabled' })
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    if (overflow > 0) problems.push(`horizontal overflow: ${overflow}px wider than the viewport`)
    results.push({ file: path.relative(root, file), problems })
    await context.close()
  }
  return results
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  fs.mkdirSync(outDir, { recursive: true })
  let vite = null
  let baseUrl = args.url
  if (!baseUrl) {
    vite = await startVite()
    baseUrl = vite.url
  }
  const browser = await chromium.launch()
  try {
    const jobs = args.all ? STANDARD_SET : [{}]
    for (const job of jobs) {
      const results = await capture(browser, baseUrl, job, args)
      for (const r of results) {
        console.log(`saved ${r.file}`)
        for (const p of r.problems) console.log(`  ! ${p}`)
      }
    }
  } finally {
    await browser.close()
    if (vite) await vite.server.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
