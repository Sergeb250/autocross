import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * tailwind-merge needs to know about the custom token utilities, otherwise it would treat
 * e.g. `text-small` (font size) and `text-ink` (colour) as conflicting and drop one of them.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: [
            // Untitled UI scale
            'xs',
            'sm',
            'md',
            'lg',
            'xl',
            'display-xs',
            'display-sm',
            'display-md',
            'display-lg',
            'display-xl',
            // AUTOCROSS names
            'display',
            'display-responsive',
            'h1',
            'h2',
            'h3',
            'body',
            'small',
            'badge',
            'mono',
          ],
        },
      ],
      'font-family': [{ font: ['sans', 'brand', 'mono'] }],
      shadow: [
        {
          shadow: [
            'xs',
            'sm',
            'md',
            'lg',
            'xl',
            '2xl',
            '3xl',
            'skeuomorphic',
            'xs-skeuomorphic',
            'card',
            'float',
          ],
        },
      ],
      rounded: [
        {
          rounded: [
            'xxs',
            'xs',
            'sm',
            'md',
            'lg',
            'xl',
            '2xl',
            '3xl',
            '4xl',
            'sheet',
            'card',
            'tile',
            'btn',
          ],
        },
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Stable, readable slug: "Toyota Land Cruiser Prado" → "toyota-land-cruiser-prado". */
export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Type-safe Object.keys */
export function keysOf<T extends object>(obj: T): (keyof T)[] {
  return Object.keys(obj) as (keyof T)[]
}

export function uniq<T>(items: readonly T[]): T[] {
  return Array.from(new Set(items))
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
