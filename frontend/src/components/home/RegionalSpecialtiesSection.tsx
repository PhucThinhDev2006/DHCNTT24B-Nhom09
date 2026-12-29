import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Quote,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { PRICE_RANGE_OPTIONS, REGION_FILTER_OPTIONS } from '../../data/homeData'
import { useRegionalFilter } from '../../hooks/useRegionalFilter'
import { ORGANIC_EASE } from '../../lib/motion'
import type { PriceRangeFilter } from '../../types/home'
import { ProductBatchCard } from './ProductBatchCard'

const SEARCH_MORPH_TRANSITION = {
  duration: 0.34,
  ease: ORGANIC_EASE,
} as const

const CAROUSEL_SLIDE_TRANSITION = {
  duration: 0.48,
  ease: ORGANIC_EASE,
} as const

interface CarouselEdgeCustom {
  readonly dir: number
  readonly stepOut: number
}

const carouselEdgeVariants = {
  enter: (custom: CarouselEdgeCustom) => ({
    transformPerspective: 1200,
    x: custom.dir >= 0 ? custom.stepOut : -custom.stepOut,
    rotateY: custom.dir >= 0 ? 34 : -34,
    scale: 0.64,
    opacity: 0,
    filter: 'blur(4px)',
  }),
  exit: (custom: CarouselEdgeCustom) => ({
    transformPerspective: 1200,
    x: custom.dir >= 0 ? -custom.stepOut : custom.stepOut,
    rotateY: custom.dir >= 0 ? -34 : 34,
    scale: 0.64,
    opacity: 0,
    filter: 'blur(4px)',
  }),
}

const mobileSlideVariants = {
  enter: (dir: number) => ({
    x: dir >= 0 ? 56 : -56,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir >= 0 ? -56 : 56,
    opacity: 0,
  }),
}

function wrapIndex(index: number, length: number): number {
  return ((index % length) + length) % length
}

export interface RegionalSpecialtiesSectionProps {
  readonly sectionId?: string
}

