import { useId } from 'react'
import { Search } from 'lucide-react'
import { motion } from 'motion/react'
import { QUICK_LOOKUP_CONTENT } from '../../data/homeData'
import { useQuickBatchLookup } from '../../hooks/useQuickBatchLookup'
import { ORGANIC_EASE, SCROLL_VIEWPORT } from '../../lib/motion'
import type { ImageSlot } from '../../types/home'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface QuickLookupSectionProps {
  readonly farmerSlot?: ImageSlot
}

export function QuickLookupSection({
  farmerSlot = QUICK_LOOKUP_CONTENT.farmerImageSlot,
}: QuickLookupSectionProps) {
  const tooltipId = useId()
  const {
    batchCode,
    selectedCoop,
    email,
    feedback,
    setBatchCode,
    setSelectedCoop,
    setEmail,
    handleSubmit,
  } = useQuickBatchLookup()

  return (
    <section id="tra-cuu" className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
      {/* Left Sage Pill-Input Form Card */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={SCROLL_VIEWPORT}
        transition={{ duration: 1.1, delay: 0.14, ease: ORGANIC_EASE }}
        className="flex flex-col justify-between rounded-3xl bg-secondary-container p-8 sm:p-12 lg:col-span-7"
      >
        <div className="mb-8 space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-on-secondary-fixed-variant">
            {QUICK_LOOKUP_CONTENT.eyebrow}
          </span>
          <div className="flex items-center gap-4">
            <h2 className="text-3xl font-extrabold uppercase tracking-tight text-on-primary-fixed sm:text-4xl">
              {QUICK_LOOKUP_CONTENT.heading}
            </h2>
            <div className="group relative inline-flex">
              <button
                type="button"
                aria-label="Giải thích cách tra cứu lô hàng"
                aria-describedby={tooltipId}
                className="inline-flex h-5 w-5 cursor-help items-center justify-center rounded-full border border-on-secondary-fixed/40 text-xs font-bold text-on-secondary-fixed transition-colors hover:bg-surface-container-lowest/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
              >
                ?
              </button>
              <div
                id={tooltipId}
                role="tooltip"
                className="pointer-events-none invisible absolute bottom-full left-1/2 z-30 mb-2 w-64 -translate-x-1/2 rounded-xl bg-on-primary-fixed p-2.5 text-left text-xs font-medium normal-case tracking-normal text-surface-container-lowest opacity-0 shadow-lg transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
              >
                {QUICK_LOOKUP_CONTENT.subtitle}
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              value={batchCode}
              onChange={(event) => setBatchCode(event.target.value)}
              placeholder="NHẬP MÃ LÔ HOẶC TOKEN QR (VD: DT-XOAI-001)"
              aria-label="Nhập mã lô hoặc token QR"
              className="w-full rounded-full border-0 bg-surface-container-lowest px-6 py-4 text-xs font-semibold text-on-primary-fixed placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-tertiary sm:text-sm"
            />
          </div>

          <div>
            <select
              value={selectedCoop}
              onChange={(event) => setSelectedCoop(event.target.value)}
              aria-label="Chọn tỉnh hoặc hợp tác xã"
              className="w-full rounded-full border-0 bg-surface-container-lowest px-6 py-4 text-xs font-semibold text-on-primary-fixed focus:outline-none focus:ring-2 focus:ring-tertiary sm:text-sm"
            >
              <option value="">CHỌN TỈNH / HỢP TÁC XÃ</option>
              {QUICK_LOOKUP_CONTENT.cooperatives.map((coop) => (
                <option key={coop} value={coop}>
                  {coop}
                </option>
              ))}
            </select>
          </div>

          <div>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="EMAIL NHẬN THÔNG BÁO MÙA VỤ"
              aria-label="Email nhận thông báo mùa vụ"
              className="w-full rounded-full border-0 bg-surface-container-lowest px-6 py-4 text-xs font-semibold text-on-primary-fixed placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-tertiary sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-8 py-4 text-xs font-bold uppercase tracking-wider text-surface-container-lowest transition-colors duration-200 hover:bg-surface-container-lowest hover:text-on-primary-fixed active:scale-95"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>TRA CỨU NGAY</span>
            </button>
            {feedback && (
              <span role="alert" className="text-xs font-semibold text-error">
                {feedback}
              </span>
            )}
          </div>
        </form>
      </motion.div>

      {/* Right Matching Rounded Farmer Photo Frame */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={SCROLL_VIEWPORT}
        transition={{ duration: 1.1, delay: 0.32, ease: ORGANIC_EASE }}
        className="min-h-[360px] overflow-hidden rounded-3xl lg:col-span-5"
      >
        <ImagePlaceholder slot={farmerSlot} className="h-full min-h-[360px] w-full rounded-3xl" />
      </motion.div>
    </section>
  )
}
