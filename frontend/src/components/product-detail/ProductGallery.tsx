import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Share2, X, ZoomIn } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { ORGANIC_EASE } from '../../lib/motion'
import type { ImageSlot } from '../../types/home'
import type { ProductActionFeedback } from '../../types/productDetail'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface ProductGalleryProps {
  readonly slots: readonly ImageSlot[]
  readonly activeIndex: number
  readonly activeSlot: ImageSlot
  readonly phiBadgeLabel?: string
  readonly phiDetailLabel?: string
  readonly isZoomOpen: boolean
  readonly shareFeedback: ProductActionFeedback | null
  readonly onSelectIndex: (index: number) => void
  readonly onPrev: () => void
  readonly onNext: () => void
  readonly onOpenZoom: () => void
  readonly onCloseZoom: () => void
  readonly onShare: () => void
}

export function ProductGallery({
  slots,
  activeIndex,
  activeSlot,
  phiBadgeLabel,
  phiDetailLabel,
  isZoomOpen,
  shareFeedback,
  onSelectIndex,
  onPrev,
  onNext,
  onOpenZoom,
  onCloseZoom,
  onShare,
}: ProductGalleryProps) {
  const phiTooltipId = useId()
  const [isPhiOpen, setIsPhiOpen] = useState(false)
  const hasMultiple = slots.length > 1
  const zoomTriggerRef = useRef<HTMLButtonElement | null>(null)
  const lightboxRef = useRef<HTMLDivElement | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  const handleCloseLightbox = useCallback(() => {
    onCloseZoom()
    window.requestAnimationFrame(() => {
      const target = previousFocusRef.current ?? zoomTriggerRef.current
      target?.focus()
      previousFocusRef.current = null
    })
  }, [onCloseZoom])

  // Manage Lightbox focus trap, body scroll lock, Escape, and ArrowLeft/ArrowRight
  useEffect(() => {
    if (!isZoomOpen) return

    previousFocusRef.current = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus()
    }, 30)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        handleCloseLightbox()
        return
      }
      if (hasMultiple && event.key === 'ArrowLeft') {
        event.preventDefault()
        onPrev()
        return
      }
      if (hasMultiple && event.key === 'ArrowRight') {
        event.preventDefault()
        onNext()
        return
      }
      if (event.key === 'Tab' && lightboxRef.current) {
        const focusables = Array.from(
          lightboxRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
          ),
        )
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [handleCloseLightbox, hasMultiple, isZoomOpen, onNext, onPrev])

  const lightboxNode = (
    <AnimatePresence>
      {isZoomOpen && (
        <motion.div
          ref={lightboxRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Xem phóng to: ${activeSlot.label}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={handleCloseLightbox}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#0B1410]/85 p-4 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.26, ease: ORGANIC_EASE }}
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-xl overflow-hidden rounded-[24px] bg-[#F6F7F2] p-3 shadow-2xl"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={handleCloseLightbox}
              aria-label="Đóng xem ảnh phóng to"
              className="absolute right-5 top-5 z-20 flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full bg-[#1E2D1E] text-white shadow-md transition-colors hover:bg-[#2C422B] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E2D1E]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            {hasMultiple && (
              <>
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Ảnh trước"
                  className="absolute left-5 top-1/2 z-20 flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white transition-transform duration-150 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <ChevronLeft
                    className="h-8 w-8 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
                    strokeWidth={2.75}
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Ảnh tiếp theo"
                  className="absolute right-5 top-1/2 z-20 flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white transition-transform duration-150 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <ChevronRight
                    className="h-8 w-8 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
                    strokeWidth={2.75}
                    aria-hidden="true"
                  />
                </button>
              </>
            )}

            <div className="max-h-[78svh] overflow-hidden rounded-[18px] bg-[#E8ECE2]">
              <div className="aspect-square w-full sm:aspect-[4/4]">
                <ImagePlaceholder slot={activeSlot} eager className="h-full w-full rounded-[18px]" />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 px-2 pt-2.5 text-xs font-medium text-[#4E5A4C]">
              <span className="truncate">{activeSlot.label}</span>
              {hasMultiple && (
                <span className="shrink-0 font-semibold tabular-nums text-[#111C13]">
                  {activeIndex + 1} / {slots.length}
                </span>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: ORGANIC_EASE }}
      aria-label="Thư viện ảnh sản phẩm"
      onKeyDown={(event) => {
        if (!hasMultiple || isZoomOpen) return
        if (event.key === 'ArrowLeft') {
          event.preventDefault()
          onPrev()
        } else if (event.key === 'ArrowRight') {
          event.preventDefault()
          onNext()
        }
      }}
      className="space-y-3 lg:sticky lg:top-20 lg:col-span-6"
    >
      {/* Clean Hero Photo Canvas — Balanced 1:1 desktop proportion fitting first-fold with thumbnails */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-[#E8ECE2] sm:aspect-square lg:max-h-[490px]">
        <ImagePlaceholder
          slot={activeSlot}
          eager
          className="h-full w-full rounded-[20px] transition-opacity duration-200"
        />

        {/* Top-Left Translucent Soft-Green PHI Badge */}
        {phiBadgeLabel && (
          <div className="group absolute left-3.5 top-3.5 z-10 inline-flex">
            <button
              type="button"
              onClick={() => setIsPhiOpen((prev) => !prev)}
              aria-expanded={isPhiOpen}
              aria-describedby={phiTooltipId}
              className="inline-flex h-9 cursor-pointer items-center rounded-full border border-[#15803D]/20 bg-[#DCFCE7]/80 px-3.5 text-xs font-bold tracking-wider text-[#14532D] backdrop-blur-md transition-colors hover:bg-[#DCFCE7]/95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
            >
              <span>{phiBadgeLabel}</span>
            </button>
            <div
              id={phiTooltipId}
              role="tooltip"
              className={`pointer-events-none absolute left-0 top-full z-20 mt-2 w-64 max-w-[calc(100vw-3rem)] rounded-[12px] bg-[#1E2D1E] p-3 text-left text-xs font-medium leading-relaxed text-white shadow-lg transition-opacity duration-150 ${
                isPhiOpen
                  ? 'visible opacity-100'
                  : 'invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100'
              }`}
            >
              {phiDetailLabel ||
                'Thời gian cách ly an toàn (PHI): Lô hàng đạt chuẩn cách ly thuốc bảo vệ thực vật trước thu hoạch.'}
            </div>
          </div>
        )}

        {/* Minimal Floating Top-Right Utility Controls (44x44px hit targets) */}
        <div className="absolute right-3.5 top-3.5 z-10 flex items-center gap-2">
          <button
            ref={zoomTriggerRef}
            type="button"
            onClick={onOpenZoom}
            aria-label="Phóng to ảnh sản phẩm"
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#111C13] shadow-[0_8px_20px_-8px_rgba(17,28,19,0.28)] backdrop-blur-md transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2"
          >
            <ZoomIn className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onShare}
            aria-label="Sao chép liên kết sản phẩm"
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white/90 px-3.5 text-xs font-semibold text-[#111C13] shadow-[0_8px_20px_-8px_rgba(17,28,19,0.28)] backdrop-blur-md transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2"
          >
            <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Chia sẻ</span>
          </button>
        </div>

        {/* Frameless High-Contrast Arrow Controls (Only when >1 image) */}
        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={onPrev}
              aria-label="Ảnh trước"
              className="absolute left-2.5 top-1/2 z-10 flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white transition-transform duration-150 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronLeft
                className="h-8 w-8 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
                strokeWidth={2.75}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Ảnh tiếp theo"
              className="absolute right-2.5 top-1/2 z-10 flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white transition-transform duration-150 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronRight
                className="h-8 w-8 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
                strokeWidth={2.75}
                aria-hidden="true"
              />
            </button>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3.5 left-3.5 rounded-full bg-[#111C13]/72 px-3 py-1 text-xs font-semibold tabular-nums text-white backdrop-blur-md"
            >
              {activeIndex + 1} / {slots.length}
            </div>
          </>
        )}

        {/* Persistent Live Region for Share Feedback */}
        <div
          aria-live="polite"
          aria-atomic="true"
          className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex justify-center"
        >
          {shareFeedback && (
            <div
              role="status"
              className={`rounded-full px-4 py-2 text-center text-xs font-semibold shadow-lg ${
                shareFeedback.tone === 'error'
                  ? 'bg-[#B42318] text-white'
                  : 'bg-[#1E2D1E] text-white'
              }`}
            >
              {shareFeedback.message}
            </div>
          )}
        </div>
      </div>

      {/* Horizontal Adaptive Thumbnails Strip (Only when >1 image) */}
      {hasMultiple && (
        <div
          role="list"
          aria-label="Danh sách ảnh thu nhỏ"
          className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]"
        >
          {slots.map((slot, index) => {
            const isActive = index === activeIndex
            return (
              <button
                key={slot.key}
                type="button"
                onClick={() => onSelectIndex(index)}
                aria-label={`Xem ${slot.label}`}
                aria-pressed={isActive}
                className={`relative h-[58px] w-[58px] shrink-0 cursor-pointer overflow-hidden rounded-[12px] bg-[#E8ECE2] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2 sm:h-[64px] sm:w-[64px] ${
                  isActive
                    ? 'opacity-100 ring-2 ring-[#1E2D1E]'
                    : 'opacity-65 hover:opacity-100'
                }`}
              >
                <ImagePlaceholder slot={slot} compact className="h-full w-full rounded-[12px]" />
              </button>
            )
          })}
        </div>
      )}

      {/* Portal Lightbox to document.body so sticky/transformed parents never trap z-index */}
      {typeof document !== 'undefined' && createPortal(lightboxNode, document.body)}
    </motion.section>
  )
}
