import { useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { ORGANIC_EASE } from '../../lib/motion'
import type { ProductNutritionMetric } from '../../types/productDetail'

export interface ProductNutritionSectionProps {
  readonly metrics: readonly ProductNutritionMetric[]
}

export function ProductNutritionSection({ metrics }: ProductNutritionSectionProps) {
  const contentId = useId()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <section aria-labelledby="product-nutrition-heading">
      {/* Minimal Frameless Accordion Row Header */}
      <h3 id="product-nutrition-heading">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls={contentId}
          className="flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-[#111C13] transition-colors hover:text-[#15803D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F7F2]"
        >
          <span className="text-base font-bold tracking-[-0.015em] sm:text-lg">
            Đặc tính &amp; chỉ số chất lượng
          </span>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-[#4E5A4C] transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-[#111C13]' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      </h3>

      {/* Collapsible Inline Key: Value Specifications */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={contentId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: ORGANIC_EASE }}
            className="overflow-hidden"
          >
            <ul className="grid grid-cols-1 gap-x-10 gap-y-2.5 pb-6 pt-1 sm:grid-cols-2">
              {metrics.map((metric) => (
                <li
                  key={metric.label}
                  className="min-w-0 break-words text-sm leading-relaxed text-[#4E5A4C]"
                >
                  <strong className="font-semibold text-[#111C13]">{metric.label}:</strong>{' '}
                  <span>{metric.value}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
