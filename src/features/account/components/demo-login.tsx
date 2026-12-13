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
  className?: string
}

/** One-tap demo login with a line saying what it does. */
export function DemoLogin({ as, onSuccess, className }: DemoLoginProps) {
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
        className="w-full"
      >
        {login.isPending ? null : (
          <ZapIcon strokeWidth={1.75} aria-hidden="true" className="text-gold-ink" />
        )}
        {as === 'seller' ? t('account.loginSheet.demoSeller') : t('account.loginSheet.demoBuyer')}
      </Button>
      <p className="text-center text-small text-muted">
        {t('account.loginSheet.demoHint', { role: t(`enums.role.${role}`).toLowerCase() })}
      </p>
    </div>
  )
}

/** "or" between two ways of signing in. */
export function OrDivider({ className }: { className?: string }) {
  const t = useT()
  return (
    <div className={cn('flex items-center gap-3 text-small text-muted', className)}>
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
      {t('account.loginSheet.or')}
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
    </div>
  )
}
