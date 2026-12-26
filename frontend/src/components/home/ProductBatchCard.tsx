import { ArrowRight, Star } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ORGANIC_EASE, SCROLL_VIEWPORT } from '../../lib/motion'
import type { FeaturedBatchProduct } from '../../types/home'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface ProductBatchCardProps {
  readonly product: FeaturedBatchProduct
}

export function ProductBatchCard({ product }: ProductBatchCardProps) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={SCROLL_VIEWPORT}
      whileHover={{
        y: -10,
        scale: 1.015,
        transition: { type: 'spring', stiffness: 320, damping: 24 },
      }}
      whileTap={{
        scale: 0.99,
        transition: { type: 'spring', stiffness: 400, damping: 28 },
      }}
      transition={{
        duration: 1.0,
        delay: 0.12,
        ease: ORGANIC_EASE,
        layout: { duration: 0.5, ease: ORGANIC_EASE },
      }}
      className="group rounded-3xl border border-transparent bg-secondary-fixed/75 transition-[background-color,border-color,box-shadow] duration-300 hover:border-outline-variant/80 hover:bg-secondary-fixed hover:shadow-[0_24px_44px_-14px_rgba(21,82,13,0.2),0_10px_20px_-8px_rgba(27,28,27,0.12)]"
    >
      <Link
        to={`/products/${product.detailProductId ?? product.id}`}
        className="flex h-full flex-col justify-between rounded-3xl p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
      >
        <div>
          <div className="organic-card-cutout relative mb-5 h-56 overflow-hidden rounded-2xl">
            <ImagePlaceholder
              slot={product.imageSlot}
              className="h-full w-full rounded-2xl transition-transform duration-500 ease-out group-hover:scale-105"
            />
          </div>

          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-tertiary-container px-3 py-1 text-[11px] font-bold text-on-tertiary-container">
                {product.primaryBadge}
              </span>
              <span className="rounded-full bg-tertiary-fixed px-3 py-1 text-[11px] font-bold text-on-tertiary-fixed">
                {product.safetyBadge}
              </span>
            </div>

            {product.reviewCount > 0 ? (
              <span
                aria-label={`Đánh giá ${product.ratingScore} sao từ ${product.reviewCount} lượt`}
                className="inline-flex items-center gap-1 rounded-full bg-surface-container-lowest/85 px-2.5 py-1 text-[11px] font-bold text-on-primary-fixed"
              >
                <Star className="h-3 w-3 fill-tertiary text-tertiary" aria-hidden="true" />
                <span>{product.ratingScore}</span>
                <span className="font-medium text-on-surface-variant">({product.reviewCount})</span>
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-surface-container-lowest/85 px-2.5 py-1 text-[11px] font-medium text-on-surface-variant">
                Chưa có đánh giá
              </span>
            )}
          </div>

          <h3 className="mb-1 text-balance text-xl font-extrabold leading-snug text-on-primary-fixed">
            {product.name}
          </h3>
          <p className="mb-4 text-xs font-medium text-on-surface-variant">
            {product.cooperativeName} • {product.provinceName} ({product.regionLabel})
          </p>
        </div>

        <div className="space-y-4 border-t border-outline-variant/40 pt-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-tech rounded-lg bg-surface-container-lowest px-2.5 py-1 text-xs font-semibold text-on-primary-fixed">
              {product.batchCode}
            </span>
            <span className="text-base font-extrabold text-tertiary">
              <span className="text-xs font-semibold text-on-surface-variant">Từ </span>
              {product.priceText} {product.unitLabel}
            </span>
          </div>

          <span className="flex w-full items-center justify-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-3.5 text-xs font-bold tracking-wider text-surface-container-lowest transition-colors duration-200 group-hover:bg-surface-container-lowest group-hover:text-on-primary-fixed">
            <span>Xem chi tiết</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </motion.article>
  )
}
