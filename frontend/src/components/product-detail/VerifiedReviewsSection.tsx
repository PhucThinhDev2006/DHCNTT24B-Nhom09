import { Star } from 'lucide-react'
import { motion } from 'motion/react'
import { ORGANIC_EASE, SCROLL_VIEWPORT } from '../../lib/motion'
import type { VerifiedProductReview } from '../../types/productDetail'

export interface VerifiedReviewsSectionProps {
  readonly ratingScore: string
  readonly reviewCount: number
  readonly reviews: readonly VerifiedProductReview[]
}

export function VerifiedReviewsSection({
  ratingScore,
  reviewCount,
  reviews,
}: VerifiedReviewsSectionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={SCROLL_VIEWPORT}
      transition={{ duration: 0.9, delay: 0.1, ease: ORGANIC_EASE }}
      className="space-y-6 pt-2"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-2xl font-bold text-on-primary-fixed">Phản hồi</h2>

        <div className="flex flex-wrap items-center gap-3 rounded-full bg-surface-container-low px-4 py-2.5">
          {reviewCount > 0 ? (
            <>
              <span className="text-lg font-bold text-on-surface">{ratingScore} / 5.0</span>
              <div className="flex items-center gap-0.5 text-tertiary" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <span className="text-sm text-on-surface-variant">
                {reviewCount} đánh giá từ khách đã mua
              </span>
            </>
          ) : (
            <span className="text-sm font-medium text-on-surface-variant">Chưa có đánh giá</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {reviews.map((review) => (
          <article
            key={review.id}
            className="space-y-4 rounded-3xl bg-surface-container-low p-6 sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <h3 className="text-lg font-bold text-on-surface">{review.authorName}</h3>
                <span className="font-mono-tech text-xs font-medium text-on-surface-variant/60">
                  {review.purchasedBatchCode}
                </span>
              </div>
              <div
                className="flex items-center gap-0.5 text-tertiary"
                aria-label={`${review.rating} trên 5 sao`}
              >
                {Array.from({ length: review.rating }).map((_, index) => (
                  <Star key={index} className="h-4 w-4 fill-current" />
                ))}
              </div>
            </div>

            <p className="text-base leading-relaxed text-on-surface-variant">
              &ldquo;{review.comment}&rdquo;
            </p>
          </article>
        ))}
      </div>
    </motion.section>
  )
}
