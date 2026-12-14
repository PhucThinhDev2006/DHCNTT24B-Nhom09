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
        </div>
        <div className="h-px flex-1 bg-outline-variant" />
      </div>
    </section>
  )
}
