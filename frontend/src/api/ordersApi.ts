import { apiRequest } from './client'

export interface OrderLinePayload {
  readonly batchId: string
  readonly quantity: number
}

export interface PlaceOrderPayload {
  readonly shippingProvinceId: number
  readonly shippingAddress: string
  readonly items: readonly OrderLinePayload[]
}

export interface OrderItemApiDto {
  readonly id: string
  readonly batchId: string
  readonly productId: string
  readonly cooperativeId: string
  readonly quantity: number
  readonly unitPrice: number
  readonly lineTotal: number
}

export interface OrderApiDto {
  readonly id: string
  readonly orderCode: string
  readonly customerId: string
  readonly shippingProvinceId: number
  readonly shippingAddress: string
  readonly subtotalAmount: number
  readonly shippingFee: number
  readonly platformCommissionAmount: number
  readonly totalAmount: number
  readonly status: string
  readonly idempotencyKey: string
  readonly cancellationReason?: string | null
  readonly createdAt: string
  readonly expiresAt: string
  readonly completedAt?: string | null
  readonly items: readonly OrderItemApiDto[]
}

export interface CreateReviewPayload {
  readonly orderItemId: string
  readonly rating: number
  readonly comment: string
}

export interface CreatedReviewApiDto {
  readonly id: string
  readonly orderItemId: string
  readonly productId: string
  readonly customerName: string
  readonly rating: number
  readonly comment: string
  readonly createdAt: string
}

export function placeOrderApi(
  idempotencyKey: string,
  payload: PlaceOrderPayload,
): Promise<OrderApiDto> {
  return apiRequest<OrderApiDto>('/api/orders', {
    method: 'POST',
    auth: true,
    headers: { 'Idempotency-Key': idempotencyKey },
    body: payload,
  })
}

export function getMyOrdersApi(signal?: AbortSignal): Promise<readonly OrderApiDto[]> {
  return apiRequest<readonly OrderApiDto[]>('/api/orders/mine', {
    method: 'GET',
    auth: true,
    signal,
  })
}

export function cancelOrderApi(orderId: string, reason?: string): Promise<OrderApiDto> {
  return apiRequest<OrderApiDto>(`/api/orders/${encodeURIComponent(orderId)}/cancel`, {
    method: 'POST',
    auth: true,
    body: { reason: reason ?? 'Khách hàng yêu cầu hủy đơn' },
  })
}

export function createReviewApi(payload: CreateReviewPayload): Promise<CreatedReviewApiDto> {
  return apiRequest<CreatedReviewApiDto>('/api/reviews', {
    method: 'POST',
    auth: true,
    body: payload,
  })
}
