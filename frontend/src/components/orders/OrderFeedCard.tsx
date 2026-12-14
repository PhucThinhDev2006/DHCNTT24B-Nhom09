import { AlertTriangle, BadgeCheck, Clock, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { CustomerOrderRecord, OrderStatusKey } from '../../types/orders'
import { ImagePlaceholder } from '../common/ImagePlaceholder'
import { OrderTimelineBar } from './OrderTimelineBar'

export interface OrderFeedCardProps {
  readonly order: CustomerOrderRecord
  readonly isSelected: boolean
  readonly onSelectOrder: (orderId: string) => void
  readonly onConfirmReceived: (orderId: string) => void
  readonly onCancelOrder: (orderId: string) => void
  readonly onReportOrder: (orderCode: string) => void
  readonly onOpenReview: (orderCode: string) => void
}

function renderStatusBadge(status: OrderStatusKey) {
  switch (status) {
    case 'shipping':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-container px-3 py-1 text-xs font-semibold text-on-secondary-fixed">
          <span className="h-1.5 w-1.5 rounded-full bg-on-tertiary-fixed-variant" />
          Đang vận chuyển (Shipping)
        </span>
      )
    case 'completed':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-tertiary-fixed px-3 py-1 text-xs font-semibold text-on-tertiary-fixed">
          <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Hoàn tất (Completed)
        </span>
      )
    case 'pending':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-3 py-1 text-xs font-semibold text-on-primary-fixed">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          Chờ xác nhận
        </span>
      )
    case 'packing':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-container/70 px-3 py-1 text-xs font-semibold text-on-secondary-fixed">
          Đang đóng gói
        </span>
      )
    case 'cancelled':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-error-container px-3 py-1 text-xs font-semibold text-error">
          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Đã hủy
        </span>
      )
  }
}

export function OrderFeedCard({
  order,
  isSelected,
  onSelectOrder,
  onConfirmReceived,
  onCancelOrder,
  onReportOrder,
  onOpenReview,
}: OrderFeedCardProps) {
  const primaryBatchCode = order.items[0]?.batchCode ?? 'DT-XOAI-001'
  const primaryProductId = order.items[0]?.productId ?? 'xoai-cat-chu-cao-lanh'

  return (
    <article
      onClick={() => onSelectOrder(order.id)}
      className={`cursor-pointer space-y-5 rounded-2xl border bg-surface-container-lowest p-6 transition-colors ${
        isSelected
          ? 'border-on-primary-fixed'
          : 'border-outline-variant/60 hover:border-outline-variant'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/40 pb-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono-tech rounded-lg bg-surface-container px-2.5 py-1 text-xs font-semibold text-on-primary-fixed">
            {order.orderCode}
          </span>
          <span className="text-sm text-on-surface-variant">{order.createdDate}</span>
          {renderStatusBadge(order.status)}
        </div>
        <div className="text-xl font-bold text-on-primary-fixed">{order.totalText}</div>
      </div>

      {/* 5-Step Order Timeline Bar for Shipping Orders */}
      {order.status === 'shipping' && order.activeTimelineStep && (
        <OrderTimelineBar activeStep={order.activeTimelineStep} />
      )}

      {/* Compact Item Rows */}
      <div className="space-y-3">
        {order.items.map((item) => {
          const badgeClass =
            item.badgeTone === 'mint'
              ? 'bg-tertiary-fixed text-on-tertiary-fixed'
              : item.badgeTone === 'sage'
                ? 'bg-secondary-container text-on-tertiary-fixed-variant'
                : 'bg-secondary-container text-on-secondary-fixed'

          return (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-xl bg-surface-container-low/60 p-3 sm:flex-row sm:items-center sm:gap-4"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <ImagePlaceholder
                  slot={item.imageSlot}
                  compact
                  className="h-14 w-14 shrink-0 rounded-lg"
                />
                <div className="min-w-0 space-y-1">
                  <h3 className="truncate text-base font-bold text-on-primary-fixed">
                    {item.productName}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-on-surface-variant">
                    <span>
                      Lô{' '}
                      <code className="font-mono-tech text-xs font-semibold text-on-primary-fixed">
                        {item.batchCode}
                      </code>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.originLabel}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${badgeClass}`}>
                      {item.badgeLabel}
                    </span>
                  </div>
                </div>
              </div>
              <div className="shrink-0 text-sm font-semibold text-on-primary-fixed">
                {item.quantityPriceText}
              </div>
            </div>
          )
        })}
      </div>

      {/* Footer Action Row */}
      <div
        onClick={(event) => event.stopPropagation()}
        className="flex flex-wrap items-center justify-between gap-3 pt-1"
      >
        {order.status === 'shipping' && (
          <>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to={`/trace/${primaryBatchCode}`}
                className="rounded-full border border-on-primary-fixed px-4 py-2 text-xs font-bold text-on-primary-fixed transition-colors hover:bg-surface-container"
              >
                Xem QR &amp; Nhật ký lô
              </Link>
              <button
                type="button"
                onClick={() => onConfirmReceived(order.id)}
                className="rounded-full bg-on-primary-fixed px-5 py-2 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-tertiary"
              >
                Đã nhận hàng
              </button>
            </div>
            <button
              type="button"
              onClick={() => onReportOrder(order.orderCode)}
              title="Báo cáo vi phạm"
              aria-label="Báo cáo vi phạm"
              className="p-1 text-error transition-opacity hover:opacity-80"
            >
              <AlertTriangle className="h-5 w-5" />
            </button>
          </>
        )}

        {order.status === 'completed' && (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/trace/${primaryBatchCode}`}
                className="rounded-full border border-on-primary-fixed px-4 py-2 text-xs font-bold text-on-primary-fixed transition-colors hover:bg-surface-container"
              >
                Mở tem QR lô
              </Link>
              <button
                type="button"
                onClick={() => onOpenReview(order.orderCode)}
                className="text-sm font-semibold text-on-surface hover:underline"
              >
                Viết đánh giá xác thực ★
              </button>
            </div>
            <Link
              to={`/products/${primaryProductId}`}
              className="text-xs font-bold text-on-primary-fixed hover:underline"
            >
              Mua lại lô mới
            </Link>
          </>
        )}

        {order.status === 'pending' && (
          <>
            <button
              type="button"
              onClick={() => onSelectOrder(order.id)}
              className="rounded-full border border-on-primary-fixed px-4 py-2 text-xs font-bold text-on-primary-fixed transition-colors hover:bg-surface-container"
            >
              Xem chi tiết đơn
            </button>
            <button
              type="button"
              onClick={() => onCancelOrder(order.id)}
              className="rounded-full border border-error px-4 py-2 text-xs font-bold text-error transition-colors hover:bg-error-container/30"
            >
              Hủy
            </button>
          </>
        )}

        {order.status === 'cancelled' && (
          <div className="flex w-full items-center justify-between gap-3">
            <span className="text-xs text-on-surface-variant">
              Đơn hàng đã hủy và hoàn lại tồn kho lô
            </span>
            <Link
              to={`/products/${primaryProductId}`}
              className="text-xs font-bold text-on-primary-fixed hover:underline"
            >
              Đặt lại sản phẩm
            </Link>
          </div>
        )}
      </div>
    </article>
  )
}
