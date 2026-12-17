import type { ImageSlot } from './home'

export interface CheckoutCartItem {
  readonly id: string
  readonly batchId: string
  readonly productId: string
  readonly productName: string
  readonly batchCode: string
  readonly originLabel: string
  readonly originRegionId: number
  readonly badgeLabel: string
  readonly badgeTone: 'sage' | 'mint'
  readonly unitPrice: number
  readonly unitLabel: string
  readonly stockUnitLabel: string
  readonly availableStock: number
  readonly quantity: number
  readonly imageSlot: ImageSlot
}

export interface ShippingFormState {
  readonly recipientName: string
  readonly recipientPhone: string
  readonly provinceId: string
  readonly province: string
  readonly detailAddress: string
}
