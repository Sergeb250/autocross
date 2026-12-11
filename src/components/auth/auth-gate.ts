import { useCallback } from 'react'
import { create } from 'zustand'
import { useAppStore } from '@/store/app-store'

/**
 * Auth gate: browsing is open to everyone, but favorites, saved searches, reports and selling
 * need an identity (BRIEF §9). Components call `requireAuth(intent, action)`; signed-in users run
 * the action immediately, visitors get the login sheet and the action runs after a successful login.
 *
 * The <LoginSheet /> component (rendered once by the public layout) reads this store.
 */
export type AuthIntent = 'favorite' | 'savedSearch' | 'report' | 'sell' | 'generic'

interface AuthGateState {
  open: boolean
  intent: AuthIntent
  /** runs after a successful login */
  pending: (() => void) | null
  request: (intent: AuthIntent, pending?: () => void) => void
  close: () => void
  /** called by the login sheet after a successful login */
  complete: () => void
}

export const useAuthGate = create<AuthGateState>()((set, get) => ({
  open: false,
  intent: 'generic',
  pending: null,
  request: (intent, pending) => set({ open: true, intent, pending: pending ?? null }),
  close: () => set({ open: false, pending: null }),
  complete: () => {
    const action = get().pending
    set({ open: false, pending: null })
    action?.()
  },
}))

/** const requireAuth = useRequireAuth(); requireAuth('favorite', () => toggle()) */
export function useRequireAuth() {
  const role = useAppStore((s) => s.session.role)
  const request = useAuthGate((s) => s.request)
  return useCallback(
    (intent: AuthIntent, action: () => void) => {
      if (role !== 'visitor') action()
      else request(intent, action)
    },
    [role, request],
  )
}
