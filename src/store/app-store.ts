import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { STORE_KEY, STORE_VERSION } from '@/config/demo'
import type { Locale, Role } from '@/types'

/**
 * Persisted overlay of everything the user does in the demo (localStorage, versioned).
 * Phase 1 skeleton: preferences, session and localization overrides.
 * The services workstream extends AppState with the data overlay (favorites, enquiries, drafts, …).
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

  setLocale: (locale: Locale) => void
  acceptTerms: (input: { phone: string; version: string; acceptedAt: string }) => void
  setSession: (session: SessionState) => void
  setLocalizationOverride: (locale: Locale, key: string, value: string | null) => void
}

function newVisitorId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `v-${crypto.randomUUID()}`
  return `v-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
}

export const initialAppState = (): Pick<
  AppState,
  'locale' | 'termsAcceptance' | 'session' | 'visitorId' | 'localizationOverrides'
> => ({
  locale: 'en',
  termsAcceptance: null,
  session: { role: 'visitor', userId: null },
  visitorId: newVisitorId(),
  localizationOverrides: { en: {}, rw: {} },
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
    }),
    {
      name: STORE_KEY,
      version: STORE_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted, version) => {
        // v1 is the first schema. Future versions transform `persisted` step by step here.
        if (version < 1) return { ...initialAppState() } as AppState
        return persisted as AppState
      },
    },
  ),
)
