import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ErrorState } from '@/components/feedback/error-state'
import { useT } from '@/lib/i18n'
import { useSession } from '@/services/queries'
import type { CurrentUser } from '@/services/types'
import { useAppStore } from '@/store/app-store'
import { SignInPrompt } from './page-shell'
import { SettingsSkeleton } from './settings-skeleton'

/** Keep public preferences available without fetching another account's private settings. */
export function AccountSettings({
  section,
  icon,
  children,
}: {
  section: 'preferences' | 'security' | 'privacy'
  icon: LucideIcon
  children: (current: CurrentUser) => ReactNode
}) {
  const t = useT()
  const userId = useAppStore((s) => s.session.userId)
  const session = useSession()
  if (!userId)
    return (
      <SignInPrompt
        icon={icon}
        title={t(`account.${section}.visitorTitle`)}
        body={t(`account.${section}.visitorBody`)}
      />
    )
  if (session.isPending) return <SettingsSkeleton />
  const current = session.data?.current
  if (session.isError || !current || current.user.id !== userId)
    return <ErrorState onRetry={() => session.refetch()} retrying={session.isFetching} />
  return (
    <div key={userId} className="flex min-w-0 flex-col gap-8">
      {children(current)}
    </div>
  )
}
