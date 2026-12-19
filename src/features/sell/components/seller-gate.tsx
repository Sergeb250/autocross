import type * as React from 'react'
import { LogIn, ShieldAlert, Store } from 'lucide-react'
import { useRequireAuth } from '@/components/auth/auth-gate'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { isSeller, isStaff } from '@/lib/permissions'
import { PhoneOtpForm } from '@/features/account/components/phone-otp-form'
import { formatPhone } from '@/lib/contact'
import { apiErrorKey } from '@/services/api'
import { useEnableSelling, useSession } from '@/services/queries'
import { useAppStore } from '@/store/app-store'

/**
 * Selling needs a seller session. Visitors get the login sheet ('sell' intent logs in as the demo
 * individual seller); buyers enable selling on their own account; staff cannot list.
 */
export function SellerGate({ children }: { children: React.ReactNode }) {
  const t = useT()
  const role = useAppStore((s) => s.session.role)
  const requireAuth = useRequireAuth()

  if (isSeller(role)) return <>{children}</>

  let icon = <LogIn aria-hidden className="size-5" strokeWidth={1.75} />
  let title = t('sell.hub.login.title')
  let body = t('sell.hub.login.body')
  let action: React.ReactNode = (
    <Button size="lg" onClick={() => requireAuth('sell', () => undefined)}>
      {t('sell.hub.login.cta')}
    </Button>
  )
  if (role === 'buyer') {
    icon = <Store aria-hidden className="size-5" strokeWidth={1.75} />
    title = t('sell.hub.buyer.title')
    body = t('sell.hub.buyer.body')
    action = <EnableSelling />
  } else if (isStaff(role)) {
    icon = <ShieldAlert aria-hidden className="size-5" strokeWidth={1.75} />
    title = t('sell.hub.title')
    body = t('sell.hub.staff')
    action = null
  }

  return (
    <main id="main" className="container-app max-w-[640px] py-12 md:py-20">
      <div className="rounded-sheet border border-line bg-surface p-6 text-center shadow-card md:p-10">
        <span className="mx-auto grid size-12 place-items-center rounded-full border border-gold bg-surface text-gold-ink">
          {icon}
        </span>
        <h1 className="mt-4 text-h2 text-ink">{title}</h1>
        <p className="mx-auto mt-2 max-w-[44ch] text-body text-ink-2">{body}</p>
        {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
      </div>
    </main>
  )
}

function EnableSelling() {
  const session = useSession(),
    enable = useEnableSelling(),
    t = useT()
  const phone = session.data?.current?.user.phone
  if (session.isPending) return <p>{t('common.loading')}</p>
  if (session.isError) return <Button onClick={() => session.refetch()}>{t('common.retry')}</Button>
  if (!phone)
    return (
      <div className="w-full text-start">
        <PhoneOtpForm
          submitLabel={t('sell.hub.buyer.cta')}
          onVerify={async (contact) => {
            await enable.mutateAsync(contact)
          }}
        />
      </div>
    )
  return (
    <div className="space-y-4">
      <p className="font-semibold">{formatPhone(phone)}</p>
      <Button size="lg" loading={enable.isPending} onClick={() => enable.mutate(undefined)}>
        {t('sell.hub.buyer.cta')}
      </Button>
      {enable.isError && (
        <p role="alert" className="text-small">
          {t(apiErrorKey(enable.error))}
        </p>
      )}
    </div>
  )
}
