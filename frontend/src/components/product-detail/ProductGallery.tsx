import { useEffect } from 'react'
import { ChevronLeft, ChevronRight, Share2, X, ZoomIn } from 'lucide-react'
import { motion } from 'motion/react'
import { ORGANIC_EASE } from '../../lib/motion'
import type { ImageSlot } from '../../types/home'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface ProductGalleryProps {
  readonly slots: readonly ImageSlot[]
  readonly activeIndex: number
  readonly activeSlot: ImageSlot
  readonly certificationBadgeLabel: string
  readonly phiBadgeLabel: string
  readonly phiDetailLabel: string
  readonly isZoomOpen: boolean
  readonly shareFeedback: string | null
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
  certificationBadgeLabel,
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
  useEffect(() => {
    if (!isZoomOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseZoom()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isZoomOpen, onCloseZoom])

  return (
    <motion.section
      initial={{ opacity: 0, x: -28 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.72, ease: ORGANIC_EASE }}
      aria-label="Thư viện ảnh sản phẩm"
      className="space-y-4 lg:col-span-6"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-surface-container">
        <ImagePlaceholder
          slot={activeSlot}
          className="h-full w-full rounded-3xl transition-opacity duration-300"
        />

        {/* Top-Left Certification & PHI Badges */}
        <div className="absolute left-4 top-4 z-10 flex flex-wrap items-center gap-2">
          <div className="inline-flex h-10 items-center rounded-full bg-tertiary-container/95 px-4 text-xs font-extrabold tracking-wide text-on-tertiary-container shadow-sm backdrop-blur-md">
            <span>{certificationBadgeLabel}</span>
          </div>
          <div
            title={phiDetailLabel}
            className="inline-flex h-10 items-center rounded-full bg-tertiary-fixed/95 px-4 text-xs font-extrabold tracking-wide text-on-tertiary-fixed-variant shadow-sm backdrop-blur-md"
          >
            <span>{phiBadgeLabel}</span>
          </div>
        </div>

        {/* Floating Top-Right Action Controls */}
        <div className="absolute right-4 top-4 flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenZoom}
            aria-label="Phóng to ảnh"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-container-lowest/85 text-on-surface backdrop-blur-md transition-colors hover:bg-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
          >
            <ZoomIn className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onShare}
            className="flex h-10 items-center gap-1.5 rounded-full bg-surface-container-lowest/85 px-4 text-xs font-semibold text-on-surface backdrop-blur-md transition-colors hover:bg-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
          >
            <Share2 className="h-4 w-4" />
            <span>Chia sẻ</span>
          </button>
        </div>

        {/* Left & Right Circular Arrow Controls */}
        <button
          type="button"
          onClick={onPrev}
          aria-label="Ảnh trước"
          className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface-container-lowest/85 text-on-surface backdrop-blur-md transition-colors hover:bg-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label="Ảnh tiếp theo"
          className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface-container-lowest/85 text-on-surface backdrop-blur-md transition-colors hover:bg-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {shareFeedback && (
          <div
            role="status"
            className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-on-primary-fixed px-4 py-2 text-xs font-semibold text-surface-container-lowest shadow-lg"
          >
            {shareFeedback}
          </div>
        )}
      </div>

      {/* Adaptive Square Thumbnails Row */}
      <div
        className={
          slots.length >= 7
            ? 'grid grid-cols-4 gap-2.5 sm:grid-cols-7'
            : slots.length === 6
              ? 'grid grid-cols-3 gap-2.5 sm:grid-cols-6'
              : 'grid grid-cols-5 gap-3'
        }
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
              className={`aspect-square overflow-hidden rounded-2xl transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary ${
                isActive
                  ? 'opacity-100 ring-2 ring-on-primary-fixed'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <ImagePlaceholder slot={slot} compact className="h-full w-full rounded-2xl" />
            </button>
          )
        })}
      </div>

      {/* Zoom Lightbox Modal */}
      {isZoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeSlot.label}
          onClick={onCloseZoom}
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-primary-fixed/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-surface p-3 shadow-2xl"
          >
            <button
              type="button"
              onClick={onCloseZoom}
              aria-label="Đóng xem ảnh phóng to"
              className="absolute right-6 top-6 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-on-primary-fixed bg-on-primary-fixed text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl">
              <ImagePlaceholder slot={activeSlot} className="h-full w-full rounded-2xl" />
            </div>
          </div>
        </div>
      )}
    </motion.section>
  )
}
