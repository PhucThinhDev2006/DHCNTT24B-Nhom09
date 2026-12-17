import type { ImageSlot } from './home'

export type TraceLogIconKey =
  | 'harvest'
  | 'inspection'
  | 'pesticide'
  | 'irrigation'
  | 'fertilizing'
  | 'seeding'

export interface ImmutableTraceLogEntry {
  readonly stepNumber: number
  readonly sequenceLabel: string
  readonly title: string
  readonly tooltipDetail: string
  readonly shortSummary: string
  readonly date: string
  readonly prevHash: string
  readonly currHash: string
  readonly iconKey: TraceLogIconKey
}

export interface TraceCertificationItem {
  readonly id: string
  readonly name: string
  readonly code: string
  readonly validUntil: string
  readonly statusLabel: string
}

export interface TraceBatchRecord {
  readonly batchCode: string
  readonly productId: string
  readonly productName: string
  readonly cooperativeName: string
  readonly cooperativeTaxCode: string
  readonly cooperativeAddress: string
  readonly cooperativeStatus: string
  readonly provinceName: string
  readonly regionLabel: string
  readonly plantingDate: string
  readonly phiSafeDate: string
  readonly harvestDate: string
  readonly expiryDate: string
  readonly issueDate: string
  readonly stockSummary: string
  readonly priceCtaText: string
  readonly scanCount: number
  readonly hmacSignature: string
  readonly statusLabel: string
  readonly isRecalled?: boolean
  readonly recallReason?: string
  readonly recalledAt?: string
  readonly recalledBy?: string
  readonly productImageSlot: ImageSlot
  readonly orchardImageSlot: ImageSlot
  readonly certifications: readonly TraceCertificationItem[]
  readonly logs: readonly ImmutableTraceLogEntry[]
}
