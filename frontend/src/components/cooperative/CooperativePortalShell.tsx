import { useMemo, type ReactNode } from 'react'
import { BadgeCheck, LayoutDashboard, Package, Sprout, Truck } from 'lucide-react'
import { useAuth } from '../../context/authContextStore'
import { useCoopShellSummary } from '../../hooks/useCooperativePortal'
import { PortalShell, type PortalNavItem } from '../portal/PortalShell'

export interface CooperativePortalShellProps {
  readonly pageTitle: string
  readonly pageSubtitle?: string
  readonly headerRight?: ReactNode
  readonly alertBanner?: ReactNode
  readonly children: ReactNode
}

function getInitials(displayName: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'HT'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function CooperativePortalShell({
  pageTitle,
  pageSubtitle,
  headerRight,
  alertBanner,
  children,
}: CooperativePortalShellProps) {
  const { user } = useAuth()
  const { organizationName, pendingOrderCount } = useCoopShellSummary()

  const navItems = useMemo<readonly PortalNavItem[]>(
    () => [
      { label: 'Tổng quan', to: '/cooperative', icon: LayoutDashboard },
      { label: 'Quản lý Lô, Nhật ký & Tem QR', to: '/cooperative/batches', icon: Sprout },
      { label: 'Hồ sơ HTX & Chứng nhận', to: '/cooperative/profile', icon: BadgeCheck },
      { label: 'Quản lý Sản phẩm', to: '/cooperative/products', icon: Package },
      {
        label: 'Xử lý Đơn hàng',
        to: '/cooperative/orders',
        icon: Truck,
        badgeCount: pendingOrderCount > 0 ? pendingOrderCount : undefined,
      },
    ],
    [pendingOrderCount],
  )

  const displayName = user?.displayName?.trim() || 'Chủ nhiệm HTX'

  return (
    <PortalShell
      portalLabel="Cổng Hợp tác xã"
      organizationName={organizationName}
      pageTitle={pageTitle}
      pageSubtitle={pageSubtitle}
      userName={displayName}
      userRoleLabel="Chủ nhiệm HTX"
      userInitials={getInitials(displayName)}
      navItems={navItems}
      headerRight={headerRight}
      alertBanner={alertBanner}
    >
      {children}
    </PortalShell>
  )
}
