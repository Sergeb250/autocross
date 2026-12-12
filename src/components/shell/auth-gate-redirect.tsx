import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useAuthGate } from '@/components/auth/auth-gate'

/**
 * Fallback for the auth gate until a login sheet exists: when a visitor triggers an action that
 * needs an identity (Sell, favorite, save search, report), open /login and come back afterwards
 * (/sell for the Sell intent, the current page otherwise). Renders nothing.
 * Remove it from the public layout once <LoginSheet /> reads useAuthGate.
 */
function AuthGateRedirect() {
  const navigate = useNavigate()

  useEffect(
    () =>
      useAuthGate.subscribe((state, previous) => {
        if (!state.open || previous.open) return
        const here = window.location.pathname + window.location.search
        const next = state.intent === 'sell' ? '/sell' : here
        state.close()
        navigate(`/login?next=${encodeURIComponent(next)}`)
      }),
    [navigate],
  )

  return null
}

export { AuthGateRedirect }
