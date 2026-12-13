import type { ColourFamily } from '@/types'

/**
 * Swatch colours for the paint families. These are product colours (what the car looks like),
 * not interface colours, so they sit outside the white-and-gold palette on purpose.
 */
export const COLOUR_FAMILY_HEX: Record<ColourFamily, string> = {
  white: '#FFFFFF',
  black: '#1F1F21',
  silver: '#C7CACF',
  grey: '#7E8188',
  blue: '#2F5DA3',
  red: '#B42A22',
  green: '#2F6B44',
  brown: '#6B4A31',
  beige: '#D8C6A2',
  gold: '#C8A96A',
  orange: '#D9731E',
  yellow: '#E2B714',
}

/** Light swatches need a hairline border on white and a dark check mark. */
export const LIGHT_FAMILIES: ReadonlySet<string> = new Set([
  'white',
  'silver',
  'beige',
  'yellow',
  'gold',
])
