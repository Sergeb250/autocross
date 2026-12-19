import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ContactChannel, NotificationPreferences, Role } from '@/types'
import * as auth from '../auth'
import * as me from '../me'
import { useServiceMutation, useSessionScope } from './core'

/**
 * Account hooks: session, sign-in, notifications, profile, preferences and privacy.
 * Owned by the account services workstream; see core.ts for the conventions. A session change
 * already refetches every query (app/query-client.ts); mutations here invalidate as usual.
 */

// ---- session and sign-in ---------------------------------------------------------------------

export function useSession() {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['me', 'session', scope],
    queryFn: () => me.session().then((r) => r.data),
  })
}

export function useEnableSelling() {
  return useServiceMutation((input?: { phone: string; code: string }) =>
    auth.enableSelling(input).then((r) => r.data),
  )
}

export function useLoginDemo() {
  return useServiceMutation((role: Role) => auth.loginDemo(role).then((r) => r.data))
}

export function useViewAs() {
  return useServiceMutation((role: Role) => auth.viewAs(role).then((r) => r.data))
}

/** Sends the (simulated) code; no data changes, so nothing is invalidated. */
export function useRequestOtp() {
  return useMutation({ mutationFn: (phone: string) => auth.requestOtp(phone).then((r) => r.data) })
}

export function useVerifyOtp() {
  return useServiceMutation((input: auth.VerifyOtpInput) =>
    auth.verifyOtp(input).then((r) => r.data),
  )
}

/** First-run gate: checks the code and records the terms acceptance (no sign-in). */
export function useAcceptTerms() {
  return useMutation({
    mutationFn: (input: { phone: string; code: string }) =>
      auth.acceptTerms(input).then((r) => r.data),
  })
}

export function useLoginWithEmail() {
  return useServiceMutation((input: { email: string; password: string }) =>
    auth.loginWithEmail(input).then((r) => r.data),
  )
}

export function useRegister() {
  return useServiceMutation((input: auth.RegisterInput) => auth.register(input).then((r) => r.data))
}

/** Account recovery: returns a support reference; no data changes. */
export function useRecover() {
  return useMutation({
    mutationFn: (input: { phoneOrEmail: string }) => auth.recover(input).then((r) => r.data),
  })
}

export function useLogout() {
  return useServiceMutation(() => auth.logout().then((r) => r.data))
}

/**
 * "Reset demo": resets the store and the photo store, then clears the query cache (inactive
 * queries are dropped, active ones reset and refetch from the fresh seed).
 */
export function useResetDemo() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (options: { full?: boolean } | void) =>
      auth.resetDemo(options ?? {}).then((r) => r.data),
    onSuccess: async () => {
      await client.cancelQueries()
      client.getMutationCache().clear()
      client.removeQueries({ type: 'inactive' })
      await client.resetQueries()
    },
  })
}

// ---- notifications ---------------------------------------------------------------------------

/** Newest first plus the unread count; empty for visitors. */
export function useNotifications(limit = 50) {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['me', 'notifications', scope, limit],
    queryFn: () => me.notifications({ limit }).then((r) => r.data),
  })
}

/** mutate(ids) or mutate('all') */
export function useMarkNotificationsRead() {
  return useServiceMutation((ids: readonly string[] | 'all') =>
    me.markNotificationsRead(ids).then((r) => r.data),
  )
}

// ---- profile and preferences -----------------------------------------------------------------

export function useUpdateProfile() {
  return useServiceMutation((input: me.ProfileUpdate) =>
    me.updateProfile(input).then((r) => r.data),
  )
}

export function usePreferences() {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['me', 'preferences', scope],
    queryFn: () => me.preferences().then((r) => r.data),
    enabled: scope[1] !== null,
  })
}

export function useUpdatePreferences() {
  return useServiceMutation((patch: { notifications?: Partial<NotificationPreferences> }) =>
    me.updatePreferences(patch).then((r) => r.data),
  )
}

export function useRequestDeletion() {
  return useServiceMutation(() => me.requestDeletion().then((r) => r.data))
}

// ---- enquiry history and privacy -------------------------------------------------------------

export function useEnquiryHistory() {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['me', 'enquiryHistory', scope],
    queryFn: () => me.enquiryHistory().then((r) => r.data),
    enabled: scope[1] !== null,
  })
}

export function useBlockedSellers() {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['me', 'blockedSellers', scope],
    queryFn: () => me.blockedSellers().then((r) => r.data),
    enabled: scope[1] !== null,
  })
}

/** mutate({ sellerId, blocked: true | false }) — business id or individual seller's user id. */
export function useBlockSeller() {
  return useServiceMutation(
    ({ sellerId, blocked = true }: { sellerId: string; blocked?: boolean }) =>
      (blocked ? me.blockSeller(sellerId) : me.unblockSeller(sellerId)).then((r) => r.data),
  )
}

/** Individual sellers only. */
export function useSetPublicChannels() {
  return useServiceMutation((channels: readonly ContactChannel[]) =>
    me.setPublicChannels(channels).then((r) => r.data),
  )
}
