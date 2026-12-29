import { Star } from 'lucide-react'

export interface RatingStarsProps {
  readonly rating: number
  readonly size?: 'sm' | 'md'
  readonly ariaLabel?: string
}

/**
 * Renders an honest 5-star visual scale (full, half, and muted empty stars)
 * so 3/5 vs 4.5/5 vs 5/5 is immediately scannable without inflating scores.
 */
export function RatingStars({ rating, size = 'sm', ariaLabel }: RatingStarsProps) {
  const clamped = Math.max(0, Math.min(5, rating))
  const iconSize = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'

  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    >
      {Array.from({ length: 5 }).map((_, index) => {
        const fillAmount = clamped - index
        if (fillAmount >= 0.75) {
          return (
            <Star
              key={index}
              className={`${iconSize} fill-[#D99B16] text-[#D99B16]`}
              aria-hidden="true"
            />
          )
        }
        if (fillAmount >= 0.25) {
          return (
            <span key={index} className={`relative inline-flex ${iconSize}`} aria-hidden="true">
              <Star className={`${iconSize} text-[#1E2D1E]/20`} />
              <span className="absolute inset-0 w-1/2 overflow-hidden">
                <Star className={`${iconSize} fill-[#D99B16] text-[#D99B16]`} />
              </span>
            </span>
          )
        }
        return (
          <Star
            key={index}
            className={`${iconSize} text-[#1E2D1E]/20`}
            aria-hidden="true"
          />
        )
      })}
    </span>
  )
}
