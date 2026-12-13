import * as React from 'react'
import { cn } from '@/lib/utils'
import { DevBlock, DevGroup, SpecimenGrid } from './dev-ui-kit'

/**
 * Tokens from src/index.css. Values are read from the CSS variables at runtime, so the page
 * always shows what the stylesheet defines (the fallbacks only cover variables Tailwind did not
 * emit because nothing uses them yet).
 */

type ColourToken = { name: string; role: string; cssVar?: string; fallback?: string }

export const COLOUR_GROUPS: { title: string; tokens: ColourToken[] }[] = [
  {
    title: 'Surfaces',
    tokens: [
      { name: 'canvas', role: 'App background' },
      { name: 'surface', role: 'Cards, sheets, nav' },
      { name: 'surface-2', role: 'Inputs, inner panels, image wells' },
      {
        name: 'white',
        role: 'Thumbs, glyphs on gold-ink',
        cssVar: '--color-white',
        fallback: '#ffffff',
      },
    ],
  },
  {
    title: 'Text and lines',
    tokens: [
      { name: 'ink', role: 'Text' },
      { name: 'ink-2', role: 'Secondary text' },
      { name: 'muted', role: 'Meta text, placeholders' },
      { name: 'line', role: 'Borders, dividers' },
    ],
  },
  {
    title: 'Gold',
    tokens: [
      { name: 'gold', role: 'Borders, rings, dots, focus. Never text' },
      { name: 'gold-soft', role: 'Selected fills, hover' },
      { name: 'gold-press', role: 'Pressed gold fills' },
      { name: 'gold-ink', role: 'Gold text and icons, checked controls' },
    ],
  },
  {
    title: 'Status (meaning only)',
    tokens: [
      { name: 'success', role: 'Published, in stock' },
      { name: 'success-soft', role: 'Success tint' },
      { name: 'warning', role: 'Pending, stale stock' },
      { name: 'warning-soft', role: 'Warning tint' },
      { name: 'danger', role: 'Errors, rejected, out of stock' },
      { name: 'danger-soft', role: 'Error tint' },
    ],
  },
  {
    title: 'Details',
    tokens: [
      { name: 'ghost', role: 'Ghost model name behind cars' },
      { name: 'podium', role: 'Podium base, switch off' },
      { name: 'glow', role: 'Warm glow stop' },
      { name: 'scrim', role: 'Behind dialogs and sheets' },
    ],
  },
]

const RADII = [
  { name: 'sheet', className: 'rounded-sheet', use: 'Sheets, feature cards', fallback: '28px' },
  { name: 'card', className: 'rounded-card', use: 'Cards', fallback: '22px' },
  { name: 'tile', className: 'rounded-tile', use: 'Tiles, inputs, wells', fallback: '16px' },
  { name: 'btn', className: 'rounded-btn', use: 'Small buttons, rows', fallback: '12px' },
  { name: 'sm', className: 'rounded-sm', use: 'Small details', fallback: '8px' },
  { name: 'xs', className: 'rounded-xs', use: 'Checkboxes', fallback: '6px' },
  { name: 'full', className: 'rounded-full', use: 'Pills, icon buttons', fallback: '9999px' },
] as const

const SHADOWS = [
  { name: 'card', className: 'shadow-card', use: 'Cards, raised controls' },
  { name: 'float', className: 'shadow-float', use: 'Menus, dialogs, sheets, toasts' },
] as const

export const TYPE_SCALE = [
  { name: 'display', className: 'text-display', sample: 'Land Cruiser Prado' },
  { name: 'display-sm', className: 'text-display-sm', sample: 'Land Cruiser Prado' },
  { name: 'h1', className: 'text-h1', sample: 'Cars for sale' },
  { name: 'h2', className: 'text-h2', sample: 'Toyota RAV4 2019' },
  { name: 'h3', className: 'text-h3', sample: 'Seller details' },
  {
    name: 'body',
    className: 'text-body',
    sample: 'One owner, serviced every 10,000 km. Viewing in Kicukiro on weekdays.',
  },
  { name: 'small', className: 'text-small', sample: 'Listed 2 days ago · Remera, Gasabo' },
  { name: 'badge', className: 'text-badge tracking-badge uppercase', sample: 'Verified seller' },
  { name: 'mono', className: 'font-mono text-mono', sample: 'AX-1042 · 04465-0K090' },
] as const

