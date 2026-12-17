import type { ImageSlot } from './home'

export type OrderStatusKey = 'pending' | 'packing' | 'shipping' | 'completed' | 'cancelled'
export type OrderFilterKey = 'all' | OrderStatusKey

export interface CustomerOrderLineItem {
  readonly id: string
  readonly productId: string
  readonly productName: string
  readonly batchCode: string
  readonly originLabel: string
  readonly badgeLabel: string
  readonly badgeTone: 'mint' | 'sage' | 'neutral'
  readonly quantityText: string
  readonly lineTotalText: string
  readonly imageSlot: ImageSlot
}

export interface CustomerOrderRecord {
  readonly id: string
  readonly orderCode: string
  readonly cooperativeName: string
  readonly createdDate: string
  readonly status: OrderStatusKey
  readonly canCancel?: boolean
  readonly totalText: string
  readonly shippingFeeText: string
  readonly recipientName: string
  readonly deliveryAddress: string
  readonly estimatedDelivery?: string
  readonly reviewDeadline?: string
  readonly activeTimelineStep?: number
  readonly items: readonly CustomerOrderLineItem[]
}
