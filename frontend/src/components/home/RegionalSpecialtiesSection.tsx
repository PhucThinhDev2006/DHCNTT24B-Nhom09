import { ArrowLeft, ArrowRight } from 'lucide-react'
import { FEATURED_BATCH_PRODUCTS, REGION_FILTER_OPTIONS } from '../../data/homeData'
import { useRegionalFilter } from '../../hooks/useRegionalFilter'
import type { FeaturedBatchProduct } from '../../types/home'
import { ProductBatchCard } from './ProductBatchCard'

export interface RegionalSpecialtiesSectionProps {
  readonly products?: readonly FeaturedBatchProduct[]
}

export function RegionalSpecialtiesSection({
  products = FEATURED_BATCH_PRODUCTS,
}: RegionalSpecialtiesSectionProps) {
  const { selectedRegion, orderedProducts, handleSelectRegion, handlePrev, handleNext } =
    useRegionalFilter(products)

  return (
    <section id="dac-san" className="space-y-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-widest text-secondary">
            BỘ SƯU TẬP MÙA VỤ
          </span>
          <h2 className="text-3xl font-extrabold uppercase tracking-tight text-on-primary-fixed sm:text-4xl">
            ĐẶC SẢN CHUẨN 3 MIỀN
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-end">
          <div role="tablist" aria-label="Lọc đặc sản theo vùng miền" className="flex flex-wrap gap-2">
            {REGION_FILTER_OPTIONS.map((option) => {
              const isSelected = selectedRegion === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectRegion(option.value)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition-colors duration-200 ${
                    isSelected
                      ? 'bg-on-primary-fixed text-surface-container-lowest'
                      : 'bg-surface-container-high text-on-surface-variant hover:bg-secondary-container'
                  }`}
                >
                  {option.label}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Đặc sản trước"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-on-primary-fixed bg-surface-container-lowest text-on-primary-fixed transition-colors hover:bg-secondary-container"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Đặc sản tiếp theo"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-on-primary-fixed text-surface-container-lowest transition-colors hover:bg-tertiary"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {orderedProducts.map((product) => (
          <ProductBatchCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
