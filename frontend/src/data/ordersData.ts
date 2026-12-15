import type { CustomerOrderRecord, OrderFilterKey } from '../types/orders'

/**
 * Hướng dẫn thêm ảnh sản phẩm cho Đơn hàng của tôi (giống homeData.ts):
 * 1. Đặt ảnh vào `frontend/src/assets/`
 * 2. `import ... from '../assets/...'` ở đầu file này
 * 3. Thêm `src: ...` vào `imageSlot` của từng sản phẩm trong đơn bên dưới
 */

export const ORDER_FILTER_TABS: readonly { readonly key: OrderFilterKey; readonly label: string }[] =
  [
    { key: 'all', label: 'Tất cả' },
    { key: 'pending', label: 'Chờ xác nhận' },
    { key: 'packing', label: 'Chờ lấy hàng' },
    { key: 'shipping', label: 'Chờ giao hàng' },
    { key: 'completed', label: 'Đã giao' },
    { key: 'cancelled', label: 'Đã hủy' },
  ]

export const ORDER_TIMELINE_STEPS: readonly string[] = [
  'Đã đặt',
  'HTX xác nhận',
  'Chờ lấy hàng',
  'Chờ giao hàng',
  'Đã giao',
]

export const INITIAL_CUSTOMER_ORDERS: readonly CustomerOrderRecord[] = [
  {
    id: 'order-1',
    orderCode: 'ORD-20261209-0042',
    cooperativeName: 'HTX Mỹ Xương',
    createdDate: '09/12/2026',
    status: 'shipping',
    totalText: '465.000đ',
    shippingFeeText: '35.000đ',
    recipientName: 'Nguyễn Minh Anh',
    deliveryAddress: 'Quận 10, TP. Hồ Chí Minh (Miền Nam)',
    estimatedDelivery: '12/12/2026',
    reviewDeadline: '26/12/2026',
    activeTimelineStep: 4,
    items: [
      {
        id: 'order-1-item-1',
        productId: 'xoai-cat-chu-cao-lanh',
        productName: 'Xoài Cát Chu Cao Lãnh GlobalGAP',
        batchCode: 'DT-XOAI-001',
        originLabel: 'Đồng Tháp',
        badgeLabel: 'PHI Safe',
        badgeTone: 'mint',
        quantityText: 'x2 kg',
        lineTotalText: '150.000đ',
        imageSlot: {
          key: 'order-xoai',
          label: 'Ảnh Xoài Cát Chu Cao Lãnh',
          ratioHint: '1:1',
        },
      },
      {
        id: 'order-1-item-2',
        productId: 'che-non-tom-tan-cuong',
        productName: 'Chè nõn tôm Tân Cương OCOP 5 Sao',
        batchCode: 'TN-CHE-001',
        originLabel: 'Thái Nguyên',
        badgeLabel: 'PHI Safe',
        badgeTone: 'sage',
        quantityText: 'x1 hộp',
        lineTotalText: '280.000đ',
        imageSlot: {
          key: 'order-che',
          label: 'Ảnh Chè nõn tôm Tân Cương',
          ratioHint: '1:1',
        },
      },
    ],
  },
  {
    id: 'order-2',
    orderCode: 'ORD-20261203-0018',
    cooperativeName: 'HTX Cầu Đất',
    createdDate: '03/12/2026',
    status: 'completed',
    totalText: '345.000đ',
    shippingFeeText: '25.000đ',
    recipientName: 'Nguyễn Minh Anh',
    deliveryAddress: 'Quận 10, TP. Hồ Chí Minh (Miền Nam)',
    reviewDeadline: '25/12/2026',
    items: [
      {
        id: 'order-2-item-1',
        productId: 'ca-phe-arabica-cau-dat',
        productName: 'Cà phê Arabica Cầu Đất GlobalGAP',
        batchCode: 'LD-CAFE-001',
        originLabel: 'Lâm Đồng (Miền Trung)',
        badgeLabel: 'PHI Safe',
        badgeTone: 'mint',
        quantityText: 'x1 kg',
        lineTotalText: '320.000đ',
        imageSlot: {
          key: 'order-cafe',
          label: 'Ảnh Cà phê Arabica Cầu Đất',
          ratioHint: '1:1',
        },
      },
    ],
  },
  {
    id: 'order-3',
    orderCode: 'ORD-20261210-0051',
    cooperativeName: 'HTX Sen Tháp Mười',
    createdDate: '10/12/2026',
    status: 'pending',
    totalText: '245.000đ',
    shippingFeeText: '25.000đ',
    recipientName: 'Nguyễn Minh Anh',
    deliveryAddress: 'Quận 10, TP. Hồ Chí Minh (Miền Nam)',
    estimatedDelivery: '14/12/2026',
    reviewDeadline: '28/12/2026',
    items: [
      {
        id: 'order-3-item-1',
        productId: 'xoai-cat-chu-cao-lanh',
        productName: 'Hạt sen sấy Tháp Mười OCOP 5 Sao',
        batchCode: 'DT-SEN-001',
        originLabel: 'Đồng Tháp',
        badgeLabel: 'OCOP 5 Sao',
        badgeTone: 'neutral',
        quantityText: 'x2 hộp',
        lineTotalText: '220.000đ',
        imageSlot: {
          key: 'order-sen',
          label: 'Ảnh Hạt sen sấy Tháp Mười',
          ratioHint: '1:1',
        },
      },
    ],
  },
]
