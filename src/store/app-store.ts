import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { STORE_KEY, STORE_VERSION } from '@/config/demo'
import type { Locale, Role } from '@/types'
import {
  applyOverlayWrites,
  emptyOverlay,
  normalizeOverlay,
  type DataOverlay,
  type OverlayWriter,
} from './overlay'

/**
 * Persisted state of the demo (localStorage, versioned): interface preferences, the session, and
 * the data overlay — every change made in the demo (favorites, saved searches, enquiries,
 * reports, drafts, new and edited listings, decisions, audit entries, …).
 *
 * Only src/services writes `data` (through writeData); components read data through the query
 * hooks, never from this store.
 */

export interface TermsAcceptance {
  phone: string
  version: string
  acceptedAt: string
  locale: Locale
}

export interface SessionState {
  role: Role
  /** null for visitors */
  userId: string | null
}

export interface AppState {
  /** interface language */
  locale: Locale
  /** first-run gate: set when the visitor accepts the terms */
  termsAcceptance: TermsAcceptance | null
  session: SessionState
  /** anonymous id used to merge repeat enquiries from visitors */
  visitorId: string
  /** admin Localization edits: locale → key (or key#plural) → text */
  localizationOverrides: Record<Locale, Record<string, string>>
  /** the data overlay over the seed (see store/overlay.ts) */
  data: DataOverlay

  setLocale: (locale: Locale) => void
  acceptTerms: (input: { phone: string; version: string; acceptedAt: string }) => void
  setSession: (session: SessionState) => void
  setLocalizationOverride: (locale: Locale, key: string, value: string | null) => void
  /** Applies overlay writes in one store update (services only). */
  writeData: (recipe: (writer: OverlayWriter) => void) => void
  /**
   * "Reset demo": clears the data overlay and localization edits and signs out. With
   * `{ full: true }` the language and the first-run terms acceptance are cleared too.
   */
  resetDemo: (options?: { full?: boolean }) => void
}

function newVisitorId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `v-${crypto.randomUUID()}`
  return `v-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
}

export const initialAppState = (): Pick<
  AppState,
  'locale' | 'termsAcceptance' | 'session' | 'visitorId' | 'localizationOverrides' | 'data'
> => ({
  locale: 'en',
  termsAcceptance: null,
  session: { role: 'visitor', userId: null },
  visitorId: newVisitorId(),
  localizationOverrides: { en: {}, rw: {} },
  data: emptyOverlay(),
})

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialAppState(),

      setLocale: (locale) => set({ locale }),

      acceptTerms: ({ phone, version, acceptedAt }) =>
        set((state) => ({
          termsAcceptance: { phone, version, acceptedAt, locale: state.locale },
        })),

      setSession: (session) => set({ session }),

      setLocalizationOverride: (locale, key, value) =>
        set((state) => {
          const next = { ...state.localizationOverrides[locale] }
          if (value === null) delete next[key]
          else next[key] = value
          return { localizationOverrides: { ...state.localizationOverrides, [locale]: next } }
        }),

      writeData: (recipe) =>
        set((state) => {
          const next = applyOverlayWrites(state.data, recipe)
          return next === state.data ? state : { data: next }
        }),

      resetDemo: (options = {}) =>
        set((state) => {
          const fresh = initialAppState()
          return {
            data: fresh.data,
            localizationOverrides: fresh.localizationOverrides,
            session: fresh.session,
            visitorId: fresh.visitorId,
            locale: options.full ? fresh.locale : state.locale,
            termsAcceptance: options.full ? null : state.termsAcceptance,
          }
        }),
    }),
    {
      name: STORE_KEY,
      version: STORE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        locale: state.locale,
        termsAcceptance: state.termsAcceptance,
        session: state.session,
        visitorId: state.visitorId,
        localizationOverrides: state.localizationOverrides,
        data: state.data,
      }),
      migrate: (persisted, version) => {
        // v1 is the first schema. Future versions transform `persisted` step by step here.
        if (version < 1) return { ...initialAppState() } as AppState
        return persisted as AppState
      },
      // a stored overlay is checked table by table; anything malformed falls back to empty
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as Partial<AppState>
        return { ...current, ...stored, data: normalizeOverlay(stored.data) }
      },
    },
  ),
)
