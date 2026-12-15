import { BarChart3, History, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { PortalShell, type PortalNavItem } from '../portal/PortalShell'

const ADMIN_NAV_ITEMS: readonly PortalNavItem[] = [
  { label: 'Thống kê Doanh thu 3 miền', to: '/admin', icon: BarChart3 },
  { label: 'Quản lý Tài khoản & Quyền', to: '/admin/users', icon: Users },
  { label: 'Nhật ký Kiểm toán (AuditLog)', to: '/admin/audit-logs', icon: History },
]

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
  return (
    <PortalShell
      portalLabel="Cổng Quản trị viên"
      organizationName="Trung tâm Điều hành Hệ thống 3 Miền — Agritrace OCOP"
      pageTitle={pageTitle}
      pageSubtitle={pageSubtitle}
      userName="Lê Thanh Sơn"
      userRoleLabel="Quản trị viên (Admin)"
      userInitials="TS"
      navItems={ADMIN_NAV_ITEMS}
      headerRight={headerRight}
      alertBanner={alertBanner}
    >
      {children}
    </PortalShell>
  )
}
