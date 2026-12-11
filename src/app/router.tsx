import type { ComponentType } from 'react'
import { createBrowserRouter, type RouteObject } from 'react-router'
import { HydrateFallback } from './hydrate-fallback'
import PublicLayout from './layouts/public-layout'
import RootLayout from './layouts/root-layout'
import type { RouteHandle } from './route-handle'
import { RouteErrorBoundary } from './route-error-boundary'

type PageModule = { default: ComponentType }

/** Lazy route module: each page is its own chunk under src/features/<workstream>/pages. */
const page = (load: () => Promise<PageModule>) => async () => ({ Component: (await load()).default })

const detail: RouteHandle = { hideBottomNav: true }
const wizard: RouteHandle = { hideBottomNav: true, hideFooter: true }

const publicRoutes: RouteObject[] = [
  // A. Discovery
  { index: true, lazy: page(() => import('@/features/discovery/pages/home-page')) },
  { path: 'cars', lazy: page(() => import('@/features/discovery/pages/cars-page')) },
  {
    path: 'cars/:slug',
    handle: detail,
    lazy: page(() => import('@/features/discovery/pages/car-detail-page')),
  },
  {
    path: 'showroom',
    handle: detail,
    lazy: page(() => import('@/features/discovery/pages/showroom-page')),
  },

  // B. Parts and sellers
  { path: 'parts', lazy: page(() => import('@/features/parts/pages/parts-page')) },
  {
    path: 'parts/:slug',
    handle: detail,
    lazy: page(() => import('@/features/parts/pages/part-detail-page')),
  },
  { path: 'sellers/:slug', lazy: page(() => import('@/features/parts/pages/seller-page')) },

  // C. Account
  { path: 'favorites', lazy: page(() => import('@/features/account/pages/favorites-page')) },
  {
    path: 'saved-searches',
    lazy: page(() => import('@/features/account/pages/saved-searches-page')),
  },
  { path: 'account', lazy: page(() => import('@/features/account/pages/account-page')) },
  {
    path: 'login',
    handle: wizard,
    lazy: page(() => import('@/features/account/pages/login-page')),
  },
  {
    path: 'register',
    handle: wizard,
    lazy: page(() => import('@/features/account/pages/register-page')),
  },
  {
    path: 'recover',
    handle: wizard,
    lazy: page(() => import('@/features/account/pages/recover-page')),
  },

  // D. Sell
  { path: 'sell', lazy: page(() => import('@/features/sell/pages/sell-page')) },
  {
    path: 'sell/car',
    handle: wizard,
    lazy: page(() => import('@/features/sell/pages/sell-car-page')),
  },
  {
    path: 'sell/car/:id/edit',
    handle: wizard,
    lazy: page(() => import('@/features/sell/pages/sell-car-page')),
  },
  {
    path: 'sell/part',
    handle: wizard,
    lazy: page(() => import('@/features/sell/pages/sell-part-page')),
  },
  {
    path: 'sell/part/:id/edit',
    handle: wizard,
    lazy: page(() => import('@/features/sell/pages/sell-part-page')),
  },

  // Lead: static pages, credits, 404
  { path: 'about', lazy: page(() => import('./pages/about-page')) },
  { path: 'contact', lazy: page(() => import('./pages/contact-page')) },
  { path: 'help', lazy: page(() => import('./pages/help-page')) },
  { path: 'safety', lazy: page(() => import('./pages/safety-page')) },
  { path: 'terms', lazy: page(() => import('./pages/terms-page')) },
  { path: 'privacy', lazy: page(() => import('./pages/privacy-page')) },
  { path: 'credits', lazy: page(() => import('./pages/credits-page')) },
  ...(import.meta.env.DEV
    ? [{ path: 'dev/ui', lazy: page(() => import('./pages/dev-ui-page')) }]
    : []),
  { path: '*', lazy: page(() => import('./pages/not-found-page')) },
]

// E. Seller dashboard (Individual seller, Dealer, Parts shop)
const dashboardRoutes: RouteObject[] = [
  { index: true, lazy: page(() => import('@/features/dashboard/pages/overview-page')) },
  { path: 'inventory', lazy: page(() => import('@/features/dashboard/pages/inventory-page')) },
  { path: 'enquiries', lazy: page(() => import('@/features/dashboard/pages/enquiries-page')) },
  {
    path: 'performance',
    lazy: page(() => import('@/features/dashboard/pages/performance-page')),
  },
  {
    path: 'business',
    lazy: page(() => import('@/features/dashboard/pages/business-profile-page')),
  },
  { path: 'team', lazy: page(() => import('@/features/dashboard/pages/team-page')) },
  {
    path: 'verification',
    lazy: page(() => import('@/features/dashboard/pages/verification-page')),
  },
]

// F. Admin (Moderator: review, reports, verification; Admin: everything)
const adminRoutes: RouteObject[] = [
  { index: true, lazy: page(() => import('@/features/admin/pages/admin-dashboard-page')) },
  { path: 'review', lazy: page(() => import('@/features/admin/pages/review-queue-page')) },
  { path: 'reports', lazy: page(() => import('@/features/admin/pages/reports-page')) },
  { path: 'verification', lazy: page(() => import('@/features/admin/pages/verification-page')) },
  { path: 'users', lazy: page(() => import('@/features/admin/pages/users-page')) },
  { path: 'businesses', lazy: page(() => import('@/features/admin/pages/businesses-page')) },
  { path: 'catalogue', lazy: page(() => import('@/features/admin/pages/catalogue-page')) },
  { path: 'promotions', lazy: page(() => import('@/features/admin/pages/promotions-page')) },
  {
    path: 'localization',
    lazy: page(() => import('@/features/admin/pages/localization-page')),
  },
  { path: 'audit', lazy: page(() => import('@/features/admin/pages/audit-log-page')) },
  { path: 'settings', lazy: page(() => import('@/features/admin/pages/settings-page')) },
]

export const routes: RouteObject[] = [
  {
    Component: RootLayout,
    ErrorBoundary: RouteErrorBoundary,
    HydrateFallback,
    children: [
      {
        path: 'dashboard',
        handle: { hideFooter: true, hideBottomNav: true } satisfies RouteHandle,
        lazy: page(() => import('./layouts/dashboard-layout')),
        children: dashboardRoutes,
      },
      {
        path: 'admin',
        handle: { hideFooter: true, hideBottomNav: true } satisfies RouteHandle,
        lazy: page(() => import('./layouts/admin-layout')),
        children: adminRoutes,
      },
      {
        Component: PublicLayout,
        ErrorBoundary: RouteErrorBoundary,
        children: publicRoutes,
      },
    ],
  },
]

export function createAppRouter() {
  return createBrowserRouter(routes)
}
