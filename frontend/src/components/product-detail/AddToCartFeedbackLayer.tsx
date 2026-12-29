import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Check, ShoppingBag } from 'lucide-react'
import { AnimatePresence, animate, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { dispatchCartImpactEvent } from '../../lib/cartFlyEvent'

export interface CartFlightItem {
  readonly id: number
  readonly imageSrc?: string
  readonly imageAlt: string
  readonly startX: number
  readonly startY: number
  readonly endX: number
  readonly endY: number
}

export interface AddToCartFeedbackLayerProps {
  readonly toastVisible: boolean
  readonly toastKey: number
  readonly flights: readonly CartFlightItem[]
  readonly onFlightComplete: (id: number) => void
  readonly onToastClick?: () => void
}

const FLY_DURATION_SECONDS = 0.76
const EASE_OUT_CURVE: [number, number, number, number] = [0.16, 1, 0.3, 1]
const TOAST_EXIT_EASE: [number, number, number, number] = [0.4, 0, 1, 1]

function FlyingProductThumbnail({
  flight,
  onComplete,
}: {
  readonly flight: CartFlightItem
  readonly onComplete: (id: number) => void
}) {
  const nodeRef = useRef<HTMLDivElement | null>(null)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    const element = nodeRef.current
    if (!element) {
      dispatchCartImpactEvent()
      onCompleteRef.current(flight.id)
      return
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) {
      dispatchCartImpactEvent()
      onCompleteRef.current(flight.id)
      return
    }

    // Quadratic Bezier arc peaking gracefully above the flight line
    const controlX = (flight.startX + flight.endX) / 2
    const controlY = Math.min(flight.startY, flight.endY) - Math.max(76, Math.abs(flight.startX - flight.endX) * 0.16)
    let impactDispatched = false

    const controls = animate(0, 1, {
      duration: FLY_DURATION_SECONDS,
      ease: EASE_OUT_CURVE,
      onUpdate: (t) => {
        const inv = 1 - t
        const x = inv * inv * flight.startX + 2 * inv * t * controlX + t * t * flight.endX
        const y = inv * inv * flight.startY + 2 * inv * t * controlY + t * t * flight.endY

        // Shrink smoothly as thumbnail approaches cart target
        const scale = 1 - 0.74 * t

        // Subtle mid-flight motion blur peaking cleanly at the center of the Ease Out trajectory
        const midArcBlur = 3.2 * Math.pow(Math.sin(Math.PI * t), 1.35)

        // Stay crisp through flight, then fade completely into the cart button on arrival
        const opacity = t < 0.74 ? 1 : Math.max(0, 1 - (t - 0.74) / 0.26)

        element.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`
        element.style.filter = midArcBlur > 0.08 ? `blur(${midArcBlur.toFixed(2)}px)` : 'none'
        element.style.opacity = opacity.toFixed(3)

        // Trigger cart dip + black ripple right as the image enters & dissolves into the cart button
        if (!impactDispatched && t >= 0.86) {
          impactDispatched = true
          dispatchCartImpactEvent()
        }
      },
      onComplete: () => {
        if (!impactDispatched) {
          impactDispatched = true
          dispatchCartImpactEvent()
        }
        onCompleteRef.current(flight.id)
      },
    })

    return () => {
      controls.stop()
    }
  }, [flight])

  return (
    <div
      ref={nodeRef}
      aria-hidden="true"
      style={{
        transform: `translate3d(${flight.startX}px, ${flight.startY}px, 0) translate(-50%, -50%) scale(1)`,
        opacity: 1,
      }}
      className="pointer-events-none fixed left-0 top-0 z-[135] flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#ECEFE6] shadow-[0_14px_30px_-8px_rgba(17,28,19,0.38)] will-change-transform"
    >
      {flight.imageSrc ? (
        <img
          src={flight.imageSrc}
          alt={flight.imageAlt}
          className="h-full w-full object-cover"
        />
      ) : (
        <ShoppingBag className="h-6 w-6 text-[#1E2D1E]" />
      )}
    </div>
  )
}

export function AddToCartFeedbackLayer({
  toastVisible,
  toastKey,
  flights,
  onFlightComplete,
  onToastClick,
}: AddToCartFeedbackLayerProps) {
  if (typeof document === 'undefined') {
    return null
  }

  return createPortal(
    <>
      {/* Top-Center Clickable Pill Toast */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 top-6 z-[130] flex justify-center px-4"
      >
        <AnimatePresence mode="wait">
          {toastVisible && (
            <motion.div
              key={toastKey}
              role="status"
              initial={{ opacity: 0, y: -22, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{
                opacity: 0,
                y: -22,
                scale: 0.96,
                transition: { duration: 0.28, ease: TOAST_EXIT_EASE },
              }}
              transition={{ duration: 0.34, ease: EASE_OUT_CURVE }}
              className="pointer-events-auto"
            >
              <Link
                to="/cart"
                onClick={onToastClick}
                className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#1E2D1E]/15 bg-white py-2 pl-2 pr-4 shadow-[0_22px_50px_-10px_rgba(17,28,19,0.38),0_10px_22px_-6px_rgba(17,28,19,0.22),0_2px_6px_rgba(17,28,19,0.12)] backdrop-blur-md transition-transform duration-150 hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2"
              >
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#15803D] text-white"
                >
                  <Check className="h-4 w-4 stroke-[2.8]" />
                </span>
                <span className="whitespace-nowrap text-[13px] font-semibold text-[#111C13]">
                  Đã thêm vào giỏ hàng
                </span>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Shopee-style Flying Product Thumbnails */}
      {flights.map((flight) => (
        <FlyingProductThumbnail
          key={flight.id}
          flight={flight}
          onComplete={onFlightComplete}
        />
      ))}
    </>,
    document.body,
  )
}
