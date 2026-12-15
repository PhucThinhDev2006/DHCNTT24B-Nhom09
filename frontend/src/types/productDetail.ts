import type { ImageSlot } from './home'

export interface ProductTraceLogPreview {
  readonly sequenceNumber: string
  readonly title: string
  readonly metaText: string
  readonly shortHash: string
}

export interface ProductHarvestBatch {
  readonly batchId?: string
  readonly batchCode: string
  readonly qrSignedPayload?: string | null
  readonly harvestDate: string
  readonly expiryDate: string
  readonly availableQuantity: number
  readonly unitLabel: string
  readonly unitPrice: number
  readonly priceText: string
  readonly phiStatusLabel: string
  readonly phiDetailLabel: string
  readonly safetyBadgeLabel: string
  readonly traceLogs: readonly ProductTraceLogPreview[]
}

export interface VerifiedProductReview {
  readonly id: string
  readonly authorName: string
  readonly purchasedBatchCode: string
  readonly rating: number
  readonly comment: string
}

export interface ProductNutritionMetric {
  readonly label: string
  readonly value: string
}

export interface ProductDetailItem {
  readonly id: string
  readonly titleLine1: string
  readonly titleLine2: string
  readonly fullName: string
  readonly description: string
  readonly breadcrumbRegion: string
  readonly ratingScore: string
  readonly reviewCount: number
  readonly certificationSummary: string
  readonly cooperativeName: string
  readonly cooperativeStatus: string
  readonly categories: readonly string[]
  readonly nutritionMetadata: readonly ProductNutritionMetric[]
  readonly gallerySlots: readonly ImageSlot[]
  readonly batches: readonly ProductHarvestBatch[]
  readonly reviews: readonly VerifiedProductReview[]
}
