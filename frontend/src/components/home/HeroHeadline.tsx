import { HERO_CONTENT } from '../../data/homeData'
import type { ImageSlot } from '../../types/home'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface HeroHeadlineProps {
  readonly leafPillSlot?: ImageSlot
}

export function HeroHeadline({ leafPillSlot = HERO_CONTENT.leafPillSlot }: HeroHeadlineProps) {
  return (
    <div className="max-w-5xl">
      <h1 className="text-4xl font-extrabold leading-[1.06] tracking-tight text-on-primary-fixed sm:text-6xl lg:text-7xl">
        <span className="block">{HERO_CONTENT.headlineLine1}</span>
        <span className="mt-1 flex flex-wrap items-center gap-3 sm:gap-4">
          <span>{HERO_CONTENT.headlineBrand}</span>
          <span className="relative inline-flex h-[46px] w-[108px] translate-y-[2px] overflow-hidden rounded-full sm:h-[64px] sm:w-[152px]">
            <ImagePlaceholder
              slot={leafPillSlot}
              compact
              className="h-full w-full scale-110 object-center"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[3px] rounded-full border border-white/80"
            />
          </span>
          <span aria-label={HERO_CONTENT.headlineSuffix}>
            <span className="text-ocop-o1">O</span>
            <span className="text-ocop-c">C</span>
            <span className="text-ocop-o2">O</span>
            <span className="text-ocop-p">P</span>
          </span>
        </span>
      </h1>
    </div>
  )
}
