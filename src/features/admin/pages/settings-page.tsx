import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'

/** Route shell registered by the lead in Phase 1. The owning workstream builds the screen here. */
export default function AdminSettingsPage() {
  const t = useT()
  usePageTitle(t('admin.meta.settings'))
  return (
    <main className="container-app py-10">
      <h1 className="text-h1">{t('admin.meta.settings')}</h1>
    </main>
  )
}
