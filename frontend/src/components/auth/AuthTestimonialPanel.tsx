import { ArrowLeft, ArrowRight, Star } from 'lucide-react'
import { useTestimonialCarousel } from '../../hooks/useAuthForms'
import type { AuthCarouselConfig } from '../../types/auth'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface AuthTestimonialPanelProps {
  readonly config: AuthCarouselConfig
  readonly showTestimonial?: boolean
}

export function AuthTestimonialPanel({
  config,
  showTestimonial = true,
}: AuthTestimonialPanelProps) {
  const { activeStory, handlePrev, handleNext } = useTestimonialCarousel(config.stories)

  return (
    <section className="relative z-0 hidden h-full w-full min-h-[540px] flex-col justify-end overflow-hidden bg-surface-container lg:flex">
      <div className="absolute inset-0">
        <ImagePlaceholder
          slot={config.photoSlot}
          className={`h-full w-full border-0 ${
            showTestimonial
              ? 'bg-on-primary-fixed/90 text-surface-container-lowest/70'
              : 'bg-secondary-container/45'
          }`}
        />
      </div>

      {showTestimonial && (
        <>
          {/* Smooth Dark Gradient Scrim */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

          {/* Editorial Quote & Attribution */}
          <div className="relative z-10 p-10 text-surface-container-lowest xl:p-12">
            <blockquote className="mb-8 max-w-2xl text-xl font-semibold leading-relaxed text-surface-container-lowest">
              {activeStory.quote}
            </blockquote>

            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="text-lg font-bold text-surface-container-lowest">
                  {activeStory.author}
                </p>
                <p className="mt-0.5 text-sm text-surface-container-lowest/85">
                  {activeStory.role}
                </p>
                <p className="mt-1 text-xs font-semibold tracking-wide text-tertiary-fixed">
                  {activeStory.region}
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-3">
                <div
                  aria-label="Đánh giá 5 sao"
                  className="flex items-center gap-0.5 text-surface-container-lowest"
                >
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-4 w-4 fill-current" aria-hidden="true" />
                  ))}
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Câu chuyện trước"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-surface-container-lowest/50 text-surface-container-lowest transition-colors hover:border-surface-container-lowest hover:bg-surface-container-lowest/15"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Câu chuyện tiếp theo"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-surface-container-lowest/50 text-surface-container-lowest transition-colors hover:border-surface-container-lowest hover:bg-surface-container-lowest/15"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
