import { LogInIcon } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { useAuthGate, type AuthIntent } from '@/components/auth/auth-gate'
import { FeaturedIcon } from '@/components/data'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { isSeller } from '@/lib/permissions'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { useLoginDemo, useVerifyOtp } from '@/services/queries'
import type { SessionInfo } from '@/services/types'
import { LINK_HIT_AREA } from '../lib/styles'
import { useIsDesktop } from '../lib/use-media-query'
import { DemoLogin, OrDivider } from './demo-login'
import { PhoneOtpForm } from './phone-otp-form'

/**
 * Login sheet for the auth gate (BRIEF §9): favorites, saved searches, reports and selling open it
 * for visitors through useRequireAuth(). An Untitled modal from 768px, a bottom sheet below.
 * Phone + OTP (demo code shown) or a one-tap demo login: Buyer, or Individual seller for the
 * 'sell' intent. On success it calls complete(), which runs the action that asked for the login.
 *
 * Render it once (public layout): <LoginSheet />. It takes no props; it reads useAuthGate.
 */
export default function LoginSheet() {
  const t = useT()
  const open = useAuthGate((s) => s.open)
  const intent = useAuthGate((s) => s.intent)
  const close = useAuthGate((s) => s.close)
  const isDesktop = useIsDesktop()

  const onOpenChange = (next: boolean) => {
    if (!next) close()
  }
  const title = t('auth.loginTitle')
  const description = t(`auth.loginBody.${intent}`)

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[27.5rem]">
          <DialogHeader className="gap-1">
            <FeaturedIcon icon={LogInIcon} theme="modern" size="lg" className="mb-3" />
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          {open ? <LoginSheetBody intent={intent} /> : null}
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} repositionInputs={false}>
      <DrawerContent>
        <DrawerHeader className="items-center gap-1 pt-5">
          <FeaturedIcon icon={LogInIcon} theme="modern" size="lg" className="mb-3" />
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </DrawerHeader>
        <DrawerBody className="pt-2 pb-6">
          {open ? <LoginSheetBody intent={intent} /> : null}
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  )
}

function LoginSheetBody({ intent }: { intent: AuthIntent }) {
  const t = useT()
  const navigate = useNavigate()
  const location = useLocation()
  const close = useAuthGate((s) => s.close)
  const complete = useAuthGate((s) => s.complete)
  const verifyOtp = useVerifyOtp()
  const loginDemo = useLoginDemo()
  const wantsSeller = intent === 'sell'

  const finish = (session: SessionInfo) => {
    const name = session.current?.user.name
    if (name) toast(t('auth.loggedInAs', { name }))
    complete()
  }

  const verify = async (input: { phone: string; code: string }) => {
    let session: SessionInfo = await verifyOtp.mutateAsync(input)
    // Selling needs a seller role: the demo switches the new session to the Individual seller.
    if (wantsSeller && !isSeller(session.role)) {
      session = await loginDemo.mutateAsync('individual_seller')
    }
    finish(session)
  }

  const goTo = (path: string) => {
    const next = wantsSeller ? '/sell' : location.pathname + location.search
    close()
    navigate(`${path}?next=${encodeURIComponent(next)}`)
  }

  return (
    <div className="flex flex-col gap-6">
      <PhoneOtpForm autoFocus submitLabel={t('auth.verify')} onVerify={verify} />
      <OrDivider />
      <DemoLogin as={wantsSeller ? 'seller' : 'buyer'} onSuccess={finish} />
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-line pt-5">
        <Button variant="link" className={cn('font-semibold', LINK_HIT_AREA)} onClick={() => goTo('/login')}>
          {t('account.loginSheet.otherWays')}
        </Button>
        <span aria-hidden="true" className="text-gray-300">
          ·
        </span>
        <Button variant="link" className={cn('font-semibold', LINK_HIT_AREA)} onClick={() => goTo('/register')}>
          {t('account.loginSheet.createAccount')}
        </Button>
      </div>
    </div>
  )
}
