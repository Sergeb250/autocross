import { PortalPage } from '@/components/data/portal'
import { useAdminUsers, useReinstateUser, useSuspendUser } from '@/services/queries'
import { Directory } from '../directory'
export default function UsersPage() {
  const query = useAdminUsers(),
    suspend = useSuspendUser(),
    restore = useReinstateUser()
  return (
    <PortalPage title="admin.meta.users" queries={[query]}>
      <Directory
        rows={query.data ?? []}
        suspend={suspend.mutateAsync}
        restore={restore.mutateAsync}
      />
    </PortalPage>
  )
}
