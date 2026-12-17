import { apiRequest } from './client'

export interface StaffCooperativeApiDto {
  readonly id: string
  readonly name: string
  readonly taxCode: string
  readonly address: string
  readonly provinceName: string
  readonly regionName: string
  readonly ownerDisplayName: string
  readonly status: string
  readonly rejectionReason?: string | null
  readonly createdAt: string
}

export interface StaffCertificationApiDto {
  readonly id: string
  readonly cooperativeId: string
  readonly cooperativeName: string
  readonly provinceName: string
  readonly certificationId: number
  readonly certificationName: string
  readonly certificateNumber: string
  readonly issuedDate: string
  readonly expiryDate: string
  readonly evidenceUrl: string
  readonly status: string
  readonly rejectionReason?: string | null
}

export interface ReviewDecisionPayload {
  readonly approve: boolean
  readonly reason?: string | null
}

export interface StaffViolationReportApiDto {
  readonly id: string
  readonly reportCode: string
  readonly productId?: string | null
  readonly productName: string
  readonly isProductSuspended: boolean
  readonly batchId?: string | null
  readonly batchCode: string
  readonly cooperativeName: string
  readonly provinceName: string
  readonly reporterName: string
  readonly reporterRole: string
  readonly reason: string
  readonly status: string
  readonly resolutionNote?: string | null
  readonly createdAt: string
  readonly handledAt?: string | null
}

export interface AffectedOrderApiDto {
  readonly orderId: string
  readonly orderCode: string
  readonly customerName: string
  readonly customerEmail: string
  readonly quantity: number
  readonly unit: string
  readonly orderStatus: string
  readonly notified: boolean
}

export interface StaffRecallBatchApiDto {
  readonly batchId: string
  readonly batchCode: string
  readonly productId: string
  readonly productName: string
  readonly unit: string
  readonly cooperativeName: string
  readonly regionName: string
  readonly provinceName: string
  readonly harvestedAt?: string | null
  readonly expiryDate?: string | null
  readonly initialQuantity: number
  readonly availableQuantity: number
  readonly status: string
  readonly isRecalled: boolean
  readonly recallReason?: string | null
  readonly affectedOrders: readonly AffectedOrderApiDto[]
}

// --- 1. Verifications ---

export function getStaffCooperativesApi(
  signal?: AbortSignal,
): Promise<readonly StaffCooperativeApiDto[]> {
  return apiRequest<readonly StaffCooperativeApiDto[]>('/api/staff/cooperatives', {
    method: 'GET',
    auth: true,
    signal,
  })
}

export function getStaffCertificationsApi(
  signal?: AbortSignal,
): Promise<readonly StaffCertificationApiDto[]> {
  return apiRequest<readonly StaffCertificationApiDto[]>('/api/staff/certifications', {
    method: 'GET',
    auth: true,
    signal,
  })
}

export function reviewCooperativeApi(
  cooperativeId: string,
  payload: ReviewDecisionPayload,
): Promise<{ readonly id: string; readonly status: string; readonly rejectionReason?: string | null }> {
  return apiRequest(`/api/cooperatives/${encodeURIComponent(cooperativeId)}/review`, {
    method: 'POST',
    auth: true,
    body: payload,
  })
}

export function reviewCertificationApi(
  certId: string,
  payload: ReviewDecisionPayload,
): Promise<{ readonly id: string; readonly status: string; readonly rejectionReason?: string | null }> {
  return apiRequest(`/api/cooperatives/certifications/${encodeURIComponent(certId)}/review`, {
    method: 'POST',
    auth: true,
    body: payload,
  })
}

// --- 2. Violation Reports & Product Suspension ---

export function getStaffReportsApi(
  signal?: AbortSignal,
): Promise<readonly StaffViolationReportApiDto[]> {
  return apiRequest<readonly StaffViolationReportApiDto[]>('/api/staff/reports', {
    method: 'GET',
    auth: true,
    signal,
  })
}

export function resolveStaffReportApi(
  reportId: string,
  resolutionNote: string,
): Promise<StaffViolationReportApiDto> {
  return apiRequest<StaffViolationReportApiDto>(
    `/api/staff/reports/${encodeURIComponent(reportId)}/resolve`,
    {
      method: 'POST',
      auth: true,
      body: { resolutionNote },
    },
  )
}

export function dismissStaffReportApi(
  reportId: string,
  resolutionNote: string,
): Promise<StaffViolationReportApiDto> {
  return apiRequest<StaffViolationReportApiDto>(
    `/api/staff/reports/${encodeURIComponent(reportId)}/dismiss`,
    {
      method: 'POST',
      auth: true,
      body: { resolutionNote },
    },
  )
}

export function suspendStaffProductApi(
  productId: string,
): Promise<{ readonly productId: string; readonly isActive: boolean }> {
  return apiRequest(`/api/staff/products/${encodeURIComponent(productId)}/suspend`, {
    method: 'POST',
    auth: true,
  })
}

export function activateStaffProductApi(
  productId: string,
): Promise<{ readonly productId: string; readonly isActive: boolean }> {
  return apiRequest(`/api/staff/products/${encodeURIComponent(productId)}/activate`, {
    method: 'POST',
    auth: true,
  })
}

// --- 3. Batch Recall ---

export function getStaffBatchesApi(
  search?: string,
  signal?: AbortSignal,
): Promise<readonly StaffRecallBatchApiDto[]> {
  const qs = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''
  return apiRequest<readonly StaffRecallBatchApiDto[]>(`/api/staff/batches${qs}`, {
    method: 'GET',
    auth: true,
    signal,
  })
}

export function recallBatchApi(
  batchId: string,
  reason: string,
): Promise<StaffRecallBatchApiDto> {
  return apiRequest<StaffRecallBatchApiDto>(
    `/api/batches/${encodeURIComponent(batchId)}/recall`,
    {
      method: 'POST',
      auth: true,
      body: { reason },
    },
  )
}
