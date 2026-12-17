import { apiRequest } from './client'
import type { OrderApiDto } from './ordersApi'
import type { CoopLogActivityType, CoopOrderStatus } from '../types/cooperative'

/** Matches backend AgriTrace.Domain.Enums.LogActivityType numeric values */
export const LOG_ACTIVITY_ENUM_VALUE: Record<CoopLogActivityType, number> = {
  Seeding: 1,
  Fertilizing: 2,
  PesticideApplication: 3,
  Irrigation: 4,
  Inspection: 5,
  HarvestPrep: 6,
}

/** Matches backend AgriTrace.Domain.Enums.OrderStatus numeric values */
export const ORDER_STATUS_ENUM_VALUE: Record<CoopOrderStatus, number> = {
  Pending: 0,
  Confirmed: 1,
  Packing: 2,
  Shipping: 3,
  Completed: 4,
  Cancelled: 5,
}

export interface CooperativeApiDto {
  readonly id: string
  readonly ownerUserId: string
  readonly provinceId: number
  readonly name: string
  readonly taxCode: string
  readonly address: string
  readonly status: string
  readonly rejectionReason?: string | null
  readonly createdAt: string
}

export interface CreateCooperativePayload {
  readonly provinceId: number
  readonly name: string
  readonly taxCode: string
  readonly address: string
}

export interface UpdateCooperativePayload {
  readonly provinceId: number
  readonly name: string
  readonly address: string
}

export interface CooperativeCertificationApiDto {
  readonly id: string
  readonly cooperativeId: string
  readonly certificationId: number
  readonly certificateNumber: string
  readonly issuedDate: string
  readonly expiryDate: string
  readonly evidenceUrl: string
  readonly status: string
  readonly rejectionReason?: string | null
}

export interface SubmitCertificationPayload {
  readonly certificationId: number
  readonly certificateNumber: string
  readonly issuedDate: string
  readonly expiryDate: string
  readonly evidenceUrl: string
}

export interface CoopProductApiDto {
  readonly id: string
  readonly cooperativeId: string
  readonly category: string
  readonly name: string
  readonly description: string
  readonly unit: string
  readonly basePrice: number
  readonly metadataJson?: string | null
  readonly isActive: boolean
}

export interface CreateProductPayload {
  readonly cooperativeId: string
  readonly category: string
  readonly name: string
  readonly description: string
  readonly unit: string
  readonly basePrice: number
  readonly metadataJson?: string | null
}

export interface UpdateProductPayload {
  readonly name: string
  readonly description: string
  readonly basePrice: number
  readonly metadataJson?: string | null
}

export interface HarvestBatchApiDto {
  readonly id: string
  readonly productId: string
  readonly cooperativeId: string
  readonly batchCode: string
  readonly plantingDate: string
  readonly safeHarvestDate?: string | null
  readonly harvestedAt?: string | null
  readonly expiryDate?: string | null
  readonly initialQuantity: number
  readonly availableQuantity: number
  readonly unitPrice: number
  readonly status: string
  readonly recallReason?: string | null
}

export interface CreateBatchPayload {
  readonly productId: string
  readonly batchCode: string
  readonly plantingDate: string
  readonly metadataJson?: string | null
}

export interface FarmingLogApiDto {
  readonly id: string
  readonly batchId: string
  readonly sequenceNo: number
  readonly activityType: string
  readonly description: string
  readonly materialName?: string | null
  readonly quarantineDays: number
  readonly occurredAt: string
  readonly safeDate: string
  readonly isLocked: boolean
  readonly lockedAt?: string | null
  readonly previousHash: string
  readonly currentHash: string
}

export interface CreateFarmingLogPayload {
  readonly activityType: number
  readonly description: string
  readonly materialName?: string | null
  readonly quarantineDays: number
  readonly occurredAt: string
}

export interface UpdateFarmingLogPayload {
  readonly description: string
  readonly materialName?: string | null
  readonly quarantineDays: number
}

export interface HarvestBatchPayload {
  readonly actualQuantity: number
  readonly unitPrice: number
  readonly expiryDate: string
  readonly harvestAt?: string | null
}

export interface QrStampApiDto {
  readonly id: string
  readonly batchId: string
  readonly signedPayload: string
  readonly issuedAt: string
  readonly expiresAt: string
  readonly isRevoked: boolean
  readonly revokedReason?: string | null
  readonly scanCount: number
}

export interface HarvestResultApiDto {
  readonly batch: HarvestBatchApiDto
  readonly qrStamp: QrStampApiDto
}

// --- Cooperatives & Certifications ---

export function getMyCooperativesApi(signal?: AbortSignal): Promise<readonly CooperativeApiDto[]> {
  return apiRequest<readonly CooperativeApiDto[]>('/api/cooperatives/me', {
    method: 'GET',
    auth: true,
    signal,
  })
}

export function registerCooperativeApi(
  payload: CreateCooperativePayload,
): Promise<CooperativeApiDto> {
  return apiRequest<CooperativeApiDto>('/api/cooperatives', {
    method: 'POST',
    auth: true,
    body: payload,
  })
}

