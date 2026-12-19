import { PortalPage } from '@/components/data/portal'
import { useT } from '@/lib/i18n'
import { AuditTable } from '../components/audit-table'
export default function SecurityLogPage() {
  const t = useT()
  return (
    <PortalPage title="admin.meta.securityLog" description={t('admin.security.description')}>
      <AuditTable scope="security" />
    </PortalPage>
  )
}
