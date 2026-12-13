import { useCallback, useSyncExternalStore } from 'react'

/** True while the media query matches (false during SSR-like first paint without window). */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (notify: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', notify)
      return () => list.removeEventListener('change', notify)
    },
    [query],
  )
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** Tablet and desktop (BRIEF §3: top nav and dialogs from 768px). */
export function useIsDesktop(): boolean {
  return useMediaQuery('(min-width: 768px)')
}
