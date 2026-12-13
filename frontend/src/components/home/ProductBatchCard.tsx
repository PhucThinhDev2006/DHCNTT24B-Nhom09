import { QrCode } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { FeaturedBatchProduct } from '../../types/home'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface ProductBatchCardProps {
  readonly product: FeaturedBatchProduct
}

export function ProductBatchCard({ product }: ProductBatchCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-3xl bg-secondary-fixed/75 p-6">
      <div>
        <div className="organic-card-cutout relative mb-5 h-56 overflow-hidden rounded-2xl">
          <ImagePlaceholder slot={product.imageSlot} className="h-full w-full rounded-2xl" />
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-tertiary-container px-3 py-1 text-[11px] font-bold text-on-tertiary-container">
            {product.primaryBadge}
          </span>
          <span className="rounded-full bg-tertiary-fixed px-3 py-1 text-[11px] font-bold text-on-tertiary-fixed">
            {product.safetyBadge}
          </span>
        </div>

        <h3 className="mb-1 text-xl font-extrabold leading-snug text-on-primary-fixed">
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
            {product.priceText} {product.unitLabel}
          </span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-on-primary-fixed px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-surface-container-lowest transition-colors duration-200 hover:bg-tertiary"
        >
          <span>XEM LÔ &amp; QR</span>
          <QrCode className="h-4 w-4" />
        </Link>
      </div>
    </article>
  )
}
