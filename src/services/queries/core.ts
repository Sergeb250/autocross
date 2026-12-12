import {
  useMutation,
  useQueryClient,
  type QueryClient,
  type UseMutationOptions,
} from '@tanstack/react-query'
import { useAppStore } from '@/store/app-store'

/**
 * Shared plumbing for the TanStack Query hooks.
 *
 * Keys: every key starts with a domain name ('cars', 'parts', 'me', 'dashboard', 'admin', …).
 * Data that depends on who is signed in also carries the session scope (role + user id), so a
 * role switch never shows the previous role's cached data.
 *
 * Consistency: the mock database is one merged object, and a single write can change several
 * screens (an enquiry shows up in the seller dashboard, an approval publishes to /cars). So every
 * mutation made with useServiceMutation invalidates all queries on success. Active queries
 * refetch in the background (data stays on screen, no skeleton flash). A session change or
 * "Reset demo" does the same (see app/query-client.ts).
 */

export type SessionScope = readonly [role: string, userId: string | null]

/** [role, userId] of the current session, for query keys of user-dependent data. */
export function useSessionScope(): SessionScope {
  const role = useAppStore((s) => s.session.role)
  const userId = useAppStore((s) => s.session.userId)
  return [role, userId] as const
}

export function invalidateAll(client: QueryClient): Promise<void> {
  return client.invalidateQueries()
}

/**
 * useMutation that invalidates every query after a successful call. Pass extra options (e.g. an
 * optimistic onMutate) as the second argument; their onSuccess runs before the invalidation.
 */
export function useServiceMutation<TData, TVariables, TContext = unknown>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options: Omit<UseMutationOptions<TData, Error, TVariables, TContext>, 'mutationFn'> = {},
) {
  const client = useQueryClient()
  return useMutation<TData, Error, TVariables, TContext>({
    ...options,
    mutationFn,
    onSuccess: async (data, variables, context, mutation) => {
      await options.onSuccess?.(data, variables, context, mutation)
      await invalidateAll(client)
    },
  })
}
