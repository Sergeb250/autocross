import {
  ADMIN_CAPABILITIES,
  type AdminCapability,
  type AdminPermissionOverrides,
  type BusinessMemberRole,
  type ID,
  type Role,
  type SellerRole,
  type StaffRole,
} from '@/types'

/**
 * Role and ownership guards shared by the services (which enforce them like a server would) and
 * the UI (which hides what a role cannot do). The role lists mirror src/app/guards.tsx.
 */

export const SELLER_ROLE_LIST: readonly SellerRole[] = ['individual_seller', 'dealer', 'parts_shop']
export const STAFF_ROLE_LIST: readonly StaffRole[] = ['moderator', 'admin', 'owner']

export function isSeller(role: Role): role is SellerRole {
  return (SELLER_ROLE_LIST as readonly Role[]).includes(role)
}

export function isStaff(role: Role): role is StaffRole {
  return (STAFF_ROLE_LIST as readonly Role[]).includes(role)
}

export function isSignedIn(role: Role): boolean {
  return role !== 'visitor'
}

export interface ActorMembership {
  businessId: ID
  role: BusinessMemberRole
  status: 'active' | 'invited'
}

/** Who is acting: the session role, the user id and the user's business memberships. */
export interface PermissionActor {
  userId: ID | null
  role: Role
  memberships?: readonly ActorMembership[]
}

export interface OwnedListing {
  sellerUserId: ID
  businessId?: ID
}

/** Ids of the businesses the actor is an active member of. */
export function activeBusinessIds(actor: PermissionActor): ID[] {
  return (actor.memberships ?? []).filter((m) => m.status === 'active').map((m) => m.businessId)
}

export function isBusinessMember(actor: PermissionActor, businessId: ID | undefined): boolean {
  if (!businessId || actor.userId === null) return false
  return activeBusinessIds(actor).includes(businessId)
}

/** The actor is the listing's seller or an active member of its business. */
export function ownsListing(actor: PermissionActor, listing: OwnedListing): boolean {
  if (actor.userId === null) return false
  return listing.sellerUserId === actor.userId || isBusinessMember(actor, listing.businessId)
}

/** A seller edits only their own listings or their business's listings. */
export function canEditListing(actor: PermissionActor, listing: OwnedListing): boolean {
  return isSeller(actor.role) && ownsListing(actor, listing)
}

/** VIN and plate number: the owner, members of the listing's business, moderators and admins. */
export function canViewPrivateFields(actor: PermissionActor, listing: OwnedListing): boolean {
  return ownsListing(actor, listing) || isStaff(actor.role)
}

export function canModerate(role: Role): boolean {
  return isStaff(role)
}

/** Staff, and never on their own listing or a listing of a business they belong to. */
export function canApprove(actor: PermissionActor, listing: OwnedListing): boolean {
  return isStaff(actor.role) && !ownsListing(actor, listing)
}

/** Business TIN and other private business fields: members and staff. */
export function canViewBusinessPrivate(actor: PermissionActor, businessId: ID): boolean {
  return isBusinessMember(actor, businessId) || isStaff(actor.role)
}

/** Edit the business profile and invite staff: owners and managers. */
export function canManageBusiness(actor: PermissionActor, businessId: ID): boolean {
  if (actor.userId === null) return false
  return (actor.memberships ?? []).some(
    (m) =>
      m.businessId === businessId &&
      m.status === 'active' &&
      (m.role === 'owner' || m.role === 'manager'),
  )
}

export const ADMIN_SECTIONS = [
  'dashboard',
  'review',
  'returns',
  'reports',
  'verification',
  'users',
  'businesses',
  'catalogue',
  'promotions',
  'localization',
  'audit',
  'settings',
  'access',
  'permissions',
  'sensitive-settings',
  'security-log',
] as const
export type AdminSection = (typeof ADMIN_SECTIONS)[number]

/** Moderators see the review queue, plate checks, reports and verification only. */
export const MODERATOR_SECTIONS: readonly AdminSection[] = [
  'review',
  'returns',
  'reports',
  'verification',
]

/** Only the platform owner manages staff access, permissions and sensitive settings. */
export const OWNER_SECTIONS: readonly AdminSection[] = [
  'access',
  'permissions',
  'sensitive-settings',
  'security-log',
]

export function canAccessAdminSection(role: Role, section: AdminSection): boolean {
  if (role === 'owner') return true
  if (role === 'admin') return !OWNER_SECTIONS.includes(section)
  if (role === 'moderator') return MODERATOR_SECTIONS.includes(section)
  return false
}

/** Capabilities each staff role has before any owner override. The owner has every one. */
export const ROLE_CAPABILITIES: Record<StaffRole, readonly AdminCapability[]> = {
  moderator: ['listings.moderate', 'reports.resolve', 'verification.decide', 'verification.documents'],
  admin: [
    'listings.moderate',
    'reports.resolve',
    'verification.decide',
    'verification.documents',
    'users.manage',
    'businesses.manage',
    'catalogue.edit',
    'promotions.manage',
    'localization.edit',
    'settings.edit',
    'audit.view',
  ],
  owner: ADMIN_CAPABILITIES,
}

/** The role's defaults plus the owner's grants, minus the owner's revocations. */
export function effectiveCapabilities(
  role: Role,
  overrides?: AdminPermissionOverrides,
): AdminCapability[] {
  if (!isStaff(role)) return []
  if (role === 'owner') return [...ADMIN_CAPABILITIES]
  const set = new Set<AdminCapability>(ROLE_CAPABILITIES[role])
  for (const cap of overrides?.granted ?? []) set.add(cap)
  for (const cap of overrides?.revoked ?? []) set.delete(cap)
  return ADMIN_CAPABILITIES.filter((cap) => set.has(cap))
}

export function hasCapability(
  role: Role,
  capability: AdminCapability,
  overrides?: AdminPermissionOverrides,
): boolean {
  return effectiveCapabilities(role, overrides).includes(capability)
}

/** Admin sections a role can open, in sidebar order. */
export function adminSectionsFor(role: Role): AdminSection[] {
  return ADMIN_SECTIONS.filter((section) => canAccessAdminSection(role, section))
}
