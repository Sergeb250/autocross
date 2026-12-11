/**
 * Typed dictionaries.
 * - Every leaf is a string with optional {placeholders}, or a plural object chosen with Intl.PluralRules.
 * - A plural object has ONLY plural-category keys (zero, one, two, few, many, other) and must have `other`.
 *   An object with any other key is a namespace, even if it also has a key named "other".
 * - Each `rw` dictionary is typed Translation<typeof en>, so a missing translation fails typecheck.
 */
export const PLURAL_CATEGORIES = ['zero', 'one', 'two', 'few', 'many', 'other'] as const
export type PluralCategory = (typeof PLURAL_CATEGORIES)[number]

export interface PluralForms {
  zero?: string
  one?: string
  two?: string
  few?: string
  many?: string
  other: string
}

export type DictLeaf = string | PluralForms

export interface Dict {
  [key: string]: DictLeaf | Dict
}

/** true when V is a plural leaf: has `other: string` and no keys outside the plural categories */
export type IsPluralLeaf<V> = V extends { other: string }
  ? [Exclude<keyof V, PluralCategory>] extends [never]
    ? true
    : false
  : false

/** Union of dotted key paths to every leaf, e.g. "nav.home" | "discovery.home.headline" */
export type DictKeys<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : IsPluralLeaf<T[K]> extends true
      ? `${P}${K}`
      : DictKeys<T[K], `${P}${K}.`>
}[keyof T & string]

/** Same shape as the English dictionary; every leaf must be translated. */
export type Translation<T> = {
  [K in keyof T]: T[K] extends string
    ? string
    : IsPluralLeaf<T[K]> extends true
      ? PluralForms
      : Translation<T[K]>
}

export type TVars = Record<string, string | number>
