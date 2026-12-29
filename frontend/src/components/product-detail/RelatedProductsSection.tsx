import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { searchCatalogProductsApi, type CatalogProductApiDto } from '../../api/catalogApi'
import { formatVnd } from '../../data/checkoutData'
import type { FeaturedBatchProduct } from '../../types/home'
import {
  normalizeCertificationLabel,
  resolveCardImageSlot,
} from '../../utils/productImageMapper'
import { ProductBatchCard } from '../home/ProductBatchCard'

export interface RelatedProductsSectionProps {
  readonly currentProductId: string
}

const MAX_RELATED_ITEMS = 4

function mapCatalogDtoToCard(dto: CatalogProductApiDto): FeaturedBatchProduct {
  const normalizedCerts = dto.certifications.map(normalizeCertificationLabel)
  const region: 'North' | 'Central' | 'South' =
    dto.regionId === 1 ? 'North' : dto.regionId === 2 ? 'Central' : 'South'

  return {
    id: dto.productId,
    detailProductId: dto.productId,
    name: normalizeCertificationLabel(dto.name),
    cooperativeName: dto.cooperativeName,
    provinceName: dto.provinceName,
    region,
    regionLabel: dto.regionName,
    batchCode: '',
    lowestPrice: Number(dto.minPrice),
    priceText: formatVnd(Number(dto.minPrice)),
    unitLabel: dto.unit,
    ratingScore: dto.reviewCount > 0 ? Number(dto.averageRating).toFixed(1) : '0.0',
    reviewCount: dto.reviewCount,
    primaryBadge: normalizedCerts[0] ?? 'Đạt chuẩn',
    safetyBadge: 'PHI',
    certifications: normalizedCerts,
    imageSlot: resolveCardImageSlot(dto.name, dto.productId, dto.primaryImageUrl),
  }
}

export function RelatedProductsSection({ currentProductId }: RelatedProductsSectionProps) {
  const [products, setProducts] = useState<readonly FeaturedBatchProduct[]>([])

  useEffect(() => {
    const controller = new AbortController()

    searchCatalogProductsApi({ page: 1, pageSize: 8 }, controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return
        const filtered = response.items
          .filter((item) => item.productId !== currentProductId)
          .slice(0, MAX_RELATED_ITEMS)
          .map(mapCatalogDtoToCard)
        setProducts(filtered)
      })
      .catch(() => {
        // Keep PDP clean if recommendations fail to load
      })

    return () => controller.abort()
  }, [currentProductId])

  if (products.length === 0) {
    return null
  }

  return (
    <section
      aria-labelledby="related-products-heading"
      className="space-y-6 border-t border-[#1E2D1E]/12 pt-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2
          id="related-products-heading"
          className="text-balance text-[clamp(1.35rem,2.1vw,1.8rem)] font-semibold leading-[1.18] tracking-[-0.02em] text-[#111C13]"
        >
          Có thể bạn cũng thích
        </h2>

        <Link
          to="/products"
          className="group inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#1E2D1E] transition-colors hover:text-[#15803D] focus:outline-none focus-visible:underline sm:text-sm"
        >
          <span>Xem tất cả</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>

      {/* Strictly 1 Horizontal Row (Horizontal scroll on narrow screens, 4-column single row on desktop) */}
      <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:pb-0">
        {products.map((item) => (
          <div
            key={item.id}
            className="w-[240px] shrink-0 snap-start sm:w-[260px] lg:w-auto lg:shrink"
          >
            <ProductBatchCard product={item} />
          </div>
        ))}
      </div>
    </section>
  )
}
