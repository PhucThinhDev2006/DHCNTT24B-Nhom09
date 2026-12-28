import { useEffect, useId, useState } from 'react'
import { AlertCircle, QrCode, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { QUICK_LOOKUP_CONTENT } from '../../data/homeData'
import { useQuickBatchLookup } from '../../hooks/useQuickBatchLookup'
import type { ImageSlot } from '../../types/home'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface QuickLookupSectionProps {
  readonly farmerSlot?: ImageSlot
  readonly sectionId?: string
}

export function QuickLookupSection({
  farmerSlot = QUICK_LOOKUP_CONTENT.farmerImageSlot,
  sectionId = 'tra-cuu',
}: QuickLookupSectionProps) {
  const tooltipId = useId()
  const [isHelpOpen, setIsHelpOpen] = useState(false)
  const { batchCode, feedback, setBatchCode, handleSubmit } = useQuickBatchLookup()

  useEffect(() => {
    if (!isHelpOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsHelpOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isHelpOpen])

  return (
    <section
      id={sectionId || undefined}
      className="mx-auto w-full max-w-[1380px] rounded-[24px] border border-[#1E2D1E]/12 bg-white p-5 sm:p-8 lg:p-10"
    >
      <div className="grid grid-cols-1 items-stretch gap-7 lg:grid-cols-12 lg:gap-10">
        {/* Left Lookup Form Column */}
        <div className="flex flex-col justify-between gap-7 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-medium uppercase tracking-tight text-[#162016] sm:text-3xl lg:text-[34px]">
              {QUICK_LOOKUP_CONTENT.heading}
            </h2>
            <div className="group relative inline-flex">
              <button
                type="button"
                onClick={() => setIsHelpOpen((prev) => !prev)}
                aria-expanded={isHelpOpen}
                aria-label="Giải thích cách tra cứu lô hàng"
                aria-describedby={tooltipId}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#1E2D1E]/30 bg-[#F6F7F2] text-xs font-bold text-[#1E2D1E] transition-colors duration-200 hover:border-[#1E2D1E] hover:bg-[#1E2D1E] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
              >
                ?
              </button>
              <div
                id={tooltipId}
                role="tooltip"
                className={`pointer-events-none absolute bottom-full left-0 z-30 mb-2 w-64 max-w-[calc(100vw-3rem)] rounded-xl bg-[#1E2D1E] p-3 text-left text-xs font-medium leading-relaxed normal-case tracking-normal text-white shadow-lg transition-opacity duration-200 sm:left-1/2 sm:-translate-x-1/2 ${
                  isHelpOpen
                    ? 'visible opacity-100'
                    : 'invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100'
                }`}
              >
                {QUICK_LOOKUP_CONTENT.subtitle}
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4E5A4C]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={batchCode}
                  onChange={(event) => setBatchCode(event.target.value)}
                  placeholder="Nhập mã lô hàng hoặc mã QR trên bao bì..."
                  aria-label="Nhập mã lô hàng hoặc mã QR trên bao bì"
                  className="min-h-[48px] w-full rounded-full border border-[#1E2D1E]/22 bg-[#F6F7F2] py-3 pl-11 pr-5 text-sm font-semibold text-[#162016] placeholder:text-[#5B6658] focus:border-[#1E2D1E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E2D1E]/20"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1E2D1E] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors duration-200 hover:bg-[#2C422B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2 sm:text-sm"
              >
                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Tra cứu ngay</span>
              </button>
            </div>

            {feedback && (
              <p
                role="alert"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{feedback}</span>
              </p>
            )}

            <div className="pt-1">
              <Link
                to="/trace"
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-[#1E2D1E]/25 bg-white px-4 py-2 text-xs font-bold text-[#1E2D1E] transition-colors duration-200 hover:border-[#1E2D1E] hover:bg-[#F6F7F2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
              >
                <QrCode className="h-4 w-4" aria-hidden="true" />
                <span>Mở trang tra cứu QR</span>
              </Link>
            </div>
          </form>
        </div>

        {/* Right Clean Farmer Photo Frame */}
        <div className="relative min-h-[280px] overflow-hidden rounded-[18px] bg-[#ECEFE6] lg:col-span-5 lg:min-h-[320px]">
          <ImagePlaceholder slot={farmerSlot} className="h-full w-full" />
        </div>
      </div>
    </section>
  )
}
