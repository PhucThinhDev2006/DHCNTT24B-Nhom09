import type { ImageSlot } from './home'

export type CoopVerificationStatus = 'Approved' | 'Pending' | 'ExpiringSoon' | 'Expired' | 'Rejected'
export type CoopCertificationType = 'OCOP 5 Sao' | 'OCOP 4 Sao' | 'OCOP 3 Sao' | 'VietGAP' | 'GlobalGAP' | 'Hữu cơ'
export type CoopBatchStatus = 'Growing' | 'Harvested' | 'SoldOut' | 'Expired' | 'Recall'
export type CoopLogActivityType =
  | 'Seeding'
  | 'Fertilizing'
  | 'PesticideApplication'
  | 'Irrigation'
  | 'Inspection'
  | 'HarvestPrep'

export type CoopOrderStatus = 'Pending' | 'Confirmed' | 'Packing' | 'Shipping' | 'Completed' | 'Cancelled'

export interface CoopProfileInfo {
  readonly name: string
  readonly taxCode: string
  readonly representative: string
  readonly phone: string
  readonly email: string
  readonly region: 'Miền Bắc' | 'Miền Trung' | 'Miền Nam'
  readonly province: string
  readonly address: string
  readonly orchardAreaHa: string
  readonly approvalStatus: 'Approved' | 'Pending'
  readonly description: string
}

export interface CoopCertificationRecord {
  readonly id: string
  readonly cooperativeId?: string
  readonly cooperativeName?: string
  readonly certificationId?: number
  readonly type: string
  readonly code: string
  readonly issuedAt: string
  readonly expiresAt: string
  readonly daysRemaining: number
  readonly evidenceUrl: string
  readonly status: CoopVerificationStatus
  readonly rejectionReason?: string
}

export interface CoopProductMetadataEntry {
  readonly key: string
  readonly value: string
}

export interface CoopProductItem {
  readonly id: string
  readonly cooperativeId?: string
  readonly cooperativeName?: string
  readonly sku: string
  readonly category: string
  readonly name: string
  readonly unitLabel: string
  readonly unitPrice: number
  readonly activeBatchCount: number
  readonly totalStockKg: number
  readonly isActive: boolean
  readonly description: string
  readonly metadata: readonly CoopProductMetadataEntry[]
  readonly imageSlot: ImageSlot
  readonly galleryUrls?: readonly string[]
}

export interface CoopFarmingLogEntry {
  readonly id: string
  readonly sequenceNo: number
  readonly activityType: CoopLogActivityType
  readonly activityLabel: string
  readonly materialName: string
  readonly quarantineDays: number
  readonly occurredAt: string
  readonly note: string
  readonly isLocked: boolean
}

export interface CoopBatchRecord {
  readonly id: string
  readonly cooperativeId?: string
  readonly batchCode: string
  readonly productId: string
  readonly productName: string
  readonly parcelLabel: string
  readonly status: CoopBatchStatus
  readonly plantedAt: string
  readonly safeHarvestDate: string
  readonly phiDaysRemaining: number
  readonly harvestDate?: string
  readonly expiryDate?: string
  readonly unitPrice?: number
  readonly initialQuantityKg: number
  readonly availableQuantityKg: number
  readonly qrIssuedAt?: string
  readonly qrSignedPayload?: string
  readonly recallReason?: string
  readonly scanCount: number
  readonly logs: readonly CoopFarmingLogEntry[]
}

export interface CoopOrderLine {
  readonly productName: string
  readonly batchCode: string
  readonly quantityText: string
  readonly lineTotalText: string
}

export interface CoopOrderRecord {
  readonly id: string
  readonly orderCode: string
  readonly customerName: string
  readonly customerPhone: string
  readonly destinationLabel: string
  readonly createdAt: string
  readonly status: CoopOrderStatus
  readonly totalText: string
  readonly items: readonly CoopOrderLine[]
}
