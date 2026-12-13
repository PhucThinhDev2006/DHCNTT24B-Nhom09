import { QUICK_LOOKUP_CONTENT } from '../../data/homeData'
import { useQuickBatchLookup } from '../../hooks/useQuickBatchLookup'
import type { ImageSlot } from '../../types/home'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface QuickLookupSectionProps {
  readonly farmerSlot?: ImageSlot
}

export function QuickLookupSection({
  farmerSlot = QUICK_LOOKUP_CONTENT.farmerImageSlot,
}: QuickLookupSectionProps) {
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
    <section id="tra-cuu" className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
      {/* Left Sage Pill-Input Form Card */}
      <div className="flex flex-col justify-between rounded-3xl bg-secondary-container p-8 sm:p-10 lg:col-span-7">
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-on-secondary-fixed-variant">
            {QUICK_LOOKUP_CONTENT.eyebrow}
          </span>
          <h2 className="text-3xl font-extrabold uppercase tracking-tight text-on-primary-fixed sm:text-4xl">
            {QUICK_LOOKUP_CONTENT.heading}
          </h2>
          <p className="text-sm text-on-secondary-fixed">{QUICK_LOOKUP_CONTENT.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
          <input
            type="text"
            value={batchCode}
            onChange={(event) => setBatchCode(event.target.value)}
            placeholder="NHẬP MÃ LÔ HOẶC TOKEN QR (VD: DT-XOAI-001)"
            aria-label="Nhập mã lô hoặc token QR"
            className="w-full rounded-full bg-surface-container-lowest px-5 py-3.5 text-xs font-medium text-on-primary-fixed placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-on-primary-fixed"
          />

          <select
            value={selectedCoop}
            onChange={(event) => setSelectedCoop(event.target.value)}
            aria-label="Chọn tỉnh hoặc hợp tác xã"
            className="w-full rounded-full bg-surface-container-lowest px-5 py-3.5 text-xs font-medium text-on-primary-fixed focus:outline-none focus:ring-2 focus:ring-on-primary-fixed"
          >
            <option value="">CHỌN TỈNH / HỢP TÁC XÃ</option>
            {QUICK_LOOKUP_CONTENT.cooperatives.map((coop) => (
              <option key={coop} value={coop}>
                {coop}
              </option>
            ))}
          </select>

          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="EMAIL NHẬN THÔNG BÁO MÙA VỤ"
            aria-label="Email nhận thông báo mùa vụ"
            className="w-full rounded-full bg-surface-container-lowest px-5 py-3.5 text-xs font-medium text-on-primary-fixed placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-on-primary-fixed"
          />

          {feedback && (
            <p role="alert" className="px-2 text-xs font-semibold text-error">
              {feedback}
            </p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              className="rounded-full bg-on-primary-fixed px-8 py-3.5 text-xs font-bold uppercase tracking-wider text-surface-container-lowest transition-colors duration-200 hover:bg-tertiary active:scale-95"
            >
              TRA CỨU NGAY
            </button>
          </div>
        </form>
      </div>

      {/* Right Matching Rounded Farmer Photo Frame */}
      <div className="min-h-[360px] overflow-hidden rounded-3xl lg:col-span-5">
        <ImagePlaceholder slot={farmerSlot} className="h-full min-h-[360px] w-full rounded-3xl" />
      </div>
    </section>
  )
}
