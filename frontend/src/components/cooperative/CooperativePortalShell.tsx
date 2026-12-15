import { BadgeCheck, LayoutDashboard, Package, Sprout, Truck } from 'lucide-react'
import type { ReactNode } from 'react'
import { INITIAL_COOP_ORDERS, INITIAL_COOP_PROFILE } from '../../data/cooperativeData'
import { PortalShell, type PortalNavItem } from '../portal/PortalShell'

const PENDING_ORDER_COUNT = INITIAL_COOP_ORDERS.filter(
  (order) => order.status === 'Pending' || order.status === 'Confirmed',
).length

const COOPERATIVE_NAV_ITEMS: readonly PortalNavItem[] = [
  { label: 'Tổng quan HTX', to: '/cooperative', icon: LayoutDashboard },
  { label: 'Quản lý Lô, Nhật ký & Tem QR', to: '/cooperative/batches', icon: Sprout },
  { label: 'Hồ sơ HTX & Chứng nhận', to: '/cooperative/profile', icon: BadgeCheck },
  { label: 'Quản lý Sản phẩm', to: '/cooperative/products', icon: Package },
  {
    label: 'Xử lý Đơn hàng HTX',
    to: '/cooperative/orders',
    icon: Truck,
    badgeCount: PENDING_ORDER_COUNT,
  },
]

export interface CooperativePortalShellProps {
  readonly pageTitle: string
  readonly pageSubtitle?: string
  readonly headerRight?: ReactNode
  readonly alertBanner?: ReactNode
  readonly children: ReactNode
}

export function CooperativePortalShell({
  pageTitle,
  pageSubtitle,
  headerRight,
  alertBanner,
  children,
}: CooperativePortalShellProps) {
  return (
    <PortalShell
      portalLabel="Cổng Hợp tác xã"
      organizationName={`${INITIAL_COOP_PROFILE.name} · ${INITIAL_COOP_PROFILE.province}`}
      pageTitle={pageTitle}
      pageSubtitle={pageSubtitle}
      userName={INITIAL_COOP_PROFILE.representative}
      userRoleLabel="Chủ nhiệm HTX"
      userInitials="NM"
      navItems={COOPERATIVE_NAV_ITEMS}
      headerRight={headerRight}
      alertBanner={alertBanner}
    >
      {children}
    </PortalShell>
  )
}
