import { adminSectionsFor, effectiveCapabilities, isStaff, type AdminSection } from '@/lib/permissions'
import { useMyAdminAccess } from '@/services/queries'
import { useAppStore } from '@/store/app-store'
import type { AdminCapability, Role } from '@/types'

export interface AdminAccess {
  role: Role
  isOwner: boolean
  /** the signed-in staff member's user id (null until known) */
  userId: string | null
  /** true once the service answered (before that, the role's defaults are assumed) */
  ready: boolean
  can: (capability: AdminCapability) => boolean
  canOpen: (section: AdminSection) => boolean
  sections: AdminSection[]
}

/**
 * What the signed-in staff member may do. Until the access service answers, the role's defaults
 * apply; then the owner's grants and revocations do. The services enforce the same rules, so this
 * only decides which actions the UI offers and which explanations it shows.
 */
export function useAdminAccess(): AdminAccess {
  const sessionRole = useAppStore((s) => s.session.role)
  const sessionUserId = useAppStore((s) => s.session.userId)
  const query = useMyAdminAccess(isStaff(sessionRole))
  const role = query.data?.role ?? sessionRole
  const capabilities = query.data?.capabilities ?? effectiveCapabilities(sessionRole)
  const sections = query.data?.sections ?? adminSectionsFor(sessionRole)
  return {
    role,
    isOwner: role === 'owner',
    userId: query.data?.userId ?? sessionUserId,
    ready: query.isSuccess,
    can: (capability) => capabilities.includes(capability),
    canOpen: (section) => sections.includes(section),
    sections,
  }
}
