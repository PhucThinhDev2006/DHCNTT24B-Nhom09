import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  Minus,
  MoreVertical,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingCart,
  Tag,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ORGANIC_EASE } from '../../lib/motion'
import type {
  ProductActionFeedback,
  ProductDetailItem,
  ProductHarvestBatch,
} from '../../types/productDetail'
import { formatShortUnit } from '../../utils/productImageMapper'
import { RatingStars } from './RatingStars'

export interface ProductInfoPanelProps {
  readonly product: ProductDetailItem
  readonly selectedBatch: ProductHarvestBatch
  readonly quantity: number
  readonly canPurchase: boolean
  readonly purchaseDisabledReason: string | null
  readonly cartFeedback: ProductActionFeedback | null
  readonly onSelectBatch: (batchCode: string) => void
  readonly onDecreaseQuantity: () => void
  readonly onIncreaseQuantity: () => void
  readonly onAddToCart: (triggerElement: HTMLElement | null) => void
  readonly onDismissCartFeedback: () => void
  readonly onOpenTracePanel?: () => void
}

function formatStockQuantity(quantity: number, unitLabel: string): string {
  const shortUnit = formatShortUnit(unitLabel)
  const displayQty = Number.isInteger(quantity) ? String(quantity) : quantity.toFixed(1)
  return shortUnit ? `${displayQty} ${shortUnit}` : displayQty
}

