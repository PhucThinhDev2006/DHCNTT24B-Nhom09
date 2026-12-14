import type { CheckoutCartItem, ShippingFormState } from '../types/checkout'

/**
 * Hướng dẫn thêm ảnh sản phẩm cho Giỏ hàng & Thanh toán (giống homeData.ts):
 * 1. Đặt ảnh vào `frontend/src/assets/`
 * 2. `import ... from '../assets/...'` ở đầu file này
 * 3. Thêm `src: ...` vào `imageSlot` của từng lô sản phẩm bên dưới
 */

export const INITIAL_CHECKOUT_ITEMS: readonly CheckoutCartItem[] = [
  {
    id: 'cart-1',
    productId: 'xoai-cat-chu-cao-lanh',
    productName: 'Xoài Cát Chu Cao Lãnh GlobalGAP',
    batchCode: 'DT-XOAI-001',
    originLabel: 'Đồng Tháp (Miền Nam)',
    badgeLabel: 'PHI Safe',
    badgeTone: 'sage',
    unitPrice: 75000,
    unitLabel: 'kg',
    stockUnitLabel: 'kg',
    availableStock: 120,
    quantity: 2,
    imageSlot: {
      key: 'checkout-xoai',
      label: 'Ảnh Xoài Cát Chu Cao Lãnh',
      ratioHint: '1:1',
    },
  },
  {
    id: 'cart-2',
    productId: 'che-non-tom-tan-cuong',
    productName: 'Chè nõn tôm Tân Cương OCOP 5 Sao',
    batchCode: 'TN-CHE-001',
    originLabel: 'Thái Nguyên (Miền Bắc)',
    badgeLabel: 'SHA-256 Verified',
    badgeTone: 'mint',
    unitPrice: 280000,
    unitLabel: 'hộp 500g',
    stockUnitLabel: 'hộp',
    availableStock: 45,
    quantity: 1,
    imageSlot: {
      key: 'checkout-che',
      label: 'Ảnh Chè nõn tôm Tân Cương',
      ratioHint: '1:1',
    },
  },
  {
    id: 'cart-3',
    productId: 'ca-phe-arabica-cau-dat',
    productName: 'Cà phê Arabica Cầu Đất GlobalGAP',
    batchCode: 'LD-CAFE-001',
    originLabel: 'Lâm Đồng (Miền Trung)',
    badgeLabel: 'PHI Safe',
    badgeTone: 'sage',
    unitPrice: 320000,
    unitLabel: 'kg',
    stockUnitLabel: 'kg',
    availableStock: 60,
    quantity: 1,
    imageSlot: {
      key: 'checkout-cafe',
      label: 'Ảnh Cà phê Arabica Cầu Đất',
      ratioHint: '1:1',
    },
  },
]

export const SHIPPING_PROVINCE_OPTIONS: readonly string[] = [
  'TP. Hồ Chí Minh — Miền Nam',
  'Hà Nội — Miền Bắc',
  'Đà Nẵng — Miền Trung',
  'Cần Thơ — Miền Nam',
  'Lâm Đồng — Miền Trung',
]

export const INITIAL_SHIPPING_FORM: ShippingFormState = {
  recipientName: 'Nguyễn Minh Anh',
  recipientPhone: '0908 123 456',
  province: '',
  detailAddress: '285 Cách Mạng Tháng Tám, Phường 12, Quận 10, TP. Hồ Chí Minh',
}

export const REGIONAL_SHIPPING_FEE = 35000

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`
}
