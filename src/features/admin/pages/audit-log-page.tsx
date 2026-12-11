import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'

/** Route shell registered by the lead in Phase 1. The owning workstream builds the screen here. */
export default function AuditLogPage() {
  const t = useT()
  usePageTitle(t('admin.meta.audit'))
  return (
    <main className="container-app py-10">
      <h1 className="text-h1">{t('admin.meta.audit')}</h1>
    </main>
  )
}
