import { useMatches } from 'react-router'

/**
 * Per-route layout hints, set with `handle` in src/app/router.tsx and read by the layouts.
 */
export interface RouteHandle {
  /** mobile: hide the floating bottom nav (detail pages with a sticky contact bar, wizards) */
  hideBottomNav?: boolean
  /** hide the site footer (wizards, dashboards) */
  hideFooter?: boolean
}

/** Merged handle of every matched route (deepest wins). */
export function useRouteHandle(): RouteHandle {
  const matches = useMatches()
  return matches.reduce<RouteHandle>((acc, match) => {
    const handle = match.handle as RouteHandle | undefined
    return handle ? { ...acc, ...handle } : acc
  }, {})
}
