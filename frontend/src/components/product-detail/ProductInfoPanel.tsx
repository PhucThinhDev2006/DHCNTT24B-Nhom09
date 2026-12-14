import {
  CheckCircle2,
  Leaf,
  Minus,
  Package,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
} from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ORGANIC_EASE } from '../../lib/motion'
import type { ProductDetailItem, ProductHarvestBatch } from '../../types/productDetail'

export interface ProductInfoPanelProps {
  readonly product: ProductDetailItem
  readonly selectedBatch: ProductHarvestBatch
  readonly quantity: number
  readonly cartFeedback: string | null
  readonly onDecreaseQuantity: () => void
  readonly onIncreaseQuantity: () => void
  readonly onAddToCart: () => void
}

export function ProductInfoPanel({
  product,
  selectedBatch,
  quantity,
  cartFeedback,
  onDecreaseQuantity,
  onIncreaseQuantity,
  onAddToCart,
}: ProductInfoPanelProps) {
  return (
    <motion.section
      initial={{ opacity: 0, x: 28 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.72, delay: 0.08, ease: ORGANIC_EASE }}
      className="space-y-6 lg:col-span-6"
    >
      {/* Breadcrumb */}
      <nav
        aria-label="Đường dẫn điều hướng"
        className="flex flex-wrap items-center gap-1.5 text-sm text-on-surface-variant"
      >
        <Link to="/" className="transition-colors hover:text-on-surface">
          Trang chủ
        </Link>
        <span aria-hidden="true">/</span>
        <a href="/#dac-san" className="transition-colors hover:text-on-surface">
          {product.breadcrumbRegion}
        </a>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-on-surface">{product.fullName}</span>
      </nav>

      {/* Product Title */}
      <h1 className="text-3xl font-extrabold leading-[1.15] tracking-tight text-on-primary-fixed md:text-4xl">
        {product.titleLine1}
        <br />
        {product.titleLine2}
      </h1>

      {/* Rating & Batch Code Row */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-0.5 text-tertiary" aria-label={`Đánh giá ${product.ratingScore} trên 5 sao`}>
          {Array.from({ length: 5 }).map((_, index) => (
            <Star key={index} className="h-4 w-4 fill-current" />
          ))}
        </div>
        <span className="text-sm text-on-surface-variant">
          ({product.reviewCount} đánh giá xác thực)
        </span>
        <span className="font-mono-tech rounded-full bg-secondary-container px-3 py-1 text-xs font-bold text-on-secondary-fixed">
          {selectedBatch.batchCode}
        </span>
      </div>

      {/* Price Row */}
      <div className="flex items-baseline gap-3">
        <span className="text-4xl font-extrabold tracking-tight text-on-primary-fixed">
          {selectedBatch.priceText}
        </span>
        <span className="text-sm text-on-surface-variant">
          Giá / 1 {selectedBatch.unitLabel}
        </span>
      </div>

      <hr className="border-outline-variant/50" />

      {/* 4-Row Structured Key-Value Specification Table */}
      <div className="space-y-4 text-sm">
        <div className="grid grid-cols-1 items-start gap-1 sm:grid-cols-12 sm:gap-4">
          <div className="font-medium text-on-surface-variant sm:col-span-5">
            Chứng nhận &amp; Vùng trồng:
          </div>
          <div className="flex items-start gap-2 font-medium text-on-surface sm:col-span-7">
            <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-tertiary" />
            <span>{product.certificationSummary}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-1 sm:grid-cols-12 sm:gap-4">
          <div className="font-medium text-on-surface-variant sm:col-span-5">Hợp tác xã:</div>
          <div className="flex flex-wrap items-center gap-2 font-medium text-on-surface sm:col-span-7">
            <Store className="h-4 w-4 shrink-0 text-secondary" />
            <span>{product.cooperativeName}</span>
            <span className="rounded-full bg-tertiary-fixed px-2.5 py-0.5 text-[11px] font-bold text-on-tertiary-fixed-variant">
              {product.cooperativeStatus}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-1 sm:grid-cols-12 sm:gap-4">
          <div className="font-medium text-on-surface-variant sm:col-span-5">Lô thu hoạch:</div>
          <div className="flex items-start gap-2 text-on-surface sm:col-span-7">
            <Package className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
            <span>
              <strong className="font-mono-tech text-xs font-bold">
                {selectedBatch.batchCode}
              </strong>{' '}
              · Thu hoạch {selectedBatch.harvestDate} · HSD {selectedBatch.expiryDate}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-1 sm:grid-cols-12 sm:gap-4">
          <div className="font-medium text-on-surface-variant sm:col-span-5">
            An toàn &amp; Truy xuất:
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:col-span-7">
            <ShieldCheck className="h-4 w-4 shrink-0 text-tertiary" />
            <span className="rounded-full bg-secondary-container px-2.5 py-1 text-[11px] font-bold text-on-secondary-fixed">
              {selectedBatch.safetyBadgeLabel}
            </span>
            <span className="rounded-full bg-tertiary-fixed px-2.5 py-1 text-[11px] font-bold text-on-tertiary-fixed-variant">
              {selectedBatch.phiStatusLabel} ({selectedBatch.phiDetailLabel})
            </span>
          </div>
        </div>
      </div>

      <hr className="border-outline-variant/50" />

      {/* Quantity Selector Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="text-base font-semibold text-on-surface">Số lượng</span>
          <div className="inline-flex items-center rounded-full border border-outline-variant bg-surface-container-lowest px-2 py-1">
            <button
              type="button"
              onClick={onDecreaseQuantity}
              disabled={quantity <= 1}
              aria-label="Giảm số lượng"
              className="flex h-8 w-8 items-center justify-center rounded-full text-on-surface transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-[84px] px-4 text-center text-sm font-bold text-on-surface">
              {quantity} {selectedBatch.unitLabel}
            </span>
            <button
              type="button"
              onClick={onIncreaseQuantity}
              disabled={quantity >= selectedBatch.availableQuantity}
              aria-label="Tăng số lượng"
              className="flex h-8 w-8 items-center justify-center rounded-full text-on-surface transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
        <span className="text-sm text-on-surface-variant">
          Còn {selectedBatch.availableQuantity} {selectedBatch.unitLabel} trong lô
        </span>
      </div>

      {/* Stacked Full-Width Pill Action Buttons */}
      <div className="space-y-3 pt-1">
        <button
          type="button"
          onClick={onAddToCart}
          className="flex w-full items-center justify-center gap-2.5 rounded-full bg-on-primary-fixed px-6 py-4 text-sm font-bold tracking-wider text-surface-container-lowest transition-colors hover:bg-tertiary active:scale-[0.99]"
        >
          <ShoppingCart className="h-5 w-5" />
          <span>THÊM VÀO GIỎ HÀNG</span>
        </button>

        <a
          href="#traceability-bento"
          className="flex w-full items-center justify-center gap-2.5 rounded-full border border-on-primary-fixed bg-transparent px-6 py-4 text-sm font-bold tracking-wider text-on-primary-fixed transition-colors hover:bg-surface-container"
        >
          <QrCode className="h-5 w-5" />
          <span>TRUY XUẤT LÔ &amp; XEM NHẬT KÝ QR</span>
        </a>

        {cartFeedback && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-2xl bg-tertiary-fixed/65 px-4 py-3 text-xs font-semibold text-on-tertiary-fixed"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{cartFeedback}</span>
          </div>
        )}
      </div>

      {/* Bottom Categories Row */}
      <div className="flex flex-wrap items-center gap-1.5 pt-2 text-sm text-on-surface-variant">
        <span className="font-medium text-on-surface">Danh mục:</span>
        {product.categories.map((category, index) => (
          <span key={category} className="inline-flex items-center">
            <a href="/#dac-san" className="text-tertiary transition-colors hover:underline">
              {category}
            </a>
            {index < product.categories.length - 1 && <span>,&nbsp;</span>}
          </span>
        ))}
      </div>
    </motion.section>
  )
}
