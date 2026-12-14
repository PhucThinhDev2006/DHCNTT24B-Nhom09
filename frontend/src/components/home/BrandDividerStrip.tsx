import { motion } from 'motion/react'
import { BRAND_DIVIDER_CONTENT } from '../../data/homeData'
import { ORGANIC_EASE, SCROLL_VIEWPORT, waterRiseVariants } from '../../lib/motion'
import type { ImageSlot } from '../../types/home'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface BrandDividerStripProps {
  readonly pillSlot?: ImageSlot
}

export function BrandDividerStrip({
  pillSlot = BRAND_DIVIDER_CONTENT.pillSlot,
}: BrandDividerStripProps) {
  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={SCROLL_VIEWPORT}
      className="py-6"
    >
      <div className="flex items-center gap-4 sm:gap-6">
        <motion.div
          variants={{
            hidden: { scaleX: 0, opacity: 0 },
            visible: {
              scaleX: 1,
              opacity: 1,
              transition: { duration: 1.15, delay: 0.12, ease: ORGANIC_EASE },
            },
          }}
          className="h-px flex-1 origin-right bg-outline-variant"
        />

        <div className="overflow-hidden py-1">
          <motion.div
            variants={waterRiseVariants}
            transition={{ duration: 1.25, delay: 0.15, ease: ORGANIC_EASE }}
            className="flex flex-wrap items-center justify-center gap-3 text-center sm:gap-4"
          >
            <span className="text-2xl font-extrabold uppercase tracking-tight text-on-primary-fixed sm:text-4xl">
              {BRAND_DIVIDER_CONTENT.solidText}
            </span>
            <span className="relative inline-flex h-[40px] w-[84px] overflow-hidden rounded-full sm:h-[52px] sm:w-[116px]">
              <ImagePlaceholder
                slot={pillSlot}
                compact
                className="h-full w-full scale-110 object-center"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[2.5px] rounded-full border border-white/80"
              />
            </span>
            <span className="text-outline-brand text-2xl font-extrabold uppercase tracking-tight sm:text-4xl">
              {BRAND_DIVIDER_CONTENT.outlinedText}
            </span>
          </motion.div>
        </div>

        <motion.div
          variants={{
            hidden: { scaleX: 0, opacity: 0 },
            visible: {
              scaleX: 1,
              opacity: 1,
              transition: { duration: 1.15, delay: 0.12, ease: ORGANIC_EASE },
            },
          }}
          className="h-px flex-1 origin-left bg-outline-variant"
        />
      </div>
    </motion.section>
  )
}
