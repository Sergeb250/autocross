import { QueryClient } from '@tanstack/react-query'

export function createQueryClient(): QueryClient {
  const isTest = import.meta.env.MODE === 'test'
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: isTest ? false : 1,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: false,
      },
    },
  })
}

/** Single app-wide client (also used by "Reset demo" to clear cached data). */
export const queryClient = createQueryClient()
