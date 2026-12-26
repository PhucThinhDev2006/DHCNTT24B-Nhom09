import { useEffect, useId, useState } from 'react'
import { ArrowUpRight, QrCode, Search } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { QUICK_LOOKUP_CONTENT } from '../../data/homeData'
import { useQuickBatchLookup } from '../../hooks/useQuickBatchLookup'
import { ORGANIC_EASE, SCROLL_VIEWPORT } from '../../lib/motion'
import type { ImageSlot } from '../../types/home'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

const SAMPLE_BATCH_CODES = [
  { code: 'DT-XOAI-001', label: 'DT-XOAI-001 · Xoài Đồng Tháp' },
  { code: 'BG-VAI-001', label: 'BG-VAI-001 · Vải Lục Ngạn' },
  { code: 'BG-CAM-002', label: 'BG-CAM-002 · Cam Bắc Giang' },
] as const

export interface QuickLookupSectionProps {
  readonly farmerSlot?: ImageSlot
}

export function QuickLookupSection({
  farmerSlot = QUICK_LOOKUP_CONTENT.farmerImageSlot,
}: QuickLookupSectionProps) {
  const tooltipId = useId()
  const [isHelpOpen, setIsHelpOpen] = useState(false)
  const { batchCode, feedback, setBatchCode, handleSubmit, handleSelectSample } =
    useQuickBatchLookup()

  useEffect(() => {
    if (!isHelpOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsHelpOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isHelpOpen])

  return (
    <section id="tra-cuu" className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
      {/* Left Sage Pill-Input Form Card */}
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={SCROLL_VIEWPORT}
        transition={{ duration: 0.55, delay: 0.08, ease: ORGANIC_EASE }}
        className="flex flex-col justify-between gap-8 rounded-3xl bg-secondary-container p-7 sm:p-11 lg:col-span-7"
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-3xl font-extrabold uppercase tracking-tight text-on-primary-fixed sm:text-4xl">
              {QUICK_LOOKUP_CONTENT.heading}
            </h2>
            <div className="group relative inline-flex">
              <button
                type="button"
                onClick={() => setIsHelpOpen((prev) => !prev)}
                aria-expanded={isHelpOpen}
                aria-label="Giải thích cách tra cứu lô hàng"
                aria-describedby={tooltipId}
                className="inline-flex h-8 w-8 cursor-help items-center justify-center rounded-full border border-on-secondary-fixed/40 text-xs font-bold text-on-secondary-fixed transition-colors hover:bg-surface-container-lowest/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
              >
                ?
              </button>
              <div
                id={tooltipId}
                role="tooltip"
                className={`pointer-events-none absolute bottom-full left-0 z-30 mb-2 w-64 max-w-[calc(100vw-3rem)] rounded-xl bg-on-primary-fixed p-3 text-left text-xs font-medium leading-relaxed normal-case tracking-normal text-surface-container-lowest shadow-lg transition-all duration-200 sm:left-1/2 sm:-translate-x-1/2 ${
                  isHelpOpen
                    ? 'visible opacity-100'
                    : 'invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100'
                }`}
              >
                {QUICK_LOOKUP_CONTENT.subtitle}
              </div>
            </div>
          </div>

          <p className="max-w-[60ch] text-pretty text-sm leading-relaxed text-on-secondary-fixed-variant">
            {QUICK_LOOKUP_CONTENT.subtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-3">
            <input
              type="text"
              value={batchCode}
              onChange={(event) => setBatchCode(event.target.value)}
              placeholder="Nhập mã lô hoặc token QR (VD: DT-XOAI-001)"
              aria-label="Nhập mã lô hoặc token QR"
              className="w-full rounded-full border border-outline-variant/40 bg-surface-container-lowest px-6 py-4 text-sm font-semibold text-on-primary-fixed placeholder:text-[#5E6656] focus:border-tertiary focus:outline-none focus:ring-2 focus:ring-tertiary"
            />

            {/* Sample Real Lot Chips so users never have to memorize batch codes */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-xs font-semibold text-on-secondary-fixed-variant">
                Thử nhanh mã lô thật:
              </span>
              {SAMPLE_BATCH_CODES.map((sample) => (
                <button
                  key={sample.code}
                  type="button"
                  onClick={() => handleSelectSample(sample.code)}
                  className="font-mono-tech inline-flex items-center gap-1 rounded-full border border-on-secondary-fixed/20 bg-surface-container-lowest/80 px-3 py-1.5 text-xs font-semibold text-on-primary-fixed transition-colors hover:border-tertiary hover:bg-surface-container-lowest hover:text-tertiary focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
                >
                  <span>{sample.code}</span>
                  <ArrowUpRight className="h-3 w-3 opacity-65" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-8 py-3.5 text-xs font-bold uppercase tracking-wider text-surface-container-lowest transition-colors duration-200 hover:bg-surface-container-lowest hover:text-on-primary-fixed focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary focus-visible:ring-offset-2 active:scale-95 sm:text-sm"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>TRA CỨU NGAY</span>
            </button>

            <Link
              to="/trace"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-on-primary-fixed/30 bg-surface-container-lowest/75 px-5 py-3.5 text-xs font-bold text-on-primary-fixed transition-colors hover:border-on-primary-fixed hover:bg-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary sm:text-sm"
            >
              <QrCode className="h-4 w-4 text-tertiary" aria-hidden="true" />
              <span>Mở trang tra cứu QR</span>
            </Link>

            {feedback && (
              <span role="alert" className="w-full text-xs font-semibold text-error sm:w-auto">
                {feedback}
              </span>
            )}
          </div>
        </form>
      </motion.div>

      {/* Right Matching Rounded Farmer Photo Frame */}
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={SCROLL_VIEWPORT}
        transition={{ duration: 0.55, delay: 0.16, ease: ORGANIC_EASE }}
        className="min-h-[340px] overflow-hidden rounded-3xl lg:col-span-5"
      >
        <ImagePlaceholder slot={farmerSlot} className="h-full min-h-[340px] w-full rounded-3xl" />
      </motion.div>
    </section>
  )
}
