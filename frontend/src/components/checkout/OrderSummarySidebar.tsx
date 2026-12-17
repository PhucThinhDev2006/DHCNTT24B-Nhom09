import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatVnd } from '../../data/checkoutData'

export interface OrderSummarySidebarProps {
  readonly itemCount: number
  readonly subtotal: number
  readonly shippingFee: number
  readonly shippingDescription: string
  readonly isFreeShipping: boolean
  readonly grandTotal: number
  readonly promoCode: string
  readonly isSubmitting: boolean
  readonly errorMessage: string | null
  readonly orderPlaced: boolean
  readonly placedOrderCode: string | null
  readonly idempotencyKey: string | null
  readonly onPromoChange: (value: string) => void
  readonly onApplyPromo: () => void
  readonly onConfirmOrder: () => void
}

export function OrderSummarySidebar({
  itemCount,
  subtotal,
  shippingFee,
  shippingDescription,
  isFreeShipping,
  grandTotal,
  promoCode,
  isSubmitting,
  errorMessage,
  orderPlaced,
  placedOrderCode,
  idempotencyKey,
  onPromoChange,
  onApplyPromo,
  onConfirmOrder,
}: OrderSummarySidebarProps) {
  return (
    <aside className="flex flex-col gap-5 lg:sticky lg:top-6 lg:col-span-4">
      <section className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6">
        <h2 className="mb-5 text-xl font-bold text-on-surface">Tóm tắt đơn hàng</h2>

        <div className="mb-4 space-y-3">
          <div className="flex items-center justify-between text-base">
            <span className="text-on-surface-variant">Tạm tính ({itemCount} lô)</span>
            <span className="font-semibold text-on-surface">{formatVnd(subtotal)}</span>
          </div>

          <div>
            <div className="flex items-center justify-between text-base">
              <span className="text-on-surface-variant">Phí vận chuyển (3 miền)</span>
              <span
                className={`font-semibold ${isFreeShipping ? 'text-tertiary' : 'text-on-surface'}`}
              >
                {isFreeShipping ? 'Miễn phí' : formatVnd(shippingFee)}
              </span>
            </div>
            {itemCount > 0 && (
              <p className="mt-1 text-xs text-on-surface-variant">{shippingDescription}</p>
            )}
          </div>
        </div>

        {/* Horizontal Promo / Note Row */}
        <div className="mb-5 flex items-center gap-2">
          <input
            type="text"
            value={promoCode}
            onChange={(event) => onPromoChange(event.target.value)}
            placeholder="Nhập mã ưu đãi HTX hoặc ghi chú..."
            aria-label="Nhập mã ưu đãi HTX hoặc ghi chú"
            className="min-w-0 flex-1 rounded-full border-0 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-on-primary-fixed"
          />
          <button
            type="button"
            onClick={onApplyPromo}
            className="shrink-0 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-4 py-2.5 text-xs font-bold tracking-wider text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed active:scale-95"
          >
            ÁP DỤNG
          </button>
        </div>

        {/* Hairline Divider + Total */}
        <div className="mb-5 flex items-center justify-between border-t border-outline-variant/50 pt-4">
          <span className="text-lg font-bold text-on-surface">Tổng thanh toán</span>
          <span className="text-2xl font-bold text-on-surface">{formatVnd(grandTotal)}</span>
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="mb-4 rounded-xl bg-error-container/70 px-3.5 py-2.5 text-xs font-semibold text-error"
          >
            {errorMessage}
          </p>
        )}

        {/* Full-Width Primary CTA */}
        <button
          type="button"
          onClick={onConfirmOrder}
          disabled={itemCount === 0 || isSubmitting}
          className="w-full rounded-full border border-on-primary-fixed bg-on-primary-fixed py-3.5 text-sm font-bold tracking-wider text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? 'ĐANG XÁC NHẬN ĐƠN...' : 'XÁC NHẬN ĐẶT HÀNG'}
        </button>

        {orderPlaced && (
          <div className="mt-4 space-y-1.5 rounded-2xl bg-secondary-container p-4 text-center">
            <p className="text-xs font-semibold text-on-secondary-fixed">
              Đơn hàng{' '}
              {placedOrderCode && <strong className="font-mono-tech">{placedOrderCode}</strong>} đã
              được tạo thành công!
            </p>
            {idempotencyKey && (
              <p className="font-mono-tech break-all text-[11px] text-on-secondary-fixed-variant">
                Idempotency-Key: {idempotencyKey}
              </p>
            )}
            <Link
              to="/orders/mine"
              className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-tertiary hover:underline"
            >
              <span>Xem trong Đơn hàng của tôi</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}
      </section>
    </aside>
  )
}
