import { QrCode } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { FeaturedBatchProduct } from '../../types/home'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface ProductBatchCardProps {
  readonly product: FeaturedBatchProduct
}

export function ProductBatchCard({ product }: ProductBatchCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-3xl bg-secondary-fixed p-5 transition-transform duration-200 hover:-translate-y-0.5">
      <div className="space-y-4">
        <div className="organic-card-cutout h-52 w-full overflow-hidden rounded-2xl">
          <ImagePlaceholder slot={product.imageSlot} className="h-full w-full rounded-2xl" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-tertiary px-3 py-1 text-[11px] font-bold text-surface-container-lowest">
            {product.primaryBadge}
          </span>
          <span className="rounded-full bg-tertiary-fixed/70 px-3 py-1 text-[11px] font-bold text-on-tertiary-fixed">
            {product.safetyBadge}
          </span>
        </div>

        <div className="space-y-1">
          <h3 className="text-lg font-extrabold leading-snug text-on-primary-fixed">
            {product.name}
          </h3>
          <p className="text-xs font-medium text-on-secondary-fixed-variant">
            {product.cooperativeName} · {product.provinceName} ({product.regionLabel})
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4 border-t border-outline-variant/40 pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-tech rounded-lg bg-surface-container-lowest px-2.5 py-1 text-xs font-semibold text-on-primary-fixed">
            {product.batchCode}
          </span>
          <p className="text-sm font-extrabold text-tertiary">
            {product.priceText}{' '}
            <span className="text-xs font-medium text-on-surface-variant">{product.unitLabel}</span>
          </p>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-on-primary-fixed px-5 py-3 text-xs font-bold uppercase tracking-wider text-surface-container-lowest transition-colors duration-200 hover:bg-tertiary active:scale-[0.99]"
        >
          <span>XEM LÔ &amp; QR</span>
          <QrCode className="h-4 w-4" />
        </Link>
      </div>
    </article>
  )
}