export function RegionalSpecialtiesSection({
  sectionId = 'dac-san',
}: RegionalSpecialtiesSectionProps = {}) {
  const {
    selectedRegion,
    selectedProvince,
    selectedCooperative,
    selectedCertification,
    selectedPriceRange,
    searchQuery,
    provinceOptions,
    cooperativeOptions,
    certificationOptions,
    paginatedProducts,
    hasActiveFilters,
    isLoading,
    errorMessage,
    handleSelectRegion,
    handleSelectProvince,
    handleSelectCooperative,
    handleSelectCertification,
    handleSelectPriceRange,
    handleSearchChange,
    handleResetFilters,
    handleRetry,
  } = useRegionalFilter()

  const [isSearchFilterOpen, setIsSearchFilterOpen] = useState(false)
  const [rawActiveIndex, setRawActiveIndex] = useState(0)
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1)
  const [isLgViewport, setIsLgViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  )
  const searchInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    const handleResize = () => {
      setIsLgViewport(window.innerWidth >= 1024)
    }
    window.addEventListener('resize', handleResize, { passive: true })
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    if (!isSearchFilterOpen) return

    const focusTimer = window.setTimeout(() => {
      searchInputRef.current?.focus({ preventScroll: true })
    }, 120)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSearchFilterOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isSearchFilterOpen])

  const totalItems = paginatedProducts.length
  const activeIndex = totalItems > 0 ? wrapIndex(rawActiveIndex, totalItems) : 0

  const activeFilterCount = [
    selectedRegion !== 'All',
    selectedProvince !== 'All',
    selectedCooperative !== 'All',
    selectedCertification !== 'All',
    selectedPriceRange !== 'all',
    searchQuery.trim().length > 0,
  ].filter(Boolean).length

  const handleCarouselPrev = () => {
    if (totalItems <= 1) return
    setSlideDirection(-1)
    setRawActiveIndex((prev) => wrapIndex(prev - 1, totalItems))
  }

  const handleCarouselNext = () => {
    if (totalItems <= 1) return
    setSlideDirection(1)
    setRawActiveIndex((prev) => wrapIndex(prev + 1, totalItems))
  }

  const handleSelectDot = (targetIdx: number) => {
    if (targetIdx === activeIndex || totalItems <= 1) return
    const forwardDist = wrapIndex(targetIdx - activeIndex, totalItems)
    const backwardDist = wrapIndex(activeIndex - targetIdx, totalItems)
    setSlideDirection(forwardDist <= backwardDist ? 1 : -1)
    setRawActiveIndex(targetIdx)
  }

  const slotStep1 = isLgViewport ? 314 : 252
  const slotStep2 = isLgViewport ? 498 : 396
  const slotStepOut = isLgViewport ? 680 : 550

  const canUseFiveSlotCarousel = totalItems >= 5
  const fiveSlots = canUseFiveSlotCarousel
    ? ([-2, -1, 0, 1, 2] as const).map((offset) => {
        const idx = wrapIndex(activeIndex + offset, totalItems)
        return { offset, idx, product: paginatedProducts[idx] }
      })
    : []

  return (
    <section
      id={sectionId || undefined}
      className="mx-auto w-full max-w-[1440px] space-y-4 pb-2 pt-4 sm:space-y-5 sm:pt-5"
    >
      {/* Top Editorial Header + Unified Morphing Search & Filter Surface */}
      <div className="space-y-4 px-2 sm:px-4 lg:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Title + Subtitle */}
          <div className="space-y-2.5 lg:col-span-7">
            <h2 className="text-balance text-[clamp(1.85rem,3.1vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#141A15]">
              Các sản phẩm{' '}
              <span className="font-serif font-medium italic tracking-normal">tiêu biểu</span>.
            </h2>

            <p className="max-w-[56ch] text-pretty text-sm font-medium leading-relaxed text-[#4E5A4C] sm:text-base">
              Đạt chuẩn chứng nhận OCOP, VietGAP &amp; GlobalGAP tuyển chọn kĩ lưỡng trên từng sản phẩm.
            </p>
          </div>

          {/* Right: Frameless Editorial Quote Block with Yellow Quote Mark Above Left */}
          <div className="lg:col-span-5 lg:flex lg:justify-end lg:pt-1">
            <div className="max-w-[44ch] space-y-2.5">
              <Quote
                className="h-7 w-7 rotate-180 fill-[#EAB308] text-[#EAB308]"
                aria-hidden="true"
              />
              <p className="text-sm leading-relaxed text-[#4E5A4C]">
                Kết nối trực tiếp hợp tác xã từ Bắc vào Nam. Mỗi sản phẩm đều gắn nhật ký canh tác,
                kiểm soát cách ly PHI và tem QR truy xuất nguồn gốc rõ ràng trước khi mở bán.
              </p>
            </div>
          </div>
        </div>

        {/* Seamless Morphing Search Trigger -> Unified Search Pill + Filter Surface */}
        <LayoutGroup id="catalog-search-morph">
          <div className="pt-0.5">
            {!isSearchFilterOpen ? (
              <div className="flex flex-wrap items-center gap-3">
                <motion.div
                  layoutId="catalog-search-shell"
                  transition={SEARCH_MORPH_TRANSITION}
                  style={{ borderRadius: 24 }}
                  className="relative inline-flex border border-[#1E2D1E]/22 bg-white shadow-[0_2px_10px_rgba(20,26,21,0.05)]"
                >
                  <button
                    type="button"
                    onClick={() => setIsSearchFilterOpen(true)}
                    aria-expanded={false}
                    aria-controls="catalog-search-filter-panel"
                    aria-label="Mở tìm kiếm và bộ lọc đặc sản"
                    className={`group flex h-12 cursor-pointer items-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2 ${
                      activeFilterCount > 0
                        ? 'bg-[#1E2D1E] text-white'
                        : 'bg-transparent text-[#162016] hover:bg-[#ECEFE6]'
                    }`}
                  >
                    <motion.span
                      layoutId="catalog-search-circle"
                      transition={SEARCH_MORPH_TRANSITION}
                      style={{ borderRadius: 24 }}
                      className="relative flex h-12 w-12 shrink-0 items-center justify-center"
                    >
                      <span className="relative flex items-center justify-center">
                        <Search className="h-[18px] w-[18px]" aria-hidden="true" />
                        <SlidersHorizontal
                          className="absolute -bottom-1.5 -right-2 h-3 w-3 rounded-full bg-current p-[1px] text-white"
                          aria-hidden="true"
                        />
                      </span>
                    </motion.span>
                    <span className="max-w-0 overflow-hidden whitespace-nowrap pr-0 text-[13px] font-semibold opacity-0 transition-all duration-300 ease-out group-hover:max-w-[96px] group-hover:pr-4 group-hover:opacity-100 group-focus-visible:max-w-[96px] group-focus-visible:pr-4 group-focus-visible:opacity-100">
                      Tìm kiếm
                    </span>
                  </button>
                  {activeFilterCount > 0 && (
                    <span className="pointer-events-none absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#CEF244] px-1 text-[10px] font-extrabold text-[#142614]">
                      {activeFilterCount}
                    </span>
                  )}
                </motion.div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#1E2D1E]/20 bg-white px-3.5 py-1.5 text-xs font-bold text-[#162016] transition-colors hover:border-[#1E2D1E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Xóa lọc</span>
                  </button>
                )}
              </div>
            ) : (
              <motion.div
                id="catalog-search-filter-panel"
                layoutId="catalog-search-shell"
                transition={SEARCH_MORPH_TRANSITION}
                style={{ borderRadius: 24 }}
                className="w-full overflow-hidden border border-[#1E2D1E]/14 bg-white p-3.5 shadow-[0_14px_34px_rgba(20,26,21,0.07)] sm:p-4"
              >
                {/* Integrated Top Row: Search Pill with Nested Dark Circle Trigger at Left Cap */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex w-full items-center gap-2.5 rounded-full bg-[#E9EDE3] p-1.5 pr-3 transition-colors focus-within:bg-[#E4E9DD] focus-within:ring-2 focus-within:ring-[#1E2D1E]/15 lg:max-w-[64%]">
                    <motion.button
                      layoutId="catalog-search-circle"
                      transition={SEARCH_MORPH_TRANSITION}
                      style={{ borderRadius: 20 }}
                      type="button"
                      onClick={() => setIsSearchFilterOpen(false)}
                      aria-expanded={true}
                      aria-controls="catalog-search-filter-panel"
                      aria-label="Thu gọn tìm kiếm và bộ lọc"
                      title="Thu gọn tìm kiếm & Bộ lọc"
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center bg-[#1E2D1E] text-white transition-colors hover:bg-[#2C422B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </motion.button>

                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(event) => handleSearchChange(event.target.value)}
                      placeholder="Tìm tên nông sản, hợp tác xã, chứng nhận..."
                      aria-label="Tìm kiếm nông sản hoặc danh mục"
                      className="min-h-[38px] w-full bg-transparent text-sm font-medium text-[#162016] placeholder:text-[#5B6658] focus:outline-none"
                    />

                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => handleSearchChange('')}
                        aria-label="Xóa từ khóa tìm kiếm"
                        className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#4E5A4C] transition-colors hover:bg-[#1E2D1E]/10 hover:text-[#162016]"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {hasActiveFilters && (
                    <motion.button
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.18, delay: 0.08 }}
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-full border border-[#1E2D1E]/18 bg-[#F6F7F2] px-4 py-1.5 text-xs font-bold text-[#162016] transition-colors hover:border-[#1E2D1E] hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] sm:self-auto"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Xóa lọc</span>
                    </motion.button>
                  )}
                </div>

                {/* Integrated Filter Controls Inside the Same Unified Surface */}
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: 0.08, ease: ORGANIC_EASE }}
                  className="mt-4 space-y-4 border-t border-[#1E2D1E]/10 pt-4"
                >
                  {/* Region Filter Pills */}
                  <div
                    role="group"
                    aria-label="Lọc đặc sản theo vùng miền"
                    className="flex flex-wrap items-center gap-2"
                  >
                    {REGION_FILTER_OPTIONS.map((option) => {
                      const isSelected = selectedRegion === option.value
                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleSelectRegion(option.value)}
                          className={`min-h-[38px] cursor-pointer rounded-full border px-4 py-1.5 text-xs font-bold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] ${
                            isSelected
                              ? 'border-[#1E2D1E] bg-[#1E2D1E] text-white'
                              : 'border-[#1E2D1E]/16 bg-[#F6F7F2] text-[#162016] hover:border-[#1E2D1E] hover:bg-white'
                          }`}
                        >
                          {option.label}
                        </button>
                      )
                    })}
                  </div>

                  {/* 4 Cascading Filter Selects */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="space-y-1.5">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-[#4E5A4C]">
                        Tỉnh / Thành phố
                      </span>
                      <select
                        value={selectedProvince}
                        onChange={(event) => handleSelectProvince(event.target.value)}
                        className="min-h-[42px] w-full cursor-pointer rounded-xl border border-[#1E2D1E]/16 bg-[#F6F7F2] px-3.5 py-2 text-xs font-semibold text-[#162016] focus:border-[#1E2D1E] focus:bg-white focus:outline-none"
                      >
                        <option value="All">Tất cả tỉnh thành</option>
                        {provinceOptions.map((province) => (
                          <option key={province.value} value={province.value}>
                            {province.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-1.5">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-[#4E5A4C]">
                        Hợp tác xã
                      </span>
                      <select
                        value={selectedCooperative}
                        onChange={(event) => handleSelectCooperative(event.target.value)}
                        className="min-h-[42px] w-full cursor-pointer rounded-xl border border-[#1E2D1E]/16 bg-[#F6F7F2] px-3.5 py-2 text-xs font-semibold text-[#162016] focus:border-[#1E2D1E] focus:bg-white focus:outline-none"
                      >
                        <option value="All">Tất cả HTX</option>
                        {cooperativeOptions.map((coop) => (
                          <option key={coop.value} value={coop.value}>
                            {coop.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-1.5">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-[#4E5A4C]">
                        Chứng nhận
                      </span>
                      <select
                        value={selectedCertification}
                        onChange={(event) => handleSelectCertification(event.target.value)}
                        className="min-h-[42px] w-full cursor-pointer rounded-xl border border-[#1E2D1E]/16 bg-[#F6F7F2] px-3.5 py-2 text-xs font-semibold text-[#162016] focus:border-[#1E2D1E] focus:bg-white focus:outline-none"
                      >
                        <option value="All">Tất cả chứng nhận</option>
                        {certificationOptions.map((cert) => (
                          <option key={cert.value} value={cert.value}>
                            {cert.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-1.5">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-[#4E5A4C]">
                        Khoảng giá
                      </span>
                      <select
                        value={selectedPriceRange}
                        onChange={(event) =>
                          handleSelectPriceRange(event.target.value as PriceRangeFilter)
                        }
                        className="min-h-[42px] w-full cursor-pointer rounded-xl border border-[#1E2D1E]/16 bg-[#F6F7F2] px-3.5 py-2 text-xs font-semibold text-[#162016] focus:border-[#1E2D1E] focus:bg-white focus:outline-none"
                      >
                        {PRICE_RANGE_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </div>
        </LayoutGroup>
      </div>

      {/* Center Stage: Loading / Error / Empty / 5-Slot Spotlight Carousel */}
      {isLoading ? (
        <div
          aria-busy="true"
          className="flex items-center justify-center gap-6 overflow-hidden px-4 py-4"
        >
          <div className="hidden w-[290px] shrink-0 space-y-3 opacity-75 md:block">
            <div className="aspect-[1/0.94] rounded-[24px] bg-[#E8ECE2]" />
            <div className="h-5 w-3/4 rounded-md bg-[#E8ECE2]" />
          </div>
          <div className="w-[340px] shrink-0 space-y-3 sm:w-[370px]">
            <div className="aspect-[1/0.94] rounded-[24px] bg-[#DFE5D8]" />
            <div className="h-5 w-3/4 rounded-md bg-[#DFE5D8]" />
          </div>
          <div className="hidden w-[290px] shrink-0 space-y-3 opacity-75 md:block">
            <div className="aspect-[1/0.94] rounded-[24px] bg-[#E8ECE2]" />
            <div className="h-5 w-3/4 rounded-md bg-[#E8ECE2]" />
          </div>
        </div>
      ) : errorMessage ? (
        <div
          role="alert"
          className="mx-auto flex max-w-xl flex-col items-center justify-center gap-3 rounded-[22px] border border-red-200 bg-white p-10 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-700">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-base font-bold text-[#162016]">Chưa thể tải danh mục nông sản</p>
            <p className="text-sm text-[#4E5A4C]">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-1 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#1E2D1E] px-6 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#2C422B]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Thử tải lại</span>
          </button>
        </div>
      ) : totalItems === 0 ? (
        <div className="mx-auto flex max-w-xl flex-col items-center justify-center gap-3 rounded-[22px] border border-[#1E2D1E]/12 bg-white p-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E9F0E5] text-[#15520D]">
            <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-base font-bold text-[#162016]">
              Không tìm thấy đặc sản phù hợp bộ lọc
            </p>
            <p className="text-sm text-[#4E5A4C]">
              Thử đổi vùng miền, chứng nhận, khoảng giá hoặc xóa từ khóa tìm kiếm.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-1 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#1E2D1E] px-6 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#2C422B]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Đặt lại bộ lọc</span>
          </button>
        </div>
      ) : (
        <>
          {/* 5-Slot Spotlight Carousel (3 Full Cards + 2 Peeking Edge Cards, Center Card Enlarged) */}
          {canUseFiveSlotCarousel ? (
            <div className="relative -mt-1 w-full overflow-hidden">
              {/* Frameless Bold Left & Right Navigation Chevrons */}
              <button
                type="button"
                onClick={handleCarouselPrev}
                aria-label="Xem sản phẩm trước"
                className="group absolute left-2 top-[43%] z-30 flex h-14 w-14 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#141A15] transition-transform duration-200 hover:-translate-x-0.5 hover:scale-110 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] sm:left-4"
              >
                <ChevronLeft
                  className="h-10 w-10 drop-shadow-[0_2px_10px_rgba(255,255,255,0.98)] sm:h-11 sm:w-11"
                  strokeWidth={2.75}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={handleCarouselNext}
                aria-label="Xem sản phẩm tiếp theo"
                className="group absolute right-2 top-[43%] z-30 flex h-14 w-14 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#141A15] transition-transform duration-200 hover:translate-x-0.5 hover:scale-110 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] sm:right-4"
              >
                <ChevronRight
                  className="h-10 w-10 drop-shadow-[0_2px_10px_rgba(255,255,255,0.98)] sm:h-11 sm:w-11"
                  strokeWidth={2.75}
                  aria-hidden="true"
                />
              </button>

              {/* Desktop / Tablet Animated 5-Slot Layered Coverflow Stage With Soft Edge Mask */}
              <div
                style={{
                  maskImage:
                    'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.22) 4%, black 13%, black 87%, rgba(0,0,0,0.22) 96%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.22) 4%, black 13%, black 87%, rgba(0,0,0,0.22) 96%, transparent 100%)',
                }}
                className="relative hidden h-[385px] w-full items-center justify-center md:flex lg:h-[430px]"
              >
                <AnimatePresence initial={false} custom={{ dir: slideDirection, stepOut: slotStepOut }}>
                  {fiveSlots.map(({ offset, product }) => {
                    const isCenter = offset === 0
                    const isSide = Math.abs(offset) === 1
                    const sign = Math.sign(offset)
                    const slotX = isCenter ? 0 : isSide ? sign * slotStep1 : sign * slotStep2
                    const slotRotateY = isCenter ? 0 : isSide ? sign * 15 : sign * 26
                    const slotScale = isCenter ? 1 : isSide ? 0.85 : 0.72
                    const slotOpacity = isCenter ? 1 : isSide ? 0.9 : 0.74
                    const slotFilter = isCenter
                      ? 'blur(0px)'
                      : isSide
                        ? 'blur(0.8px)'
                        : 'blur(2.2px)'
                    const slotZIndex = isCenter ? 30 : isSide ? 20 : 10

                    return (
                      <motion.div
                        key={product.id}
                        custom={{ dir: slideDirection, stepOut: slotStepOut }}
                        variants={carouselEdgeVariants}
                        initial="enter"
                        animate={{
                          transformPerspective: 1200,
                          x: slotX,
                          rotateY: slotRotateY,
                          scale: slotScale,
                          opacity: slotOpacity,
                          filter: slotFilter,
                        }}
                        exit="exit"
                        whileHover={
                          isSide
                            ? {
                                opacity: 1,
                                filter: 'blur(0px)',
                                rotateY: sign * 5,
                                scale: 0.87,
                              }
                            : undefined
                        }
                        transition={CAROUSEL_SLIDE_TRANSITION}
                        style={{
                          zIndex: slotZIndex,
                          backfaceVisibility: 'hidden',
                        }}
                        className="absolute inset-y-0 left-1/2 my-auto -ml-[136px] h-fit w-[272px] rounded-[26px] bg-[#F6F7F2] will-change-transform lg:-ml-[166px] lg:w-[332px]"
                      >
                        <ProductBatchCard product={product} />
                      </motion.div>
                    )
                  })}
                </AnimatePresence>
              </div>

              {/* Mobile Animated Single Spotlight Card (< 768px) */}
              <div className="mx-auto max-w-[340px] px-4 md:hidden">
                <AnimatePresence mode="wait" initial={false} custom={slideDirection}>
                  <motion.div
                    key={paginatedProducts[activeIndex].id}
                    custom={slideDirection}
                    variants={mobileSlideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.32, ease: ORGANIC_EASE }}
                  >
                    <ProductBatchCard product={paginatedProducts[activeIndex]} />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Carousel Pagination Dots */}
              <div
                role="tablist"
                aria-label="Chọn sản phẩm tiêu biểu"
                className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5 px-4"
              >
                {paginatedProducts.map((product, idx) => {
                  const isCurrent = idx === activeIndex
                  return (
                    <button
                      key={`dot-${product.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`Xem sản phẩm ${idx + 1}: ${product.name}`}
                      onClick={() => handleSelectDot(idx)}
                      className="group flex cursor-pointer items-center justify-center rounded-full px-1 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
                    >
                      <span
                        className={`block h-2 rounded-full transition-all duration-300 ${
                          isCurrent
                            ? 'w-7 bg-[#1E2D1E]'
                            : 'w-2 bg-[#1E2D1E]/22 group-hover:bg-[#1E2D1E]/55'
                        }`}
                      />
                    </button>
                  )
                })}
              </div>
            </div>
          ) : (
            /* When Filtered to Fewer Than 5 Products, Center Cleanly Without Duplicate Ghosts */
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 sm:grid-cols-2 lg:grid-cols-3">
              {paginatedProducts.map((product) => (
                <ProductBatchCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}
