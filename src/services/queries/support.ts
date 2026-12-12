import { useQuery } from '@tanstack/react-query'
import * as support from '../support'
import { useServiceMutation } from './core'

/** Static pages: image credits (/credits) and the support form (/contact). */

export function useImageCredits() {
  return useQuery({
    queryKey: ['support', 'credits'],
    queryFn: () => support.imageCredits().then((r) => r.data),
    staleTime: Infinity,
  })
}

export function useSendSupportMessage() {
  return useServiceMutation((input: support.SupportMessageInput) =>
    support.sendMessage(input).then((r) => r.data),
  )
}
