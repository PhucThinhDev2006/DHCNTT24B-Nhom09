import { apiRequest } from './client'

export interface PublicFarmingLogApiDto {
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

export interface PublicTraceApiDto {
  readonly batchCode: string
  readonly productName: string
  readonly productCategory: string
  readonly unit: string
  readonly cooperativeName: string
  readonly provinceName: string
  readonly regionName: string
  readonly validCertifications: readonly string[]
  readonly plantingDate: string
  readonly safeHarvestDate?: string | null
  readonly harvestedAt?: string | null
  readonly expiryDate?: string | null
  readonly status: string
  readonly isSignatureValid: boolean
  readonly isExpired: boolean
  readonly isRecalled: boolean
  readonly recallReason?: string | null
  readonly isHashChainIntact: boolean
  readonly scanCount: number
  readonly logs: readonly PublicFarmingLogApiDto[]
}

export function tracePublicApi(token: string, signal?: AbortSignal): Promise<PublicTraceApiDto> {
  return apiRequest<PublicTraceApiDto>(`/api/trace/${encodeURIComponent(token.trim())}`, {
    signal,
  })
}
