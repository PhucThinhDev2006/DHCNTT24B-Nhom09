import { apiRequest } from './client'
import type { AdminPeriodKey } from '../types/admin'

export interface AdminRegionRevenueApiDto {
  readonly region: string
  readonly gmv: number
  readonly ordersCount: number
  readonly sharePercent: number
}

export interface AdminRankingRevenueApiDto {
  readonly label: string
  readonly sublabel: string
  readonly gmv: number
  readonly sharePercent: number
}

export interface AdminCoopSettlementApiDto {
  readonly id: string
  readonly cooperativeId: string
  readonly coopName: string
  readonly province: string
  readonly region: string
  readonly completedOrders: number
  readonly gmv: number
  readonly commissionFee: number
  readonly netPayout: number
  readonly status: string
}

export interface AdminRevenueReportApiDto {
  readonly period: string
  readonly periodLabel: string
  readonly totalGmv: number
  readonly totalCommission: number
  readonly commissionRateLabel: string
  readonly completedOrders: number
  readonly activeCoopsCount: number
  readonly regions: readonly AdminRegionRevenueApiDto[]
  readonly topProvinces: readonly AdminRankingRevenueApiDto[]
  readonly topCoops: readonly AdminRankingRevenueApiDto[]
  readonly byCertification: readonly AdminRankingRevenueApiDto[]
  readonly settlements: readonly AdminCoopSettlementApiDto[]
}

export interface CommissionConfigApiDto {
  readonly premiumRatePercent: number
  readonly standardRatePercent: number
  readonly defaultRatePercent: number
  readonly updatedAt?: string | null
  readonly updatedBy?: string | null
}

export interface UpdateCommissionConfigPayload {
  readonly premiumRatePercent: number
  readonly standardRatePercent: number
  readonly defaultRatePercent: number
  readonly note?: string
}

export interface AdminUserApiDto {
  readonly id: string
  readonly fullName: string
  readonly email: string
  readonly phone: string
  readonly role: string
  readonly organizationLabel: string
  readonly isActive: boolean
  readonly joinedAt: string
}

export interface CreateStaffUserPayload {
  readonly fullName: string
  readonly email: string
  readonly phone?: string
  readonly password?: string
  readonly zoneNote?: string
}

export interface AdminAuditLogApiDto {
  readonly id: string
  readonly occurredAt: string
  readonly actorName: string
  readonly actorRole: string
  readonly action: string
  readonly entityName: string
  readonly entityId: string
  readonly oldValuesJson?: string | null
  readonly newValuesJson?: string | null
}

// --- 1. Revenue Analytics (Dapper + SQL) & Cooperative Settlement ---

export function getAdminRevenueApi(
  period: AdminPeriodKey,
  signal?: AbortSignal,
): Promise<AdminRevenueReportApiDto> {
  return apiRequest<AdminRevenueReportApiDto>(
    `/api/admin/revenue?period=${encodeURIComponent(period)}`,
    {
      method: 'GET',
      auth: true,
      signal,
    },
  )
}

export function confirmAdminSettlementApi(
  period: AdminPeriodKey,
  cooperativeId: string,
): Promise<void> {
  return apiRequest<void>('/api/admin/settlements/confirm', {
    method: 'POST',
    auth: true,
    body: { period, cooperativeId },
  })
}

export function getAdminCommissionConfigApi(
  signal?: AbortSignal,
): Promise<CommissionConfigApiDto> {
  return apiRequest<CommissionConfigApiDto>('/api/admin/commission-config', {
    method: 'GET',
    auth: true,
    signal,
  })
}

export function updateAdminCommissionConfigApi(
  payload: UpdateCommissionConfigPayload,
): Promise<CommissionConfigApiDto> {
  return apiRequest<CommissionConfigApiDto>('/api/admin/commission-config', {
    method: 'PUT',
    auth: true,
    body: payload,
  })
}

// --- 2. Users & Roles ---

export function getAdminUsersApi(signal?: AbortSignal): Promise<readonly AdminUserApiDto[]> {
  return apiRequest<readonly AdminUserApiDto[]>('/api/admin/users', {
    method: 'GET',
    auth: true,
    signal,
  })
}

export function createAdminStaffUserApi(
  payload: CreateStaffUserPayload,
): Promise<AdminUserApiDto> {
  return apiRequest<AdminUserApiDto>('/api/admin/users/staff', {
    method: 'POST',
    auth: true,
    body: payload,
  })
}

export function updateAdminUserStatusApi(
  userId: string,
  isActive: boolean,
  reason?: string,
): Promise<AdminUserApiDto> {
  return apiRequest<AdminUserApiDto>(`/api/admin/users/${encodeURIComponent(userId)}/status`, {
    method: 'PATCH',
    auth: true,
    body: { isActive, reason },
  })
}

export function updateAdminUserRoleApi(
  userId: string,
  role: 'Staff' | 'Customer',
  reason?: string,
): Promise<AdminUserApiDto> {
  return apiRequest<AdminUserApiDto>(`/api/admin/users/${encodeURIComponent(userId)}/role`, {
    method: 'PATCH',
    auth: true,
    body: { role, reason },
  })
}

// --- 3. Audit Logs ---

export function getAdminAuditLogsApi(
  signal?: AbortSignal,
): Promise<readonly AdminAuditLogApiDto[]> {
  return apiRequest<readonly AdminAuditLogApiDto[]>('/api/admin/audit-logs', {
    method: 'GET',
    auth: true,
    signal,
  })
}
