import { ShieldAlert, ShieldCheck, Siren } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  INITIAL_PENDING_CERTS,
  INITIAL_PENDING_COOPS,
  INITIAL_VIOLATION_REPORTS,
} from '../../data/staffData'
import { PortalShell, type PortalNavItem } from '../portal/PortalShell'

const PENDING_VERIFICATION_COUNT =
  INITIAL_PENDING_COOPS.filter((item) => item.status === 'Pending').length +
  INITIAL_PENDING_CERTS.filter((item) => item.status === 'Pending').length

const OPEN_REPORT_COUNT = INITIAL_VIOLATION_REPORTS.filter((item) => item.status === 'Open').length

const STAFF_NAV_ITEMS: readonly PortalNavItem[] = [
  {
    label: 'Thẩm định HTX & Chứng nhận',
    to: '/staff/verifications',
    icon: ShieldCheck,
    badgeCount: PENDING_VERIFICATION_COUNT,
  },
  {
    label: 'Xử lý Báo cáo vi phạm',
    to: '/staff/reports',
    icon: ShieldAlert,
    badgeCount: OPEN_REPORT_COUNT,
  },
  {
    label: 'Thu hồi lô khẩn cấp (Batch Recall)',
    to: '/staff/recalls',
    icon: Siren,
  },
]

export interface StaffPortalShellProps {
  readonly pageTitle: string
  readonly pageSubtitle?: string
  readonly headerRight?: ReactNode
  readonly alertBanner?: ReactNode
  readonly children: ReactNode
}

export function StaffPortalShell({
  pageTitle,
  pageSubtitle,
  headerRight,
  alertBanner,
  children,
}: StaffPortalShellProps) {
  return (
    <PortalShell
      portalLabel="Cổng Nhân viên Kiểm định"
      organizationName="Ban Kiểm định Chất lượng & Truy xuất — Agritrace OCOP"
      pageTitle={pageTitle}
      pageSubtitle={pageSubtitle}
      userName="Trần Minh Quang"
      userRoleLabel="Nhân viên Kiểm định"
      userInitials="MQ"
      navItems={STAFF_NAV_ITEMS}
      headerRight={headerRight}
      alertBanner={alertBanner}
    >
      {children}
    </PortalShell>
  )
}
