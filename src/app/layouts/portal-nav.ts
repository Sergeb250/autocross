import {
  BadgeCheckIcon,
  Building2Icon,
  ChartLineIcon,
  ClipboardCheckIcon,
  FlagIcon,
  LanguagesIcon,
  LayoutDashboardIcon,
  LibraryIcon,
  MegaphoneIcon,
  MessageSquareIcon,
  PackageIcon,
  ScrollTextIcon,
  SettingsIcon,
  StoreIcon,
  UsersIcon,
} from 'lucide-react'
import type { PortalNavItem } from '@/components/shell/portal-shell'

/**
 * Sidebar links of the two portals (BRIEF §9). countKey names the badge a later wiring fills
 * through PortalShell's `counts` prop.
 */
export const DASHBOARD_NAV: PortalNavItem[] = [
  { to: '/dashboard', label: 'shell.dashboardNav.overview', icon: LayoutDashboardIcon, end: true },
  {
    to: '/dashboard/inventory',
    label: 'shell.dashboardNav.inventory',
    icon: PackageIcon,
    countKey: 'inventory',
  },
  {
    to: '/dashboard/enquiries',
    label: 'shell.dashboardNav.enquiries',
    icon: MessageSquareIcon,
    countKey: 'enquiries',
  },
  { to: '/dashboard/performance', label: 'shell.dashboardNav.performance', icon: ChartLineIcon },
  { to: '/dashboard/business', label: 'shell.dashboardNav.business', icon: StoreIcon },
  { to: '/dashboard/team', label: 'shell.dashboardNav.team', icon: UsersIcon },
  {
    to: '/dashboard/verification',
    label: 'shell.dashboardNav.verification',
    icon: BadgeCheckIcon,
  },
]

export const ADMIN_NAV: PortalNavItem[] = [
  { to: '/admin', label: 'shell.adminNav.dashboard', icon: LayoutDashboardIcon, end: true },
  { to: '/admin/review', label: 'shell.adminNav.review', icon: ClipboardCheckIcon, countKey: 'review' },
  { to: '/admin/reports', label: 'shell.adminNav.reports', icon: FlagIcon, countKey: 'reports' },
  {
    to: '/admin/verification',
    label: 'shell.adminNav.verification',
    icon: BadgeCheckIcon,
    countKey: 'verification',
  },
  { to: '/admin/users', label: 'shell.adminNav.users', icon: UsersIcon },
  { to: '/admin/businesses', label: 'shell.adminNav.businesses', icon: Building2Icon },
  { to: '/admin/catalogue', label: 'shell.adminNav.catalogue', icon: LibraryIcon },
  {
    to: '/admin/promotions',
    label: 'shell.adminNav.promotions',
    icon: MegaphoneIcon,
    countKey: 'promotions',
  },
  { to: '/admin/localization', label: 'shell.adminNav.localization', icon: LanguagesIcon },
  { to: '/admin/audit', label: 'shell.adminNav.audit', icon: ScrollTextIcon },
  { to: '/admin/settings', label: 'shell.adminNav.settings', icon: SettingsIcon },
]
