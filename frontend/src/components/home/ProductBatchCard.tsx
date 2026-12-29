import { ShoppingCart } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { FeaturedBatchProduct } from '../../types/home'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface ProductBatchCardProps {
  readonly product: FeaturedBatchProduct
}

export function ProductBatchCard({ product }: ProductBatchCardProps) {
  return (
    <article className="group flex flex-col">
      <Link
        to={`/products/${product.detailProductId ?? product.id}`}
        className="flex h-full cursor-pointer flex-col rounded-[24px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F6F7F2]"
      >
        {/* Frameless Rounded Photo with Inverted Bottom-Right Cutout Notch & Leaf Cart Button */}
        <div className="relative aspect-[1/0.94] w-full overflow-hidden rounded-[24px] bg-[#E8ECE2]">
          <ImagePlaceholder
            slot={product.imageSlot}
            className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />

          {/* Bottom-Right Concave Cutout Pocket Matching Page Surface (#F6F7F2) */}
          <div className="absolute bottom-0 right-0 z-10 rounded-tl-[26px] bg-[#F6F7F2] pl-3 pt-3">
            {/* Top-Right Concave Fillet */}
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -top-[19.5px] right-0 block h-[20px] w-[20px]"
            >
              <path d="M 20 0 L 20 20 L 0 20 A 20 20 0 0 0 20 0 Z" fill="#F6F7F2" />
            </svg>

            {/* Bottom-Left Concave Fillet */}
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 -left-[19.5px] block h-[20px] w-[20px]"
            >
              <path d="M 20 0 L 20 20 L 0 20 A 20 20 0 0 0 20 0 Z" fill="#F6F7F2" />
            </svg>

            {/* Signature Leaf-Drop Dark Cart Badge */}
            <span
              aria-hidden="true"
              className="flex h-[52px] w-[52px] items-center justify-center rounded-tl-[18px] rounded-tr-[4px] rounded-br-[18px] rounded-bl-[14px] bg-[#141918] text-white transition-colors duration-200 group-hover:bg-[#1E2D1E]"
            >
              <ShoppingCart className="h-[18px] w-[18px]" strokeWidth={2} />
            </span>
          </div>
        </div>

        {/* Strictly 3 Fields Below Photo: Name, Price, Cooperative Name */}
        <div className="mt-3.5 space-y-1 px-0.5">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="truncate text-[16px] font-bold leading-snug tracking-[-0.01em] text-[#141A15] transition-colors duration-200 group-hover:text-[#15520D] sm:text-[17px]">
              {product.name}
            </h3>
            <span className="shrink-0 text-[16px] font-bold tracking-[-0.01em] text-[#141A15] sm:text-[17px]">
              {product.priceText}
            </span>
          </div>

          <p className="truncate text-xs text-[#646D64]">{product.cooperativeName}</p>
        </div>
      </Link>
    </article>
  )
}