const colourVar = (token: ColourToken) => token.cssVar ?? `--${token.name}`

const ALL_VARS = [
  ...COLOUR_GROUPS.flatMap((group) => group.tokens.map(colourVar)),
  ...RADII.map((radius) => `--radius-${radius.name}`),
  ...SHADOWS.map((shadow) => `--shadow-${shadow.name}`),
  ...TYPE_SCALE.flatMap((type) => [
    `--text-${type.name}`,
    `--text-${type.name}--line-height`,
    `--text-${type.name}--font-weight`,
  ]),
]

function readCssVars(names: readonly string[]): Record<string, string> {
  const style = getComputedStyle(document.documentElement)
  return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name).trim()]))
}

/** Reads the token variables once, after the stylesheet has loaded. */
function useTokenValues() {
  const [values] = React.useState(() => readCssVars(ALL_VARS))
  return values
}

function parseHex(value: string): [number, number, number] | null {
  const match = /^#([0-9a-f]{6})$/i.exec(value)
  if (!match) return null
  const n = Number.parseInt(match[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** WCAG contrast ratio of an opaque colour against white. */
function contrastOnWhite(hex: string): number | null {
  const rgb = parseHex(hex)
  if (!rgb) return null
  const [r, g, b] = rgb.map((channel) => {
    const s = channel / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return 1.05 / (luminance + 0.05)
}

function displayValue(value: string) {
  return value.startsWith('#') ? value.toUpperCase() : value
}

function Swatch({ token, value }: { token: ColourToken; value: string }) {
  const ratio = contrastOnWhite(value)
  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <div
        className="h-16 rounded-tile border border-line"
        style={{ background: `var(${colourVar(token)}, ${token.fallback ?? 'transparent'})` }}
      />
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-semibold text-ink">{token.name}</span>
          {ratio !== null && ratio >= 3 ? (
            <span
              className={cn(
                'text-badge tracking-badge uppercase',
                ratio >= 4.5 ? 'text-success' : 'text-warning',
              )}
            >
              {ratio >= 4.5 ? 'AA' : 'UI 3:1'}
            </span>
          ) : null}
        </div>
        <span className="font-mono text-mono break-all text-ink-2">{displayValue(value)}</span>
        <span className="text-small text-muted">{token.role}</span>
        {ratio !== null ? (
          <span className="text-small text-muted tabular-nums">{ratio.toFixed(2)}:1 on white</span>
        ) : null}
      </div>
    </div>
  )
}

function TokensBlock() {
  const values = useTokenValues()
  const read = (name: string, fallback = '') => values[name] || fallback

  return (
    <>
      <DevBlock
        id="colour"
        title="Colour"
        description="White and gold only (D-001). White is primary; gold-ink carries gold text and icons (AA on white); the champagne gold draws borders, rings, dots and focus, never text. Values are read live from src/index.css; contrast is computed against white."
      >
        {COLOUR_GROUPS.map((group) => (
          <DevGroup key={group.title} title={group.title}>
            <SpecimenGrid min="10rem">
              {group.tokens.map((token) => (
                <Swatch
                  key={token.name}
                  token={token}
                  value={read(colourVar(token), token.fallback ?? '')}
                />
              ))}
            </SpecimenGrid>
          </DevGroup>
        ))}
      </DevBlock>

      <DevBlock
        id="shape"
        title="Radius, shadow and glow"
        description="Seven radii, two shadows and the single permitted gradient: the warm glow behind hero and detail cars."
      >
        <DevGroup title="Radius">
          <SpecimenGrid min="8.5rem">
            {RADII.map((radius) => (
              <div key={radius.name} className="flex flex-col gap-2.5">
                <div
                  className={cn('h-20 w-full border border-line bg-surface-2', radius.className)}
                />
                <div className="flex flex-col gap-0.5">
                  <span className="font-semibold text-ink">{radius.name}</span>
                  <span className="font-mono text-mono text-ink-2">
                    {radius.name === 'full'
                      ? 'full'
                      : read(`--radius-${radius.name}`, radius.fallback)}
                  </span>
                  <span className="text-small text-muted">{radius.use}</span>
                </div>
              </div>
            ))}
          </SpecimenGrid>
        </DevGroup>

        <DevGroup title="Shadow">
          <SpecimenGrid min="16rem" className="gap-x-8">
            {SHADOWS.map((shadow) => (
              <div key={shadow.name} className="flex flex-col gap-3">
                <div
                  className={cn(
                    'flex h-28 items-end rounded-card bg-surface p-4 text-small text-muted',
                    shadow.className,
                  )}
                >
                  {shadow.use}
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-semibold text-ink">{shadow.name}</span>
                  <span className="font-mono text-mono break-words text-ink-2">
                    {read(`--shadow-${shadow.name}`)}
                  </span>
                </div>
              </div>
            ))}
          </SpecimenGrid>
        </DevGroup>

        <DevGroup title="Glow">
          <div className="flex h-44 flex-col justify-end gap-1 rounded-card border border-line bg-surface bg-glow p-5">
            <span className="font-semibold text-ink">bg-glow</span>
            <span className="font-mono text-mono break-words text-ink-2">
              radial-gradient(120% 70% at 50% 0%, #F1E4CC 0%, transparent 65%)
            </span>
          </div>
        </DevGroup>
      </DevBlock>

      <DevBlock
        id="type"
        title="Type"
        description="Urbanist, self-hosted, 400 to 800. Prices and specs use 700 with tabular figures and smaller muted units; refs and part numbers use ui-monospace at 13px."
      >
        <div className="flex flex-col divide-y divide-line">
          {TYPE_SCALE.map((type) => {
            const size = read(`--text-${type.name}`)
            const lineHeight = read(`--text-${type.name}--line-height`)
            const weight = read(
              `--text-${type.name}--font-weight`,
              type.name === 'mono' ? '' : '500',
            )
            return (
              <div
                key={type.name}
                className="grid gap-2 py-5 first:pt-0 last:pb-0 md:grid-cols-[12rem_1fr] md:items-baseline md:gap-8"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="font-semibold text-ink">{type.name}</span>
                  <span className="font-mono text-mono text-muted">
                    {[
                      size && lineHeight ? `${parseFloat(size)}/${parseFloat(lineHeight)}` : null,
                      weight || null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </div>
                <p className={cn('min-w-0 text-ink', type.className)}>{type.sample}</p>
              </div>
            )
          })}
          <div className="grid gap-2 py-5 last:pb-0 md:grid-cols-[12rem_1fr] md:items-baseline md:gap-8">
            <div className="flex flex-col gap-0.5">
              <span className="font-semibold text-ink">display-responsive</span>
              <span className="font-mono text-mono text-muted">32/36, 44/48 from 768px</span>
            </div>
            <p className="min-w-0 text-display-responsive text-ink">Cars and spare parts</p>
          </div>
          <div className="grid gap-2 py-5 last:pb-0 md:grid-cols-[12rem_1fr] md:items-baseline md:gap-8">
            <div className="flex flex-col gap-0.5">
              <span className="font-semibold text-ink">figures</span>
              <span className="font-mono text-mono text-muted">700, tabular, muted units</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
              <span className="text-h2 tabular-nums">
                <span className="text-small font-semibold text-muted">RWF</span> 32,500,000
              </span>
              <span className="text-h3 tabular-nums">
                2,494 <span className="text-small font-semibold text-muted">cc</span>
              </span>
              <span className="text-h3 tabular-nums">
                48,200 <span className="text-small font-semibold text-muted">km</span>
              </span>
            </div>
          </div>
        </div>
      </DevBlock>
    </>
  )
}

export { TokensBlock }
