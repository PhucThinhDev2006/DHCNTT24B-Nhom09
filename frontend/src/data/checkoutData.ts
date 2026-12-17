import type { ShippingFormState } from '../types/checkout'

export const INITIAL_SHIPPING_FORM: ShippingFormState = {
  recipientName: '',
  recipientPhone: '',
  provinceId: '',
  province: '',
  detailAddress: '',
}

export const FREE_SHIPPING_THRESHOLD = 500000

export interface ShippingQuote {
  readonly fee: number
  readonly description: string
  readonly isFree: boolean
}

export function getRegionNameById(regionId: number): string {
  switch (regionId) {
    case 1:
      return 'Miền Bắc'
    case 2:
      return 'Miền Trung'
    default:
      return 'Miền Nam'
  }
}

export function resolveRegionIdFromText(regionText: string): number {
  const lower = regionText.toLowerCase()
  if (lower.includes('bắc')) return 1
  if (lower.includes('trung')) return 2
  return 3
}

/** Khớp chính xác RegionalShippingFeeStrategy ở Backend: 25k nội miền / 40k cận miền / 55k liên miền / Freeship >= 500k */
export function calculateShippingByRegionIds(
  originRegionId: number | undefined,
  destinationRegionId: number | undefined,
  subtotal: number,
): ShippingQuote {
  if (subtotal <= 0) {
    return { fee: 0, description: 'Chưa có sản phẩm trong giỏ', isFree: false }
  }
  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    return {
      fee: 0,
      description: 'Miễn phí vận chuyển (đơn hàng từ 500.000đ)',
      isFree: true,
    }
  }
  if (!destinationRegionId) {
    return {
      fee: 25000,
      description: 'Chọn tỉnh/thành nhận hàng để tính chính xác phí 3 miền',
      isFree: false,
    }
  }

  const origin = originRegionId ?? 3
  const distance = Math.abs(origin - destinationRegionId)
  if (distance === 0) {
    return {
      fee: 25000,
      description: `Nội ${getRegionNameById(destinationRegionId)} (25.000đ · Freeship từ 500.000đ)`,
      isFree: false,
    }
  }
  if (distance === 1) {
    return {
      fee: 40000,
      description: `Cận miền ${getRegionNameById(origin)} ↔ ${getRegionNameById(destinationRegionId)} (40.000đ · Freeship từ 500.000đ)`,
      isFree: false,
    }
  }
  return {
    fee: 55000,
    description: `Liên miền ${getRegionNameById(origin)} ↔ ${getRegionNameById(destinationRegionId)} (55.000đ · Freeship từ 500.000đ)`,
    isFree: false,
  }
}

export function formatVnd(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')}đ`
}
