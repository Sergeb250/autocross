import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'

/** Route shell registered by the lead in Phase 1. The owning workstream builds the screen here. */
export default function RecoverPage() {
  const t = useT()
  usePageTitle(t('account.meta.recover'))
  return (
    <main className="container-app py-10">
      <h1 className="text-h1">{t('account.meta.recover')}</h1>
    </main>
  )
}
