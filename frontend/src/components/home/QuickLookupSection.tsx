import { AlertCircle, ArrowRight, QrCode, Search } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { QUICK_LOOKUP_CONTENT } from '../../data/homeData'
import { useQuickBatchLookup } from '../../hooks/useQuickBatchLookup'
import { ORGANIC_EASE } from '../../lib/motion'
import type { ImageSlot } from '../../types/home'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface QuickLookupSectionProps {
  readonly farmerSlot?: ImageSlot
  readonly sectionId?: string
}

const TRACE_VERIFICATION_POINTS = [
  {
    title: 'Nhật ký canh tác',
    detail: 'Đối chiếu lịch chăm bón và thu hoạch theo từng lô.',
  },
  {
    title: 'Cách ly an toàn PHI',
    detail: 'Xác nhận thời gian cách ly đã đạt chuẩn trước thu hoạch.',
  },
  {
    title: 'Chứng nhận & thu hồi',
    detail: 'Kiểm tra chứng nhận HTX và cảnh báo thu hồi tức thì.',
  },
] as const

export function QuickLookupSection({
  farmerSlot = QUICK_LOOKUP_CONTENT.farmerImageSlot,
  sectionId = 'tra-cuu',
}: QuickLookupSectionProps) {
  const { batchCode, feedback, setBatchCode, handleSubmit } = useQuickBatchLookup()

  return (
    <section
      id={sectionId || undefined}
      aria-labelledby="quick-lookup-heading"
      className="mx-auto w-full max-w-[1380px] px-2 sm:px-4 lg:px-6"
    >
      {/* Top Editorial Header Row — Harmonized with About & Regional Specialties */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <h2
            id="quick-lookup-heading"
            className="text-balance text-[clamp(1.85rem,3.3vw,2.95rem)] font-medium leading-[1.12] tracking-[-0.025em] text-[#111C13]"
          >
            Tra cứu nguồn gốc
            <span className="mt-0.5 block font-serif font-medium italic tracking-normal text-[#111C13]">
              từng lô nông sản.
            </span>
          </h2>
        </div>

        <div className="lg:col-span-5 lg:flex lg:justify-end lg:pb-1">
          <div className="max-w-[44ch] space-y-2.5">
            <div className="flex justify-start">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                className="h-7 w-7 text-[#EAB308]"
              >
                <path d="M10.5 5.25C6.5 5.6 4 8.5 4 12.75V18a1.5 1.5 0 0 0 1.5 1.5h4A1.5 1.5 0 0 0 11 18v-4.25a1.5 1.5 0 0 0-1.5-1.5H7.25c.15-1.9 1.3-3.25 3.25-3.6V5.25Zm9.5 0c-4 .35-6.5 3.25-6.5 7.5V18a1.5 1.5 0 0 0 1.5 1.5h4a1.5 1.5 0 0 0 1.5-1.5v-4.25a1.5 1.5 0 0 0-1.5-1.5h-2.25c.15-1.9 1.3-3.25 3.25-3.6V5.25Z" />
              </svg>
            </div>
            <p className="text-pretty text-sm leading-relaxed text-[#4E5A4C]">
              {QUICK_LOOKUP_CONTENT.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Row: Open Lookup Surface (Left) + Unframed Organic Harvest Photo (Right) */}
      <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-12">
        {/* Left Interactive Lookup Column */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: ORGANIC_EASE }}
          className="flex flex-col justify-between gap-8 lg:col-span-6"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Unified Tactile Search Pill */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:rounded-full sm:bg-white sm:p-1.5 sm:pl-5 sm:shadow-[0_14px_34px_-14px_rgba(20,38,20,0.16)] sm:transition-shadow sm:duration-200 sm:focus-within:ring-2 sm:focus-within:ring-[#1E2D1E]">
              <div className="relative flex flex-1 items-center rounded-full bg-white px-4 shadow-[0_10px_24px_-14px_rgba(20,38,20,0.16)] focus-within:ring-2 focus-within:ring-[#1E2D1E] sm:bg-transparent sm:px-0 sm:shadow-none sm:focus-within:ring-0">
                <Search
                  className="mr-3 h-4 w-4 shrink-0 text-[#4E5A4C]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={batchCode}
                  onChange={(event) => setBatchCode(event.target.value)}
                  placeholder="Nhập mã lô hàng hoặc mã QR trên bao bì..."
                  aria-label="Nhập mã lô hàng hoặc mã QR trên bao bì"
                  className="min-h-[50px] w-full bg-transparent py-3 pr-2 text-sm font-medium text-[#111C13] caret-[#1E2D1E] placeholder:text-[#5B6658] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="group inline-flex min-h-[50px] shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#1E2D1E] px-7 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-white transition-colors duration-200 hover:bg-[#2C422B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2 sm:text-[13px]"
              >
                <span>Tra cứu ngay</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>

            {feedback && (
              <p
                role="alert"
                className="inline-flex items-center gap-1.5 pl-2 text-xs font-semibold text-[#B42318]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{feedback}</span>
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                to="/trace"
                className="group inline-flex min-h-[42px] cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#1E2D1E] underline-offset-4 transition-colors duration-200 hover:text-[#15803D] focus:outline-none focus-visible:underline"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1E2D1E]/8 text-[#1E2D1E] transition-colors duration-200 group-hover:bg-[#1E2D1E] group-hover:text-white">
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>Mở trang quét mã QR trực tiếp</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </form>

          {/* Quiet Typographic Verification Strip */}
          <dl className="grid grid-cols-1 gap-5 border-t border-[#1E2D1E]/12 pt-7 sm:grid-cols-3 sm:gap-6">
            {TRACE_VERIFICATION_POINTS.map((point) => (
              <div key={point.title} className="space-y-1.5">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-[#111C13]">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#15803D]" aria-hidden="true" />
                  <span>{point.title}</span>
                </dt>
                <dd className="text-pretty text-xs leading-relaxed text-[#4E5A4C]">
                  {point.detail}
                </dd>
              </div>
            ))}
          </dl>
        </motion.div>

        {/* Right Clean Agricultural Photograph — Matched to About Section Proportions */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: ORGANIC_EASE }}
          className="lg:col-span-6 lg:flex lg:justify-end"
        >
          <div className="group relative aspect-[652/408] w-full max-w-[652px] overflow-hidden rounded-[24px] bg-[#E8ECE2]">
            <ImagePlaceholder
              slot={farmerSlot}
              className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </div>
        </motion.div>
      </div>
    </section>
  )
}
