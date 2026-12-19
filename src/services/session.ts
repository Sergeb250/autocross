import type { PermissionActor } from '@/lib/permissions'
import { isSeller, isStaff } from '@/lib/permissions'
import type { StatusActor } from '@/lib/status'
import { useAppStore, type SessionState } from '@/store/app-store'
import type { BusinessMember, ID, Role, User } from '@/types'
import { fail } from './api'
import { dbIndex, type Db } from './db'

/**
 * Who is calling. The session (role + user id) lives in the app store; the user record and
 * business memberships come from the merged database. Services build an Actor first and check
 * roles and ownership against it, like a server would with a session cookie.
 */

export interface Actor {
  role: Role
  /** null for visitors */
  userId: ID | null
  /** null for visitors (or when the session user no longer exists) */
  user: User | null
  /** ACTIVE business memberships of the user */
  memberships: BusinessMember[]
  /** anonymous device id (visitors' enquiries and recently viewed) */
  visitorId: string
}

export interface SignedInActor extends Actor {
  userId: ID
  user: User
}

export function getSession(): SessionState {
  return useAppStore.getState().session
}

export function getVisitorId(): string {
  return useAppStore.getState().visitorId
}

export function setSession(session: SessionState): void {
  useAppStore.getState().setSession(session)
}

export function getActor(db: Db): Actor {
  const session = getSession()
  const visitorId = getVisitorId()
  if (session.role === 'visitor' || !session.userId) {
    return { role: 'visitor', userId: null, user: null, memberships: [], visitorId }
  }
  const index = dbIndex(db)
  const user = index.userById.get(session.userId) ?? null
  const memberships = (index.membersByUser.get(session.userId) ?? []).filter(
    (m) => m.status === 'active',
  )
  return { role: session.role, userId: session.userId, user, memberships, visitorId }
}

/** Signed-in, existing and not suspended; otherwise unauthorized / forbidden. */
export function requireUser(actor: Actor): SignedInActor {
  if (actor.role === 'visitor' || !actor.userId) throw fail.unauthorized()
  if (!actor.user) throw fail.unauthorized('Your session has ended. Log in again.')
  if (actor.user.status === 'suspended') {
    throw fail.forbidden('This account is suspended.', { reason: 'suspended' })
  }
  return actor as SignedInActor
}

export function requireRole(actor: Actor, roles: readonly Role[]): SignedInActor {
  const signedIn = requireUser(actor)
  if (!roles.includes(signedIn.role)) {
    throw fail.forbidden('Your role cannot do this.', { reason: 'role', allowed: roles })
  }
  return signedIn
}

export function requireSeller(actor: Actor): SignedInActor {
  const signedIn = requireUser(actor)
  if (!isSeller(signedIn.role) || !isSeller(signedIn.user.role))
    throw fail.forbidden('Only sellers can do this.', { reason: 'role' })
  return signedIn
}

export function requireStaff(actor: Actor): SignedInActor {
  const signedIn = requireUser(actor)
  if (!isStaff(signedIn.role) || !isStaff(signedIn.user.role))
    throw fail.forbidden('Only moderators and admins can do this.', { reason: 'role' })
  return signedIn
}

/** For lib/permissions. */
export function permissionActor(actor: Actor): PermissionActor {
  return {
    userId: actor.userId,
    role: actor.role,
    memberships: actor.memberships.map((m) => ({
      businessId: m.businessId,
      role: m.role,
      status: m.status,
    })),
  }
}

/** For lib/status (canTransition / applyTransition). */
export function statusActor(actor: SignedInActor): StatusActor {
  return {
    kind: 'user',
    userId: actor.userId,
    role: actor.role,
    businessIds: actor.memberships.map((m) => m.businessId),
  }
}
