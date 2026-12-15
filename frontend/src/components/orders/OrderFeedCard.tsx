import { AlertTriangle, Clock, HelpCircle, Package, Truck, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { CustomerOrderRecord, OrderStatusKey } from '../../types/orders'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface OrderFeedCardProps {
  readonly order: CustomerOrderRecord
  readonly isBusy?: boolean
  readonly onConfirmReceived: (orderId: string) => void
  readonly onCancelOrder: (orderId: string) => void
  readonly onReportOrder: (orderCode: string) => void
  readonly onOpenReview: (orderCode: string) => void
}

interface OrderStatusPresentation {
  readonly deliveryNote: string
  readonly tooltipText: string
  readonly statusTag: string
  readonly tagColorClass: string
  readonly noteColorClass: string
}

function getStatusPresentation(order: CustomerOrderRecord): OrderStatusPresentation {
  switch (order.status) {
    case 'completed':
      return {
        deliveryNote: 'Giao hàng thành công',
        tooltipText: `Đơn ${order.orderCode} đã được giao thành công tới ${order.deliveryAddress}.`,
        statusTag: 'ĐÃ GIAO',
        tagColorClass: 'text-tertiary',
        noteColorClass: 'text-tertiary',
      }
    case 'shipping':
      return {
        deliveryNote: 'Đang giao đến bạn',
        tooltipText: `Đơn vị vận chuyển đang giao hàng tới ${order.deliveryAddress}. Dự kiến trước ${order.estimatedDelivery ?? '12/12/2026'}.`,
        statusTag: 'CHỜ GIAO HÀNG',
        tagColorClass: 'text-on-primary-fixed',
        noteColorClass: 'text-tertiary',
      }
    case 'packing':
      return {
        deliveryNote: 'HTX đang đóng gói & dán tem QR',
        tooltipText: 'Hợp tác xã đang đóng gói nông sản theo lô và chờ đơn vị vận chuyển lấy hàng.',
        statusTag: 'CHỜ LẤY HÀNG',
        tagColorClass: 'text-on-secondary-fixed',
        noteColorClass: 'text-on-surface-variant',
      }
    case 'pending':
      return {
        deliveryNote: 'Đang chờ HTX xác nhận',
        tooltipText: 'Hợp tác xã sẽ kiểm tra tồn kho lô thu hoạch và xác nhận đơn hàng trong ít phút.',
        statusTag: 'CHỜ XÁC NHẬN',
        tagColorClass: 'text-ocop-amber',
        noteColorClass: 'text-on-surface-variant',
      }
    case 'cancelled':
      return {
        deliveryNote: 'Đơn hàng đã hủy',
        tooltipText: 'Đơn hàng đã được hủy và hoàn lại số lượng tồn kho cho lô nông sản.',
        statusTag: 'ĐÃ HỦY',
        tagColorClass: 'text-error',
        noteColorClass: 'text-error',
      }
  }
}

function renderStatusIcon(status: OrderStatusKey) {
  switch (status) {
    case 'completed':
    case 'shipping':
      return <Truck className="h-4 w-4 shrink-0" aria-hidden="true" />
    case 'packing':
      return <Package className="h-4 w-4 shrink-0" aria-hidden="true" />
    case 'pending':
      return <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
    case 'cancelled':
      return <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
  }
}

export function OrderFeedCard({
  order,
  isBusy = false,
  onConfirmReceived,
  onCancelOrder,
  onReportOrder,
  onOpenReview,
}: OrderFeedCardProps) {
  const primaryBatchCode = order.items[0]?.batchCode ?? 'DT-XOAI-001'
  const primaryProductId = order.items[0]?.productId ?? 'xoai-cat-chu-cao-lanh'
  const presentation = getStatusPresentation(order)

  return (
    <article className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest transition-colors hover:border-outline-variant">
      {/* Top Header Row: Left Cooperative Identity | Right Delivery Status + Uppercase Tag */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/40 px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-md bg-tertiary px-2 py-0.5 text-[11px] font-bold tracking-wide text-surface-container-lowest">
            OCOP
          </span>
          <span className="text-sm font-bold text-on-primary-fixed">{order.cooperativeName}</span>
          <span className="font-mono-tech text-xs text-on-surface-variant">{order.orderCode}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className={`inline-flex items-center gap-1.5 font-medium ${presentation.noteColorClass}`}>
            {renderStatusIcon(order.status)}
            <span>{presentation.deliveryNote}</span>

            <span
              className="group relative inline-flex"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Chi tiết trạng thái đơn hàng"
                className="inline-flex text-on-surface-variant transition-colors hover:text-on-primary-fixed focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span
                role="tooltip"
                className="pointer-events-none invisible absolute bottom-full right-0 z-30 mb-2 w-64 rounded-xl bg-on-primary-fixed p-2.5 text-left text-xs font-normal leading-relaxed text-surface-container-lowest opacity-0 shadow-lg transition-opacity duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
              >
                {presentation.tooltipText}
              </span>
            </span>
          </div>

          <span className="h-3.5 w-px bg-outline-variant/70" aria-hidden="true" />

          <span className={`font-bold uppercase tracking-wide ${presentation.tagColorClass}`}>
            {presentation.statusTag}
          </span>
        </div>
      </div>

      {/* Middle Product Rows */}
      <div className="divide-y divide-outline-variant/30 px-5 sm:px-6">
        {order.items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center sm:gap-4"
          >
            <div className="flex min-w-0 items-start gap-4">
              <ImagePlaceholder
                slot={item.imageSlot}
                compact
                className="h-20 w-20 shrink-0 rounded-xl border border-outline-variant/40"
              />
              <div className="min-w-0 space-y-1">
                <h3 className="text-base font-bold leading-snug text-on-primary-fixed">
                  {item.productName}
                </h3>
                <p className="text-xs text-on-surface-variant sm:text-sm">
                  Phân loại lô:{' '}
                  <code className="font-mono-tech text-xs font-semibold text-on-surface">
                    {item.batchCode}
                  </code>{' '}
                  · {item.originLabel}
                </p>
                <p className="text-sm font-medium text-on-surface">{item.quantityText}</p>
              </div>
            </div>

            <div className="shrink-0 self-end text-right text-sm font-semibold text-on-primary-fixed sm:self-center sm:text-base">
              {item.lineTotalText}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Dashed Summary & Single Primary Action Band */}
      <div className="space-y-4 rounded-b-2xl border-t border-dashed border-outline-variant/50 bg-surface-container-low/45 px-5 py-4 sm:px-6">
        {/* Right-aligned Total */}
        <div className="flex items-baseline justify-end gap-2.5">
          <span className="text-sm text-on-surface-variant">Thành tiền:</span>
          <span className="text-xl font-extrabold text-on-primary-fixed sm:text-2xl">
            {order.totalText}
          </span>
        </div>

        {/* Bottom Left Hint + Single Right Primary CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {order.status === 'completed' && (
            <button
              type="button"
              onClick={() => onOpenReview(order.orderCode)}
              className="ml-auto rounded-full border border-on-primary-fixed bg-on-primary-fixed px-7 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
            >
              Viết đánh giá
            </button>
          )}

          {order.status === 'shipping' && (
            <>
              <div className="flex items-center gap-2.5 text-xs text-on-surface-variant">
                <span>
                  Dự kiến nhận hàng:{' '}
                  <span className="font-medium text-on-surface">
                    {order.estimatedDelivery ?? '12/12/2026'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => onReportOrder(order.orderCode)}
                  title="Báo cáo bất thường"
                  aria-label="Báo cáo bất thường"
                  className="inline-flex text-on-surface-variant transition-colors hover:text-error"
                >
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => onConfirmReceived(order.id)}
                className="rounded-full border border-on-primary-fixed bg-on-primary-fixed px-7 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
              >
                Đã nhận hàng
              </button>
            </>
          )}

          {(order.status === 'pending' || order.canCancel) && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onCancelOrder(order.id)}
              className="ml-auto rounded-full border border-error bg-transparent px-7 py-2.5 text-xs font-bold tracking-wide text-error transition-colors hover:bg-error hover:text-surface-container-lowest disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isBusy ? 'Đang hủy...' : 'Hủy đơn hàng'}
            </button>
          )}

          {order.status === 'packing' && (
            <>
              <p className="text-xs text-on-surface-variant">
                Hợp tác xã đang đóng gói và chờ đơn vị vận chuyển lấy hàng
              </p>
              <Link
                to={`/trace/${primaryBatchCode}`}
                className="rounded-full border border-on-primary-fixed bg-on-primary-fixed px-7 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
              >
                Xem QR lô
              </Link>
            </>
          )}

          {order.status === 'cancelled' && (
            <>
              <p className="text-xs text-on-surface-variant">
                Đơn hàng đã hủy và hoàn lại tồn kho lô
              </p>
              <Link
                to={`/products/${primaryProductId}`}
                className="rounded-full border border-on-primary-fixed bg-on-primary-fixed px-7 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
              >
                Đặt lại
              </Link>
            </>
          )}
        </div>
      </div>
    </article>
  )
}
