import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { adminSectionsFor } from '@/lib/permissions'
import { useAppStore } from '@/store/app-store'
import type { Role } from '@/types'
import { canRoleSee, RequireRole, SELLER_ROLES, STAFF_ROLES } from './guards'

const ROLES: Role[] = [
  'visitor',
  'buyer',
  'individual_seller',
  'dealer',
  'parts_shop',
  'moderator',
  'admin',
  'owner',
]

describe('canRoleSee', () => {
  it('opens public pages to every role', () => {
    for (const role of ROLES) {
      expect(canRoleSee(role, '/cars')).toBe(true)
      expect(canRoleSee(role, '/parts/brake-pads')).toBe(true)
    }
  })

  it('opens the dashboard to sellers only', () => {
    for (const role of ROLES)
      expect(canRoleSee(role, '/dashboard/inventory')).toBe(SELLER_ROLES.includes(role))
  })

  it('gives moderators review, plate checks, reports and verification only, admins everything but owner pages', () => {
    for (const path of [
      '/admin/review',
      '/admin/returns',
      '/admin/reports',
      '/admin/verification',
    ]) {
      expect(canRoleSee('moderator', path)).toBe(true)
    }
    for (const path of [
      '/admin',
      '/admin/users',
      '/admin/settings',
      '/admin/audit',
      '/admin/localization',
    ]) {
      expect(canRoleSee('moderator', path)).toBe(false)
      expect(canRoleSee('admin', path)).toBe(true)
    }
    for (const role of ROLES.filter((r) => !STAFF_ROLES.includes(r))) {
      expect(canRoleSee(role, '/admin/review')).toBe(false)
    }
    for (const path of [
      '/admin/access',
      '/admin/permissions',
      '/admin/sensitive-settings',
      '/admin/security-log',
    ]) {
      expect(canRoleSee('admin', path)).toBe(false)
      expect(canRoleSee('moderator', path)).toBe(false)
      expect(canRoleSee('owner', path)).toBe(true)
    }
    // sub-pages of an owner page stay owner-only
    expect(canRoleSee('admin', '/admin/access/staff')).toBe(false)
    expect(canRoleSee('admin', '/ADMIN/Permissions')).toBe(false)
    expect(canRoleSee('buyer', '/Dashboard/stock')).toBe(false)
  })

  it('agrees with the admin sections of lib/permissions', () => {
    for (const role of ['moderator', 'admin', 'owner'] as const) {
      for (const section of adminSectionsFor(role)) {
        const path = section === 'dashboard' ? '/admin' : `/admin/${section}`
        expect(canRoleSee(role, path)).toBe(true)
      }
    }
  })
})

function Here({ label }: { label: string }) {
  return <p>{`${label} at ${useLocation().pathname}`}</p>
}

function renderAt(path: string, role: Role, allow: Role[]) {
  useAppStore.getState().setSession({ role, userId: role === 'visitor' ? null : `usr-${role}` })
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="/admin/*"
          element={
            <RequireRole allow={allow}>
              <Here label="admin page" />
            </RequireRole>
          }
        />
        <Route
          path="/dashboard/*"
          element={
            <RequireRole allow={allow}>
              <p>dashboard page</p>
            </RequireRole>
          }
        />
        <Route path="/login" element={<p>login page</p>} />
        <Route path="/account" element={<p>account page</p>} />
        <Route path="/" element={<p>home page</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('RequireRole', () => {
  afterEach(() => useAppStore.getState().resetDemo())

  it('lets an allowed role through', () => {
    renderAt('/admin/review', 'moderator', STAFF_ROLES)
    expect(screen.getByText('admin page at /admin/review')).toBeInTheDocument()
  })

  it('sends a moderator away from admin-only sections to their home', () => {
    renderAt('/admin/settings', 'moderator', STAFF_ROLES)
    expect(screen.getByText('admin page at /admin/review')).toBeInTheDocument()
  })

  it('sends visitors to the login page', () => {
    renderAt('/dashboard', 'visitor', SELLER_ROLES)
    expect(screen.getByText('login page')).toBeInTheDocument()
  })

  it('sends a buyer to their account home', () => {
    renderAt('/dashboard', 'buyer', SELLER_ROLES)
    expect(screen.getByText('account page')).toBeInTheDocument()
  })
})
