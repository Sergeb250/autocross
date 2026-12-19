import { PortalPage } from '@/components/data/portal'
import { useT } from '@/lib/i18n'
import { AuditTable } from '../components/audit-table'
export default function AuditLogPage() {
  const t = useT()
  return (
    <PortalPage title="admin.meta.audit" description={t('admin.audit.description')}>
      <AuditTable scope="audit" />
    </PortalPage>
  )
}
