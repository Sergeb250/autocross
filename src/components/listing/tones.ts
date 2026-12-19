/**
 * Status tones, on the Untitled UI badge palette: 700 text on a 50 fill with a 200 ring, and a
 * 500 dot. Every text shade passes WCAG AA on its fill (success 5.4:1, warning 5.2:1, error 6.1:1).
 */
export type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'muted' | 'gold'

export const TONE_TEXT: Record<Tone, string> = {
  success: 'text-success-700',
  warning: 'text-warning-700',
  danger: 'text-danger-700',
  neutral: 'text-gray-700',
  muted: 'text-ink-3',
  gold: 'text-gold-700',
}

export const TONE_DOT: Record<Tone, string> = {
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  danger: 'bg-danger-500',
  neutral: 'bg-gray-500',
  muted: 'bg-gray-400',
  gold: 'bg-gold-500',
}

export const TONE_FILL: Record<Tone, string> = {
  success: 'border-success-200 bg-success-50',
  warning: 'border-warning-200 bg-warning-50',
  danger: 'border-danger-200 bg-danger-50',
  neutral: 'border-gray-200 bg-gray-50',
  muted: 'border-line-strong bg-surface',
  gold: 'border-gold-200 bg-gold-50',
}

/** Badge variant for each tone (components/ui/badge). */
export const TONE_BADGE = {
  success: 'success',
  warning: 'warning',
  danger: 'error',
  neutral: 'gray',
  muted: 'modern',
  gold: 'brand',
} as const satisfies Record<Tone, string>
