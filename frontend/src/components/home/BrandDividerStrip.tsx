import { BRAND_DIVIDER_CONTENT } from '../../data/homeData'
import type { ImageSlot } from '../../types/home'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface BrandDividerStripProps {
  readonly pillSlot?: ImageSlot
}

export function BrandDividerStrip({
  pillSlot = BRAND_DIVIDER_CONTENT.pillSlot,
}: BrandDividerStripProps) {
  return (
    <section className="py-6">
      <div className="flex items-center gap-4 sm:gap-6">
        <div className="h-px flex-1 bg-outline-variant" />
        <div className="flex flex-wrap items-center justify-center gap-3 text-center sm:gap-4">
          <span className="text-2xl font-extrabold uppercase tracking-tight text-on-primary-fixed sm:text-4xl">
            {BRAND_DIVIDER_CONTENT.solidText}
          </span>
          <ImagePlaceholder
            slot={pillSlot}
            compact
            className="inline-flex h-9 w-20 overflow-hidden rounded-full border border-secondary-container sm:h-12 sm:w-28"
          />
          <span className="text-outline-brand text-2xl font-extrabold uppercase tracking-tight sm:text-4xl">
            {BRAND_DIVIDER_CONTENT.outlinedText}
          </span>
        </div>
        <div className="h-px flex-1 bg-outline-variant" />
      </div>
    </section>
  )
}
