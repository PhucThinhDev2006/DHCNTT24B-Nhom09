export type VerificationDecision = 'Pending' | 'Approved' | 'Rejected'

export interface PendingCoopApplication {
  readonly id: string
  readonly coopCode: string
  readonly name: string
  readonly taxCode: string
  readonly representative: string
  readonly phone: string
  readonly region: 'Miền Bắc' | 'Miền Trung' | 'Miền Nam'
  readonly province: string
  readonly orchardAreaHa: string
  readonly submittedAt: string
  readonly evidenceUrl: string
  readonly status: VerificationDecision
  readonly reviewNote?: string
}

export interface PendingCertApplication {
  readonly id: string
  readonly coopName: string
  readonly province: string
  readonly certType: 'GlobalGAP' | 'OCOP 5 Sao' | 'OCOP 4 Sao' | 'VietGAP' | 'Hữu cơ'
  readonly certCode: string
  readonly issuedAt: string
  readonly expiresAt: string
  readonly submittedAt: string
  readonly evidenceUrl: string
  readonly status: VerificationDecision
  readonly reviewNote?: string
}

export type ViolationReportStatus = 'Open' | 'Resolved' | 'Dismissed'

export interface ViolationReportRecord {
  readonly id: string
  readonly reportCode: string
  readonly productName: string
  readonly batchCode: string
  readonly coopName: string
  readonly province: string
  readonly reporterName: string
  readonly reporterRole: 'Khách hàng đã mua' | 'Người tra cứu QR'
  readonly reasonCategory: string
  readonly description: string
  readonly createdAt: string
  readonly status: ViolationReportStatus
  readonly isProductSuspended: boolean
  readonly resolutionNote?: string
}

export interface AffectedOrderSummary {
  readonly orderCode: string
  readonly customerName: string
  readonly customerPhone: string
  readonly quantityText: string
  readonly orderStatus: string
  readonly notified: boolean
}

export interface RecallableBatchRecord {
  readonly batchCode: string
  readonly productName: string
  readonly coopName: string
  readonly region: 'Miền Bắc' | 'Miền Trung' | 'Miền Nam'
  readonly province: string
  readonly harvestDate: string
  readonly expiryDate: string
  readonly totalQuantityKg: number
  readonly soldQuantityKg: number
  readonly isRecalled: boolean
  readonly recalledAt?: string
  readonly recallReason?: string
  readonly recalledBy?: string
  readonly affectedOrders: readonly AffectedOrderSummary[]
}
