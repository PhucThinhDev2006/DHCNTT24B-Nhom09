import { useMemo, type ReactNode } from 'react'
import { ShieldAlert, ShieldCheck, Siren } from 'lucide-react'
import { useAuth } from '../../context/authContextStore'
import { useStaffShellSummary } from '../../hooks/useStaffPortal'
import { PortalShell, type PortalNavItem } from '../portal/PortalShell'

export interface StaffPortalShellProps {
  readonly pageTitle: string
  readonly pageSubtitle?: string
  readonly headerRight?: ReactNode
  readonly alertBanner?: ReactNode
  readonly children: ReactNode
}

function getInitials(displayName: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'NV'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function StaffPortalShell({
  pageTitle,
  pageSubtitle,
  headerRight,
  alertBanner,
  children,
}: StaffPortalShellProps) {
  const { user } = useAuth()
  const { pendingVerificationsCount, openReportsCount } = useStaffShellSummary()

  const navItems = useMemo<readonly PortalNavItem[]>(
    () => [
      {
        label: 'Thẩm định HTX & Chứng nhận',
        to: '/staff/verifications',
        icon: ShieldCheck,
        badgeCount: pendingVerificationsCount > 0 ? pendingVerificationsCount : undefined,
      },
      {
        label: 'Xử lý Báo cáo',
        to: '/staff/reports',
        icon: ShieldAlert,
        badgeCount: openReportsCount > 0 ? openReportsCount : undefined,
      },
      {
        label: 'Thu hồi lô khẩn cấp',
        to: '/staff/recalls',
        icon: Siren,
      },
    ],
    [openReportsCount, pendingVerificationsCount],
  )

  const displayName = user?.displayName?.trim() || 'Nhân viên Kiểm định'
  const roleLabel = user?.role === 'Admin' ? 'Quản trị viên' : 'Nhân viên Kiểm định'

  return (
    <PortalShell
      portalLabel="Cổng Nhân viên Kiểm định"
      organizationName="Ban Kiểm định Chất lượng & Truy xuất — Agritrace OCOP"
      pageTitle={pageTitle}
      pageSubtitle={pageSubtitle}
      userName={displayName}
      userRoleLabel={roleLabel}
      userInitials={getInitials(displayName)}
      navItems={navItems}
      headerRight={headerRight}
      alertBanner={alertBanner}
    >
      {children}
    </PortalShell>
  )
}
