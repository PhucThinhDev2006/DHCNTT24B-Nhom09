import { useState } from 'react'
import { AlertCircle, CheckCircle2, Pencil, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/authContextStore'
import type { VerifiedProductReview } from '../../types/productDetail'
import { RatingStars } from './RatingStars'

export interface VerifiedReviewsSectionProps {
  readonly averageRating: number
  readonly ratingScore: string | null
  readonly reviewCount: number
  readonly reviews: readonly VerifiedProductReview[]
  readonly reviewsError?: string | null
  readonly isRetrying?: boolean
  readonly onRetry?: () => void
}

const INITIAL_VISIBLE_REVIEWS = 4

export function VerifiedReviewsSection({
  averageRating,
  ratingScore,
  reviewCount,
  reviews,
  reviewsError = null,
  isRetrying = false,
  onRetry,
}: VerifiedReviewsSectionProps) {
  const { isAuthenticated, user } = useAuth()
  const [showAll, setShowAll] = useState(false)

  const visibleReviews = showAll ? reviews : reviews.slice(0, INITIAL_VISIBLE_REVIEWS)
  const remainingCount = Math.max(0, reviews.length - INITIAL_VISIBLE_REVIEWS)
  const writeReviewTo =
    isAuthenticated && user?.role.toLowerCase() === 'customer' ? '/orders/mine' : '/auth'

  return (
    <section
      id="verified-reviews"
      aria-labelledby="verified-reviews-heading"
      className="scroll-mt-24 space-y-6 pt-2"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2
          id="verified-reviews-heading"
          className="text-balance text-[clamp(1.35rem,2.1vw,1.8rem)] font-semibold leading-[1.18] tracking-[-0.02em] text-[#111C13]"
        >
          Đánh giá sản phẩm
        </h2>

        {reviewCount > 0 && ratingScore && (
          <div className="flex flex-wrap items-center gap-3 rounded-full bg-white px-4 py-2.5">
            <span className="text-base font-bold tabular-nums text-[#111C13]">
              {ratingScore} / 5.0
            </span>
            <RatingStars rating={averageRating} size="md" />
            <span className="text-xs font-medium text-[#4E5A4C] sm:text-sm">
              {reviewCount} đánh giá xác thực
            </span>
          </div>
        )}
      </div>

      {reviewsError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-red-200 bg-red-50 px-5 py-4 text-sm text-[#912018]"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{reviewsError}</span>
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              disabled={isRetrying}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-[#912018] transition-colors hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRetrying ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isRetrying ? 'Đang tải...' : 'Tải lại đánh giá'}</span>
            </button>
          )}
        </div>
      )}

      {!reviewsError && reviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3.5 py-8 text-center">
          <p className="text-sm font-medium text-[#4E5A4C]/70">Chưa có đánh giá</p>
          <Link
            to={writeReviewTo}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#111C13] px-5 py-2.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#243426] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111C13] focus-visible:ring-offset-2 sm:text-sm"
          >
            <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Viết đánh giá</span>
          </Link>
        </div>
      ) : (
        visibleReviews.length > 0 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {visibleReviews.map((review) => (
                <article
                  key={review.id}
                  className="flex min-w-0 flex-col justify-between gap-4 rounded-[22px] bg-white p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <h3 className="break-words text-base font-semibold text-[#111C13]">
                        {review.authorName}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#4E5A4C]">
                        <span className="inline-flex items-center gap-1 font-medium text-[#15803D]">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Đã mua hàng</span>
                        </span>
                        {review.createdAtText && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{review.createdAtText}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <RatingStars
                      rating={review.rating}
                      size="sm"
                      ariaLabel={`${review.rating} trên 5 sao`}
                    />
                  </div>

                  <p className="break-words text-sm leading-relaxed text-[#4E5A4C] sm:text-[15px]">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </article>
              ))}
            </div>

            {remainingCount > 0 && (
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-[#1E2D1E]/22 bg-white px-6 py-2.5 text-xs font-semibold text-[#1E2D1E] transition-colors hover:border-[#1E2D1E] hover:bg-[#1E2D1E] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2 sm:text-sm"
                >
                  {showAll ? 'Thu gọn đánh giá' : `Xem thêm ${remainingCount} đánh giá`}
                </button>
              </div>
            )}
          </div>
        )
      )}
    </section>
  )
}
