import { useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { AnimatePresence, motion, type Variants } from 'motion/react'
import { PRICE_RANGE_OPTIONS, REGION_FILTER_OPTIONS } from '../../data/homeData'
import { useRegionalFilter } from '../../hooks/useRegionalFilter'
import { ORGANIC_EASE, SCROLL_VIEWPORT, waterRiseVariants } from '../../lib/motion'
import type { PriceRangeFilter } from '../../types/home'
import { ProductBatchCard } from './ProductBatchCard'

const headingContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.12,
      staggerChildren: 0.22,
    },
  },
}

const headingItemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 1.0,
      ease: ORGANIC_EASE,
    },
  },
}

const filterContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.22,
      staggerChildren: 0.14,
    },
  },
}

const filterChipVariants: Variants = {
  hidden: { opacity: 0, x: 40 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.85,
      ease: ORGANIC_EASE,
    },
  },
}

const arrowGroupVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.3,
      staggerChildren: 0.2,
    },
  },
}

export function RegionalSpecialtiesSection() {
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
    filteredCount,
    paginatedProducts,
    currentPage,
    totalPages,
    itemsPerPage,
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
    handleGoToPage,
    handlePrev,
    handleNext,
  } = useRegionalFilter()

  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const rangeStart = filteredCount === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1
  const rangeEnd = Math.min(currentPage * itemsPerPage, filteredCount)
  const activeDropdownCount = [
    selectedProvince !== 'All',
    selectedCooperative !== 'All',
    selectedCertification !== 'All',
    selectedPriceRange !== 'all',
  ].filter(Boolean).length

  return (
    <section id="dac-san" className="space-y-6">
      {/* Row 1: Editorial Heading + Region Pills + Prev/Next Arrows */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <motion.div
          variants={headingContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={SCROLL_VIEWPORT}
        >
          <motion.span
            variants={headingItemVariants}
            className="block text-xs font-bold uppercase tracking-widest text-tertiary"
          >
            Collections
          </motion.span>
          <motion.h2
            variants={headingItemVariants}
            className="mt-1 text-3xl font-extrabold uppercase leading-tight tracking-tight text-on-primary-fixed sm:text-4xl"
          >
            ĐẶC SẢN NỔI BẬT
          </motion.h2>
        </motion.div>

        <motion.div
          role="group"
          aria-label="Lọc đặc sản theo vùng miền"
          variants={filterContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={SCROLL_VIEWPORT}
          className="flex flex-wrap items-center gap-2"
        >
          {REGION_FILTER_OPTIONS.map((option) => {
            const isSelected = selectedRegion === option.value
            return (
              <motion.button
                key={option.value}
                variants={filterChipVariants}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectRegion(option.value)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary ${
                  isSelected
                    ? 'bg-on-primary-fixed text-surface-container-lowest'
                    : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-lowest hover:text-on-primary-fixed'
                }`}
              >
                {option.label}
              </motion.button>
            )
          })}
        </motion.div>

        <motion.div
          variants={arrowGroupVariants}
          initial="hidden"
          whileInView="visible"
          viewport={SCROLL_VIEWPORT}
          className="hidden items-center gap-3 sm:flex"
        >
          <div className="overflow-hidden p-0.5">
            <motion.button
              variants={waterRiseVariants}
              type="button"
              onClick={handlePrev}
              disabled={totalPages <= 1 || isLoading}
              aria-label="Trang trước"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-on-primary-fixed bg-surface-container-lowest text-on-primary-fixed transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
            </motion.button>
          </div>
          <div className="overflow-hidden p-0.5">
            <motion.button
              variants={waterRiseVariants}
              type="button"
              onClick={handleNext}
              disabled={totalPages <= 1 || isLoading}
              aria-label="Trang tiếp theo"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-on-primary-fixed bg-on-primary-fixed text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Row 2: Always-Visible Inline Search + Labeled Filter Toggle -> Collapsible Cascading Dropdowns */}
      <div className="space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Tìm nông sản, danh mục..."
              aria-label="Tìm kiếm nông sản hoặc danh mục"
              className="w-full rounded-full border border-outline-variant/65 bg-surface-container-lowest py-2.5 pl-10 pr-9 text-xs font-medium text-on-surface placeholder:text-[#5E6656] focus:border-tertiary focus:outline-none focus:ring-2 focus:ring-tertiary/30 sm:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-on-surface-variant hover:text-on-primary-fixed focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsFilterOpen((prev) => !prev)}
              aria-expanded={isFilterOpen}
              aria-controls="catalog-cascading-filters"
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary sm:text-sm ${
                isFilterOpen || activeDropdownCount > 0
                  ? 'border-on-primary-fixed bg-on-primary-fixed text-surface-container-lowest'
                  : 'border-outline-variant/80 bg-surface-container-lowest text-on-primary-fixed hover:border-on-primary-fixed'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Bộ lọc</span>
              {activeDropdownCount > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-tertiary-fixed px-1.5 text-[11px] font-extrabold text-on-tertiary-fixed">
                  {activeDropdownCount}
                </span>
              )}
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 text-xs font-bold text-on-primary-fixed transition-colors hover:border-on-primary-fixed focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Đặt lại</span>
              </button>
            )}
          </div>
        </div>

        <AnimatePresence initial={false}>
          {isFilterOpen && (
            <motion.div
              id="catalog-cascading-filters"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: ORGANIC_EASE }}
              className="overflow-hidden"
            >
              <div className="rounded-3xl border border-outline-variant/45 bg-surface-container-low/85 p-3.5">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  <select
                    aria-label="Lọc theo tỉnh thành"
                    value={selectedProvince}
                    onChange={(event) => handleSelectProvince(event.target.value)}
                    className="w-full rounded-full border border-outline-variant/55 bg-surface-container-lowest px-4 py-2.5 text-xs font-semibold text-on-surface focus:border-tertiary focus:outline-none focus:ring-2 focus:ring-tertiary/30"
                  >
                    <option value="All">Tất cả tỉnh thành</option>
                    {provinceOptions.map((province) => (
                      <option key={province.value} value={province.value}>
                        {province.label}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Lọc theo hợp tác xã"
                    value={selectedCooperative}
                    onChange={(event) => handleSelectCooperative(event.target.value)}
                    className="w-full rounded-full border border-outline-variant/55 bg-surface-container-lowest px-4 py-2.5 text-xs font-semibold text-on-surface focus:border-tertiary focus:outline-none focus:ring-2 focus:ring-tertiary/30"
                  >
                    <option value="All">Tất cả HTX</option>
                    {cooperativeOptions.map((coop) => (
                      <option key={coop.value} value={coop.value}>
                        {coop.label}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Lọc theo chứng nhận"
                    value={selectedCertification}
                    onChange={(event) => handleSelectCertification(event.target.value)}
                    className="w-full rounded-full border border-outline-variant/55 bg-surface-container-lowest px-4 py-2.5 text-xs font-semibold text-on-surface focus:border-tertiary focus:outline-none focus:ring-2 focus:ring-tertiary/30"
                  >
                    <option value="All">Tất cả chứng nhận</option>
                    {certificationOptions.map((cert) => (
                      <option key={cert.value} value={cert.value}>
                        {cert.label}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Lọc theo khoảng giá"
                    value={selectedPriceRange}
                    onChange={(event) =>
                      handleSelectPriceRange(event.target.value as PriceRangeFilter)
                    }
                    className="w-full rounded-full border border-outline-variant/55 bg-surface-container-lowest px-4 py-2.5 text-xs font-semibold text-on-surface focus:border-tertiary focus:outline-none focus:ring-2 focus:ring-tertiary/30"
                  >
                    {PRICE_RANGE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Product Grid: Loading Skeleton / Error State / Empty State / Live Data */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3" aria-busy="true">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="animate-pulse rounded-3xl bg-secondary-fixed/60 p-6"
            >
              <div className="mb-5 h-56 rounded-2xl bg-surface-container-high" />
              <div className="mb-3 flex gap-2">
                <div className="h-6 w-20 rounded-full bg-surface-container-high" />
                <div className="h-6 w-16 rounded-full bg-surface-container-high" />
              </div>
              <div className="mb-2 h-6 w-4/5 rounded-lg bg-surface-container-high" />
              <div className="mb-6 h-4 w-3/5 rounded-lg bg-surface-container-high" />
              <div className="h-11 w-full rounded-full bg-surface-container-high" />
            </div>
          ))}
        </div>
      ) : errorMessage ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-red-200 bg-surface-container-lowest p-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-700">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="max-w-md space-y-1">
            <p className="text-base font-bold text-on-primary-fixed">
              Chưa thể tải danh mục nông sản
            </p>
            <p className="text-sm text-on-surface-variant">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-1 inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Thử tải lại</span>
          </button>
        </div>
      ) : paginatedProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-outline-variant/40 bg-surface-container-lowest p-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary-container text-on-secondary-fixed">
            <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-base font-bold text-on-primary-fixed">
              Không tìm thấy đặc sản phù hợp bộ lọc
            </p>
            <p className="text-sm text-on-surface-variant">
              Thử đổi tỉnh thành, chứng nhận, khoảng giá hoặc xóa từ khóa tìm kiếm.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-1 inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Đặt lại bộ lọc</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {paginatedProducts.map((product) => (
            <ProductBatchCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Row 3: Pagination Bar */}
      {!isLoading && filteredCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <p className="font-mono-tech text-xs font-semibold text-on-surface-variant">
            {rangeStart === rangeEnd ? rangeEnd : `${rangeStart}–${rangeEnd}`} of {filteredCount}
          </p>

          <nav aria-label="Phân trang danh mục đặc sản" className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              disabled={totalPages <= 1}
              aria-label="Trang trước"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-primary-fixed transition-colors hover:border-on-primary-fixed disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            {Array.from({ length: totalPages }, (_, index) => {
              const pageNumber = index + 1
              const isActive = pageNumber === currentPage
              return (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => handleGoToPage(pageNumber)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    isActive
                      ? 'border border-on-primary-fixed bg-on-primary-fixed text-surface-container-lowest'
                      : 'border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:border-on-primary-fixed hover:text-on-primary-fixed'
                  }`}
                >
                  {pageNumber}
                </button>
              )
            })}

            <button
              type="button"
              onClick={handleNext}
              disabled={totalPages <= 1}
              aria-label="Trang tiếp theo"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-primary-fixed transition-colors hover:border-on-primary-fixed disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        </div>
      )}
    </section>
  )
}
