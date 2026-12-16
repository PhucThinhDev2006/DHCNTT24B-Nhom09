import { BarChart3, History, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { useAuth } from '../../context/authContextStore'
import { PortalShell, type PortalNavItem } from '../portal/PortalShell'

const ADMIN_NAV_ITEMS: readonly PortalNavItem[] = [
  { label: 'Thống kê Doanh thu', to: '/admin', icon: BarChart3 },
  { label: 'Tài khoản & Quyền', to: '/admin/users', icon: Users },
  { label: 'Nhật ký Kiểm toán', to: '/admin/audit-logs', icon: History },
]

function getInitials(displayName: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'AD'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export interface AdminPortalShellProps {
  readonly pageTitle: string
  readonly pageSubtitle?: string
  readonly headerRight?: ReactNode
  readonly alertBanner?: ReactNode
  readonly children: ReactNode
}

export function AdminPortalShell({
  pageTitle,
  pageSubtitle,
  headerRight,
  alertBanner,
  children,
}: AdminPortalShellProps) {
  const { user } = useAuth()
  const displayName = user?.displayName?.trim() || 'Quản trị viên AgriTrace'

  return (
    <PortalShell
      portalLabel="Cổng Quản trị viên"
      organizationName="Trung tâm Điều hành Hệ thống 3 Miền — Agritrace OCOP"
      pageTitle={pageTitle}
      pageSubtitle={pageSubtitle}
      userName={displayName}
      userRoleLabel="Quản trị viên"
      userInitials={getInitials(displayName)}
      navItems={ADMIN_NAV_ITEMS}
      headerRight={headerRight}
      alertBanner={alertBanner}
    >
      {children}
    </PortalShell>
  )
}
