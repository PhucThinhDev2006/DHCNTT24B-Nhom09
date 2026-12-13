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
    <div className="flex items-center justify-center gap-4 py-2">
      <div className="hidden h-px flex-1 bg-outline-variant/60 sm:block" />
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        <span className="text-2xl font-extrabold uppercase tracking-tight text-on-primary-fixed sm:text-3xl">
          {BRAND_DIVIDER_CONTENT.solidText}
        </span>
        <ImagePlaceholder
          slot={pillSlot}
          compact
          className="h-9 w-20 rounded-full border border-outline-variant/60 sm:w-24"
        />
        <span className="text-outline-brand text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
          {BRAND_DIVIDER_CONTENT.outlinedText}
        </span>
      </div>
      <div className="hidden h-px flex-1 bg-outline-variant/60 sm:block" />
    </div>
  )
}