export function updateCooperativeApi(
  cooperativeId: string,
  payload: UpdateCooperativePayload,
): Promise<CooperativeApiDto> {
  return apiRequest<CooperativeApiDto>(`/api/cooperatives/${encodeURIComponent(cooperativeId)}`, {
    method: 'PUT',
    auth: true,
    body: payload,
  })
}

export function getMyCertificationsApi(
  signal?: AbortSignal,
): Promise<readonly CooperativeCertificationApiDto[]> {
  return apiRequest<readonly CooperativeCertificationApiDto[]>('/api/cooperatives/me/certifications', {
    method: 'GET',
    auth: true,
    signal,
  })
}

export function submitCertificationApi(
  cooperativeId: string,
  payload: SubmitCertificationPayload,
): Promise<CooperativeCertificationApiDto> {
  return apiRequest<CooperativeCertificationApiDto>(
    `/api/cooperatives/${encodeURIComponent(cooperativeId)}/certifications`,
    {
      method: 'POST',
      auth: true,
      body: payload,
    },
  )
}

// --- Products ---

export function getMyProductsApi(signal?: AbortSignal): Promise<readonly CoopProductApiDto[]> {
  return apiRequest<readonly CoopProductApiDto[]>('/api/products/mine', {
    method: 'GET',
    auth: true,
    signal,
  })
}

export interface UploadedImageApiDto {
  readonly url: string
  readonly fileName: string
  readonly sizeBytes: number
}

export function uploadProductImageApi(file: File): Promise<UploadedImageApiDto> {
  const formData = new FormData()
  formData.append('file', file)
  return apiRequest<UploadedImageApiDto>('/api/uploads/images', {
    method: 'POST',
    auth: true,
    body: formData,
  })
}

export function createProductApi(payload: CreateProductPayload): Promise<CoopProductApiDto> {
  return apiRequest<CoopProductApiDto>('/api/products', {
    method: 'POST',
    auth: true,
    body: payload,
  })
}

export function updateProductApi(
  productId: string,
  payload: UpdateProductPayload,
): Promise<CoopProductApiDto> {
  return apiRequest<CoopProductApiDto>(`/api/products/${encodeURIComponent(productId)}`, {
    method: 'PUT',
    auth: true,
    body: payload,
  })
}

// --- Harvest Batches & Farming Logs ---

export function getMyBatchesApi(signal?: AbortSignal): Promise<readonly HarvestBatchApiDto[]> {
  return apiRequest<readonly HarvestBatchApiDto[]>('/api/batches/mine', {
    method: 'GET',
    auth: true,
    signal,
  })
}

export function createBatchApi(payload: CreateBatchPayload): Promise<HarvestBatchApiDto> {
  return apiRequest<HarvestBatchApiDto>('/api/batches', {
    method: 'POST',
    auth: true,
    body: payload,
  })
}

export function getBatchLogsApi(
  batchId: string,
  signal?: AbortSignal,
): Promise<readonly FarmingLogApiDto[]> {
  return apiRequest<readonly FarmingLogApiDto[]>(
    `/api/batches/${encodeURIComponent(batchId)}/logs`,
    {
      method: 'GET',
      auth: true,
      signal,
    },
  )
}

export function addFarmingLogApi(
  batchId: string,
  payload: CreateFarmingLogPayload,
): Promise<FarmingLogApiDto> {
  return apiRequest<FarmingLogApiDto>(`/api/batches/${encodeURIComponent(batchId)}/logs`, {
    method: 'POST',
    auth: true,
    body: payload,
  })
}

export function updateFarmingLogApi(
  batchId: string,
  logId: string,
  payload: UpdateFarmingLogPayload,
): Promise<FarmingLogApiDto> {
  return apiRequest<FarmingLogApiDto>(
    `/api/batches/${encodeURIComponent(batchId)}/logs/${encodeURIComponent(logId)}`,
    {
      method: 'PUT',
      auth: true,
      body: payload,
    },
  )
}

export function lockFarmingLogsApi(batchId: string): Promise<readonly FarmingLogApiDto[]> {
  return apiRequest<readonly FarmingLogApiDto[]>(
    `/api/batches/${encodeURIComponent(batchId)}/logs/lock`,
    {
      method: 'POST',
      auth: true,
    },
  )
}

export function harvestBatchApi(
  batchId: string,
  payload: HarvestBatchPayload,
): Promise<HarvestResultApiDto> {
  return apiRequest<HarvestResultApiDto>(
    `/api/batches/${encodeURIComponent(batchId)}/harvest`,
    {
      method: 'POST',
      auth: true,
      body: payload,
    },
  )
}

// --- Cooperative Orders ---

export function getCooperativeOrdersApi(signal?: AbortSignal): Promise<readonly OrderApiDto[]> {
  return apiRequest<readonly OrderApiDto[]>('/api/orders/cooperative', {
    method: 'GET',
    auth: true,
    signal,
  })
}

export function advanceCooperativeOrderApi(
  orderId: string,
  nextStatus: CoopOrderStatus,
): Promise<OrderApiDto> {
  return apiRequest<OrderApiDto>(`/api/orders/${encodeURIComponent(orderId)}/advance`, {
    method: 'POST',
    auth: true,
    body: { nextStatus: ORDER_STATUS_ENUM_VALUE[nextStatus] },
  })
}
