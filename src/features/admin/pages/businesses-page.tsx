import { PortalPage } from '@/components/data/portal'
import { useAdminBusinesses, useReinstateBusiness, useSuspendBusiness } from '@/services/queries'
import { Directory } from '../directory'
export default function BusinessesPage() {
  const query = useAdminBusinesses(),
    suspend = useSuspendBusiness(),
    restore = useReinstateBusiness()
  return (
    <PortalPage title="admin.meta.businesses" queries={[query]}>
      <Directory
        rows={query.data ?? []}
        suspend={suspend.mutateAsync}
        restore={restore.mutateAsync}
      />
    </PortalPage>
  )
}
