import { BadgeCheck, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatVnd } from '../../data/checkoutData'
import type { CheckoutCartItem } from '../../types/checkout'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface CartBatchListCardProps {
  readonly items: readonly CheckoutCartItem[]
  readonly onUpdateQuantity: (itemId: string, delta: number) => void
  readonly onRemoveItem: (itemId: string) => void
}

export function CartBatchListCard({
  items,
  onUpdateQuantity,
  onRemoveItem,
}: CartBatchListCardProps) {
  return (
    <section className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6">
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center space-y-4 py-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary-container text-on-secondary-fixed">
            <ShoppingBag className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-on-surface">Giỏ hàng của bạn đang trống</h2>
            <p className="text-sm text-on-surface-variant">
              Khám phá đặc sản 3 miền có nhật ký truy xuất QR để thêm vào giỏ.
            </p>
          </div>
          <Link
            to="/"
            className="rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-3 text-xs font-bold tracking-wider text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
          >
            KHÁM PHÁ ĐẶC SẢN 3 MIỀN
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((item) => {
            const itemTotal = item.unitPrice * item.quantity
            const isMint = item.badgeTone === 'mint'

            return (
              <article
                key={item.id}
                className="flex flex-col items-start gap-4 rounded-xl bg-surface-container-low p-4 sm:flex-row sm:items-center"
              >
                <Link to={`/products/${item.productId}`} className="shrink-0">
                  <ImagePlaceholder
                    slot={item.imageSlot}
                    compact
                    className="h-24 w-24 rounded-xl sm:h-28 sm:w-28"
                  />
                </Link>

                <div className="w-full flex-1">
                  <div className="mb-2 flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                    <div>
                      <Link
                        to={`/products/${item.productId}`}
                        className="text-lg font-bold text-on-surface transition-colors hover:text-tertiary"
                      >
                        {item.productName}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <Link
                          to={`/trace/${item.batchCode}`}
                          className="font-mono-tech rounded-full bg-surface-container-lowest px-2.5 py-0.5 text-xs text-on-surface-variant transition-colors hover:text-tertiary"
                        >
                          Lô {item.batchCode}
                        </Link>
                        <span className="text-sm text-on-surface-variant">{item.originLabel}</span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold text-on-tertiary-fixed-variant ${
                            isMint ? 'bg-tertiary-fixed/50' : 'bg-secondary-container'
                          }`}
                        >
                          {isMint ? (
                            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {item.badgeLabel}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 sm:text-right">
                      <p className="text-lg font-bold text-on-surface">
                        {formatVnd(item.unitPrice)}{' '}
                        <span className="text-sm font-normal text-on-surface-variant">
                          / {item.unitLabel}
                        </span>
                      </p>
                      <p className="text-sm font-semibold text-on-tertiary-fixed-variant">
                        Thành tiền {formatVnd(itemTotal)}
                      </p>
                    </div>
                  </div>

                  {/* Bottom Action Bar */}
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/40 pt-2.5">
                    <div className="flex items-center gap-3">
                      <div className="inline-flex items-center rounded-full bg-surface-container-lowest p-1">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          disabled={item.quantity <= 1}
                          aria-label="Giảm số lượng"
                          className="flex h-7 w-7 items-center justify-center rounded-full text-on-surface transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold text-on-surface">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          disabled={item.quantity >= item.availableStock}
                          aria-label="Tăng số lượng"
                          className="flex h-7 w-7 items-center justify-center rounded-full text-on-surface transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-lowest px-3 py-1.5 text-sm text-on-surface-variant transition-colors hover:bg-error-container/40 hover:text-error"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>Xóa</span>
                      </button>
                    </div>

                    <span className="text-sm text-on-surface-variant">
                      Còn {item.availableStock} {item.stockUnitLabel}
                    </span>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
