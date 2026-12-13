import type * as React from 'react'
import { UserRoundIcon } from 'lucide-react'
import { ErrorState } from '@/components/feedback/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { useSession } from '@/services/queries'
import { useAppStore } from '@/store/app-store'
import {
  DemoSection,
  EnquiriesSection,
  HelpSection,
  RecentSection,
} from '../components/account-activity'
import { NotificationsSection, PrivacySection } from '../components/account-privacy'
import {
  AccountHeaderCard,
  LanguageSection,
  ProfileSection,
  SecuritySection,
} from '../components/account-profile'
import { AccountPageShell, SignInPrompt } from '../components/page-shell'

const SIGNED_IN_SECTIONS = [
  'profile',
  'language',
  'security',
  'notifications',
  'privacy',
  'enquiries',
  'recent',
  'help',
  'demo',
] as const
const VISITOR_SECTIONS = ['language', 'help', 'demo'] as const

type SectionId = (typeof SIGNED_IN_SECTIONS)[number]

/**
 * /account: profile, language, security, notifications, privacy, enquiry history, recently
 * viewed, help and the demo tools (View as, Reset demo). Visitors get a sign-in prompt, language,
 * help and the demo tools.
 */
export default function AccountPage() {
  const t = useT()
  usePageTitle(t('account.meta.account'))
  const role = useAppStore((s) => s.session.role)
  const session = useSession()
  const visitor = role === 'visitor'

  let content: React.ReactNode
  if (visitor) {
    content = (
      <>
        <SignInPrompt
          icon={UserRoundIcon}
          title={t('account.account.visitor.title')}
          body={t('account.account.visitor.body')}
        />
        <LanguageSection signedIn={false} />
        <HelpSection />
        <DemoSection />
      </>
    )
  } else if (session.isPending) {
    content = (
      <div role="status" aria-label={t('a11y.loadingContent')} className="flex flex-col gap-6">
        <Skeleton className="h-28 w-full rounded-card" />
        <Skeleton className="h-64 w-full rounded-card" />
        <Skeleton className="h-40 w-full rounded-card" />
      </div>
    )
  } else if (session.isError || !session.data.current) {
    content = <ErrorState onRetry={() => session.refetch()} retrying={session.isFetching} />
  } else {
    const current = session.data.current
    content = (
      <>
        <AccountHeaderCard current={current} role={role} />
        <ProfileSection key={current.user.id} current={current} />
        <LanguageSection signedIn />
        <SecuritySection current={current} />
        <NotificationsSection role={role} />
        <PrivacySection key={`privacy-${current.user.id}`} current={current} role={role} />
        <EnquiriesSection />
        <RecentSection />
        <HelpSection />
        <DemoSection />
      </>
    )
  }

  return (
    <AccountPageShell title={t('account.account.title')}>
      <div className="grid gap-8 pt-2 md:pt-0 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
        <SectionNav ids={visitor ? VISITOR_SECTIONS : SIGNED_IN_SECTIONS} />
        <div className="flex min-w-0 flex-col gap-6">{content}</div>
      </div>
    </AccountPageShell>
  )
}

/** Desktop: sticky list of anchors to the sections. */
function SectionNav({ ids }: { ids: readonly SectionId[] }) {
  const t = useT()
  return (
    <nav
      aria-label={t('account.account.sectionsLabel')}
      className="hidden lg:sticky lg:top-24 lg:block"
    >
      <ul className="flex flex-col gap-0.5 border-l border-line">
        {ids.map((id) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className="-ml-px flex h-10 items-center border-l-2 border-transparent pl-4 text-body font-semibold text-ink-2 transition-colors duration-200 ease-out hover:border-gold hover:text-ink"
            >
              {t(`account.account.nav.${id}`)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
