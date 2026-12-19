import { ZapIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { apiErrorKey } from '@/services/api'
import { useLoginDemo } from '@/services/queries'
import type { SessionInfo } from '@/services/types'

interface DemoLoginProps {
  /** 'seller' signs in as the demo Individual seller (Sell), 'buyer' as the demo Buyer */
  as: 'buyer' | 'seller'
  onSuccess: (session: SessionInfo) => void
  /** hide the line under the button (when the surrounding box already explains it) */
  hideHint?: boolean
  className?: string
}

/** One-tap demo login (a secondary button) with a line saying what it does. */
export function DemoLogin({ as, onSuccess, hideHint = false, className }: DemoLoginProps) {
  const t = useT()
  const login = useLoginDemo()
  const role = as === 'seller' ? 'individual_seller' : 'buyer'

  const run = () =>
    login.mutate(role, {
      onSuccess,
      onError: (error) => toast.error(t(apiErrorKey(error))),
    })

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Button
        variant="secondary"
        size="lg"
        loading={login.isPending}
        onClick={run}
        className="h-auto min-h-11 w-full py-2.5 text-center whitespace-normal"
      >
        {login.isPending ? null : <ZapIcon aria-hidden="true" />}
        {as === 'seller' ? t('account.loginSheet.demoSeller') : t('account.loginSheet.demoBuyer')}
      </Button>
      {hideHint ? null : (
        <p className="text-center text-sm text-ink-3">
          {t('account.loginSheet.demoHint', { role: t(`enums.role.${role}`).toLowerCase() })}
        </p>
      )}
    </div>
  )
}

/** "or" between two ways of signing in (Untitled divider with text). */
export function OrDivider({ className }: { className?: string }) {
  const t = useT()
  return (
    <div className={cn('flex items-center gap-2 text-sm font-medium text-ink-3', className)}>
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
      {t('account.loginSheet.or')}
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
    </div>
  )
}
