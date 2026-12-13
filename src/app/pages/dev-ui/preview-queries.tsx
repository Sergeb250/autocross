import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import * as React from 'react'
import { useSessionScope } from '@/services/queries'
import { CAR_PRADO, PART_PADS } from './listing-fixtures'

/**
 * An isolated query client for the composite specimens: the fixture listings do not exist in the
 * services, so the favorite hearts are seeded here (Prado and the brake pads show as saved).
 * Nothing on this page touches the app-wide cache.
 */
function PreviewQueries({ children }: { children: React.ReactNode }) {
  const scope = useSessionScope()
  const [client] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: Infinity, retry: false, refetchOnWindowFocus: false },
          mutations: { retry: false },
        },
      }),
  )
  const key = ['me', 'favoriteIds', scope]
  if (client.getQueryData(key) === undefined) {
    client.setQueryData(key, [
      { listingType: 'car', listingId: CAR_PRADO.id },
      { listingType: 'part', listingId: PART_PADS.id },
    ])
  }
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}

export { PreviewQueries }
