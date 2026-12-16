export type AdminPeriodKey = '2026-12' | '2026-Q4' | '2026-ALL'

export interface RegionRevenueStat {
  readonly region: 'Miền Bắc' | 'Miền Trung' | 'Miền Nam'
  readonly gmv: number
  readonly ordersCount: number
  readonly sharePercent: number
  readonly barClass: string
}

export interface RankingRevenueRow {
  readonly label: string
  readonly sublabel: string
  readonly gmv: number
  readonly sharePercent: number
}

export interface CoopSettlementRow {
  readonly id: string
  readonly cooperativeId?: string
  readonly coopName: string
  readonly province: string
  readonly region: 'Miền Bắc' | 'Miền Trung' | 'Miền Nam'
  readonly completedOrders: number
  readonly gmv: number
  readonly commissionFee: number
  readonly netPayout: number
  readonly status: 'PendingSettlement' | 'Settled'
}

export interface AdminPeriodAnalytics {
  readonly periodLabel: string
  readonly totalGmv: number
  readonly totalCommission: number
  readonly commissionRateLabel: string
  readonly completedOrders: number
  readonly activeCoopsCount: number
  readonly regions: readonly RegionRevenueStat[]
  readonly topProvinces: readonly RankingRevenueRow[]
  readonly topCoops: readonly RankingRevenueRow[]
  readonly byCertification: readonly RankingRevenueRow[]
  readonly settlements: readonly CoopSettlementRow[]
}

export type PlatformRole = 'Customer' | 'Cooperative' | 'Staff' | 'Admin'

export interface PlatformUserRecord {
  readonly id: string
  readonly fullName: string
  readonly email: string
  readonly phone: string
  readonly role: PlatformRole
  readonly organizationLabel: string
  readonly isActive: boolean
  readonly joinedAt: string
}

export type AuditActionType =
  | 'ApproveCertification'
  | 'TriggerBatchRecall'
  | 'ToggleUserActive'
  | 'UpdateUserRole'
  | 'ResolveViolation'

export interface AuditLogRecord {
  readonly id: string
  readonly occurredAt: string
  readonly actorName: string
  readonly actorRole: 'Admin' | 'Staff'
  readonly actionType: AuditActionType
  readonly actionLabel: string
  readonly targetLabel: string
  readonly oldValue: string
  readonly newValue: string
  readonly note: string
}