export function ProductInfoPanel({
  product,
  selectedBatch,
  quantity,
  canPurchase,
  purchaseDisabledReason,
  cartFeedback,
  onSelectBatch,
  onDecreaseQuantity,
  onIncreaseQuantity,
  onAddToCart,
  onDismissCartFeedback,
  onOpenTracePanel,
}: ProductInfoPanelProps) {
  const [openMenuBatchCode, setOpenMenuBatchCode] = useState<string | null>(null)
  const [detailModalBatch, setDetailModalBatch] = useState<ProductHarvestBatch | null>(null)
  const batchGroupRef = useRef<HTMLFieldSetElement | null>(null)
  const detailCloseRef = useRef<HTMLButtonElement | null>(null)

  // Close 3-dots dropdown on outside click or Escape
  useEffect(() => {
    if (!openMenuBatchCode) return
    const onPointerDown = (event: MouseEvent) => {
      if (batchGroupRef.current && !batchGroupRef.current.contains(event.target as Node)) {
        setOpenMenuBatchCode(null)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenuBatchCode(null)
    }
    window.addEventListener('mousedown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [openMenuBatchCode])

  // Manage batch detail dialog Escape & body scroll lock
  useEffect(() => {
    if (!detailModalBatch) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const timer = window.setTimeout(() => detailCloseRef.current?.focus(), 30)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDetailModalBatch(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(timer)
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [detailModalBatch])

  const isPurchaseDisabled = !canPurchase || !selectedBatch.isSellable
  const sellableBatchCount = product.batches.filter((b) => b.isSellable).length
  const maxSelectableQty = Math.max(1, Math.floor(selectedBatch.availableQuantity))
  const uniqueCategories = Array.from(new Set(product.categories.filter(Boolean)))

  const batchDetailDialog = (
    <AnimatePresence>
      {detailModalBatch && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="batch-detail-dialog-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setDetailModalBatch(null)}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#0B1410]/70 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: ORGANIC_EASE }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md space-y-5 rounded-[22px] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4E5A4C]">
                  Chi tiết lô thu hoạch
                </p>
                <h3
                  id="batch-detail-dialog-title"
                  className="mt-1 font-mono text-lg font-bold text-[#111C13]"
                >
                  Lô {detailModalBatch.batchCode}
                </h3>
              </div>
              <button
                ref={detailCloseRef}
                type="button"
                onClick={() => setDetailModalBatch(null)}
                aria-label="Đóng chi tiết lô thu hoạch"
                className="flex min-h-[44px] min-w-[44px] -mr-2 -mt-2 cursor-pointer items-center justify-center rounded-full text-[#4E5A4C] transition-colors hover:bg-[#F6F7F2] hover:text-[#111C13] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <dl className="divide-y divide-[#1E2D1E]/10 rounded-[16px] bg-[#F6F7F2] px-4 py-1 text-sm">
              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="text-xs font-medium text-[#4E5A4C]">Giá bán lô này</dt>
                <dd className="font-bold tabular-nums text-[#111C13]">
                  {detailModalBatch.priceText} / {detailModalBatch.unitLabel}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="text-xs font-medium text-[#4E5A4C]">Tồn kho hiện có</dt>
                <dd
                  className={`font-semibold ${
                    detailModalBatch.isSellable ? 'text-[#15803D]' : 'text-[#B42318]'
                  }`}
                >
                  {detailModalBatch.isSellable
                    ? `Còn ${formatStockQuantity(detailModalBatch.availableQuantity, detailModalBatch.unitLabel)}`
                    : 'Tạm hết hàng'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="text-xs font-medium text-[#4E5A4C]">Ngày thu hoạch</dt>
                <dd className="font-semibold text-[#111C13]">{detailModalBatch.harvestDate}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="text-xs font-medium text-[#4E5A4C]">Hạn sử dụng</dt>
                <dd className="font-semibold text-[#111C13]">{detailModalBatch.expiryDate}</dd>
              </div>
              {detailModalBatch.isSellable && detailModalBatch.phiDetailLabel && (
                <div className="flex items-center justify-between gap-3 py-3">
                  <dt className="text-xs font-medium text-[#4E5A4C]">Kiểm soát cách ly</dt>
                  <dd className="inline-flex items-center gap-1 font-semibold text-[#14532D]">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
                    <span>{detailModalBatch.phiDetailLabel}</span>
                  </dd>
                </div>
              )}
            </dl>

            <div className="flex flex-wrap items-center justify-end gap-2">
              {detailModalBatch.isSellable &&
                detailModalBatch.batchCode !== selectedBatch.batchCode && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectBatch(detailModalBatch.batchCode)
                      setDetailModalBatch(null)
                    }}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#1E2D1E] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2C422B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
                  >
                    Chọn lô này
                  </button>
                )}
              <button
                type="button"
                onClick={() => setDetailModalBatch(null)}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-[#1E2D1E]/20 bg-white px-5 py-2 text-xs font-semibold text-[#1E2D1E] transition-colors hover:border-[#1E2D1E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
              >
                Đóng
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.04, ease: ORGANIC_EASE }}
      className="min-w-0 space-y-5 lg:col-span-6"
    >
      {/* Title + Origin & Authentic Rating Row */}
      <div className="space-y-2">
        <h1 className="text-balance break-words text-[clamp(1.5rem,2.4vw,2.05rem)] font-bold leading-[1.16] tracking-[-0.025em] text-[#111C13]">
          {product.titleLine1}
        </h1>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs sm:text-[13px]">
          {product.reviewCount > 0 && product.ratingScore && (
            <>
              <a
                href="#verified-reviews"
                className="inline-flex items-center gap-1.5 font-semibold text-[#111C13] underline-offset-4 transition-colors hover:text-[#15803D] focus:outline-none focus-visible:underline"
              >
                <RatingStars
                  rating={product.averageRating}
                  size="md"
                  ariaLabel={`Đánh giá ${product.ratingScore} trên 5 sao`}
                />
                <span className="tabular-nums">{product.ratingScore}</span>
                <span className="font-normal text-[#4E5A4C]">
                  ({product.reviewCount} đánh giá đã mua)
                </span>
              </a>
              <span aria-hidden="true" className="text-[#1E2D1E]/25">
                ·
              </span>
            </>
          )}

          <span className="text-xs font-medium text-[#4E5A4C]">{product.breadcrumbRegion}</span>
        </div>
      </div>

      {/* Price Row */}
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="text-2xl font-bold tracking-tight tabular-nums text-[#111C13] sm:text-[30px]">
          {selectedBatch.priceText}
        </span>
        <span className="text-xs font-medium text-[#4E5A4C] sm:text-sm">
          / {selectedBatch.unitLabel}
        </span>
      </div>

      {/* Compact Inline Harvest Batch Selector (Code Only + 3-Dots "Xem chi tiết" Menu) */}
      <fieldset ref={batchGroupRef} className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <legend className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4E5A4C]">
            Chọn lô thu hoạch
          </legend>
          {sellableBatchCount > 1 && (
            <span className="text-xs font-semibold text-[#15803D]">
              Đang mở bán {sellableBatchCount} lô
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          {product.batches.map((batch) => {
            const isSelected = batch.batchCode === selectedBatch.batchCode
            const isMenuOpen = openMenuBatchCode === batch.batchCode
            return (
              <div
                key={batch.batchCode}
                className={`relative inline-flex items-center rounded-[14px] border transition-all ${
                  !batch.isSellable
                    ? 'cursor-not-allowed border-[#1E2D1E]/12 bg-[#ECEFE6]/80 opacity-45'
                    : isSelected
                      ? 'border-[#1E2D1E] bg-white shadow-[0_10px_24px_-16px_rgba(17,28,19,0.22)]'
                      : 'border-[#1E2D1E]/15 bg-white/75 hover:border-[#1E2D1E]/40 hover:bg-white'
                }`}
              >
                <label
                  className={`inline-flex min-h-[44px] items-center gap-2 py-2 pl-3.5 pr-1 focus-within:outline-none ${
                    batch.isSellable ? 'cursor-pointer' : 'cursor-not-allowed'
                  }`}
                >
                  <input
                    type="radio"
                    name="harvest-batch"
                    value={batch.batchCode}
                    checked={isSelected}
                    disabled={!batch.isSellable}
                    onChange={() => onSelectBatch(batch.batchCode)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isSelected && batch.isSellable
                        ? 'border-[#1E2D1E] bg-[#1E2D1E] text-white'
                        : 'border-[#1E2D1E]/30 bg-transparent'
                    }`}
                  >
                    {isSelected && batch.isSellable && (
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    )}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#111C13]">
                    Lô {batch.batchCode}
                  </span>
                </label>

                {/* 3 Vertical Dots Trigger */}
                <button
                  type="button"
                  onClick={(event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    setOpenMenuBatchCode((prev) =>
                      prev === batch.batchCode ? null : batch.batchCode,
                    )
                  }}
                  aria-label={`Tùy chọn cho lô ${batch.batchCode}`}
                  aria-expanded={isMenuOpen}
                  aria-haspopup="menu"
                  className="inline-flex min-h-[44px] min-w-[36px] cursor-pointer items-center justify-center rounded-r-[13px] px-1.5 text-[#4E5A4C] transition-colors hover:bg-[#F6F7F2] hover:text-[#111C13] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
                >
                  <MoreVertical className="h-4 w-4" aria-hidden="true" />
                </button>

                {/* Dropdown Menu -> "Xem chi tiết" */}
                {isMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-30 mt-1.5 min-w-[144px] overflow-hidden rounded-[12px] border border-[#1E2D1E]/12 bg-white p-1 shadow-[0_14px_30px_-10px_rgba(17,28,19,0.22)]"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setOpenMenuBatchCode(null)
                        setDetailModalBatch(batch)
                      }}
                      className="flex min-h-[40px] w-full cursor-pointer items-center gap-2 rounded-[8px] px-3 py-2 text-left text-xs font-semibold text-[#111C13] transition-colors hover:bg-[#F6F7F2] focus:outline-none focus-visible:bg-[#F6F7F2]"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#4E5A4C]" aria-hidden="true" />
                      <span>Xem chi tiết</span>
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </fieldset>

      {/* Frameless Quantity Row directly below Batch Selector */}
      {selectedBatch.isSellable && (
        <div className="flex items-center gap-4">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#4E5A4C]">
            Số lượng
          </span>
          <div aria-label="Chọn số lượng mua" className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={onDecreaseQuantity}
              disabled={quantity <= 1 || !canPurchase}
              aria-label="Giảm số lượng mua"
              className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full text-[#111C13] transition-colors hover:bg-[#1E2D1E]/8 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="min-w-[32px] text-center text-sm font-bold tabular-nums text-[#111C13]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={onIncreaseQuantity}
              disabled={quantity >= maxSelectableQty || !canPurchase}
              aria-label="Tăng số lượng mua"
              className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full text-[#111C13] transition-colors hover:bg-[#1E2D1E]/8 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Side-by-Side Primary CTA ("Thêm vào giỏ") + Secondary Trace Button */}
      <div className="space-y-2.5 pt-0.5">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={(event: ReactMouseEvent<HTMLButtonElement>) =>
              onAddToCart(event.currentTarget)
            }
            disabled={isPurchaseDisabled}
            className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1E2D1E] px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#2C422B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#1E2D1E]/25 disabled:text-[#111C13]/60"
          >
            <ShoppingCart className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {!selectedBatch.isSellable
                ? 'Tạm hết hàng'
                : !canPurchase
                  ? 'Chỉ dành cho Khách hàng'
                  : 'Thêm vào giỏ'}
            </span>
          </button>

          {selectedBatch.isSellable && (
            <a
              href="#traceability-panel"
              onClick={onOpenTracePanel}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full border border-[#1E2D1E]/22 bg-transparent px-4 py-3 text-xs font-semibold text-[#1E2D1E] transition-colors duration-200 hover:border-[#1E2D1E] hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2 sm:text-[13px]"
            >
              <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Nhật ký lô {selectedBatch.batchCode}</span>
            </a>
          )}
        </div>

        {purchaseDisabledReason && (
          <p className="flex items-start gap-2 rounded-[14px] border border-amber-300/70 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-950">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{purchaseDisabledReason}</span>
          </p>
        )}

        {/* Persistent Live Region for Warning / Error Cart Feedback Only */}
        <div aria-live="polite" aria-atomic="true">
          {cartFeedback && cartFeedback.tone !== 'success' && (
            <div
              role="status"
              className={`flex flex-wrap items-center justify-between gap-2 rounded-[16px] px-4 py-3 text-xs font-semibold ${
                cartFeedback.tone === 'error'
                  ? 'border border-red-200 bg-red-50 text-[#912018]'
                  : 'border border-amber-300/80 bg-amber-50 text-amber-950'
              }`}
            >
              <div className="flex min-w-0 flex-1 items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="break-words">{cartFeedback.message}</span>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {cartFeedback.showCartLink && (
                  <Link
                    to="/cart"
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#1E2D1E] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#2C422B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
                  >
                    <span>Xem giỏ hàng</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={onDismissCartFeedback}
                  aria-label="Đóng thông báo giỏ hàng"
                  className="inline-flex min-h-[44px] min-w-[44px] -mr-2 cursor-pointer items-center justify-center rounded-full opacity-75 transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Deduplicated Category Metadata Chips */}
      {uniqueCategories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#4E5A4C]">
            <Tag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Phân loại:</span>
          </span>
          {uniqueCategories.map((category) => (
            <Link
              key={category}
              to="/products"
              className="rounded-full bg-[#1E2D1E]/6 px-3 py-1 font-medium text-[#1E2D1E] transition-colors hover:bg-[#1E2D1E]/12 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
            >
              {category}
            </Link>
          ))}
        </div>
      )}

      {typeof document !== 'undefined' && createPortal(batchDetailDialog, document.body)}
    </motion.section>
  )
}
