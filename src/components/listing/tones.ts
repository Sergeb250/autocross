/**
 * Status tones for text on white or on the soft status tints. The brief's status colours are
 * 3.4–4.4:1 on white, under AA for 11–13px text, so labels use the same hue mixed 35% towards
 * ink (about 6:1); dots and fills keep the exact token colour.
 */
export type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'muted' | 'gold'

export const TONE_TEXT: Record<Tone, string> = {
  success: 'text-[color-mix(in_oklab,var(--success),var(--ink)_35%)]',
  warning: 'text-[color-mix(in_oklab,var(--warning),var(--ink)_35%)]',
  danger: 'text-[color-mix(in_oklab,var(--danger),var(--ink)_30%)]',
  neutral: 'text-ink-2',
  muted: 'text-muted',
  gold: 'text-gold-ink',
}

export const TONE_DOT: Record<Tone, string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  neutral: 'bg-ink-2',
  muted: 'bg-muted',
  gold: 'bg-gold',
}

export const TONE_FILL: Record<Tone, string> = {
  success: 'border-transparent bg-success-soft',
  warning: 'border-transparent bg-warning-soft',
  danger: 'border-transparent bg-danger-soft',
  neutral: 'border-transparent bg-surface-2',
  muted: 'border-line bg-surface',
  gold: 'border-gold bg-gold-soft',
}
