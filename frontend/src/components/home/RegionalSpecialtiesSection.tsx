import { ArrowLeft, ArrowRight } from 'lucide-react'
import { motion, type Variants } from 'motion/react'
import { FEATURED_BATCH_PRODUCTS, REGION_FILTER_OPTIONS } from '../../data/homeData'
import { useRegionalFilter } from '../../hooks/useRegionalFilter'
import { ORGANIC_EASE, SCROLL_VIEWPORT, waterRiseVariants } from '../../lib/motion'
import type { FeaturedBatchProduct } from '../../types/home'
import { ProductBatchCard } from './ProductBatchCard'

const headingContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.12,
      staggerChildren: 0.22,
    },
  },
}

const headingItemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 1.0,
      ease: ORGANIC_EASE,
    },
  },
}

const filterContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.22,
      staggerChildren: 0.14,
    },
  },
}

const filterChipVariants: Variants = {
  hidden: { opacity: 0, x: 40 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.85,
      ease: ORGANIC_EASE,
    },
  },
}

const arrowGroupVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.3,
      staggerChildren: 0.2,
    },
  },
}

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
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <motion.div
          variants={headingContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={SCROLL_VIEWPORT}
        >
          <motion.span
            variants={headingItemVariants}
            className="block text-xs font-bold uppercase tracking-widest text-tertiary"
          >
            Collections
          </motion.span>
          <motion.h2
            variants={headingItemVariants}
            className="mt-1 text-3xl font-extrabold uppercase leading-tight tracking-tight text-on-primary-fixed sm:text-4xl"
          >
            ĐẶC SẢN NỔI BẬT
          </motion.h2>
        </motion.div>

        <motion.div
          role="tablist"
          aria-label="Lọc đặc sản theo vùng miền"
          variants={filterContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={SCROLL_VIEWPORT}
          className="flex flex-wrap items-center gap-2"
        >
          {REGION_FILTER_OPTIONS.map((option) => {
            const isSelected = selectedRegion === option.value
            return (
              <motion.button
                key={option.value}
                variants={filterChipVariants}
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
              </motion.button>
            )
          })}
        </motion.div>

        <motion.div
          variants={arrowGroupVariants}
          initial="hidden"
          whileInView="visible"
          viewport={SCROLL_VIEWPORT}
          className="hidden items-center gap-3 sm:flex"
        >
          <div className="overflow-hidden p-0.5">
            <motion.button
              variants={waterRiseVariants}
              type="button"
              onClick={handlePrev}
              aria-label="Trước"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-on-primary-fixed bg-surface-container-lowest text-on-primary-fixed transition-colors hover:bg-secondary-container"
            >
              <ArrowLeft className="h-4 w-4" />
            </motion.button>
          </div>
          <div className="overflow-hidden p-0.5">
            <motion.button
              variants={waterRiseVariants}
              type="button"
              onClick={handleNext}
              aria-label="Tiếp theo"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-on-primary-fixed text-surface-container-lowest transition-colors hover:bg-tertiary"
            >
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {orderedProducts.map((product) => (
          <ProductBatchCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
