import { useState } from 'react'
import {
  AlertCircle,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { ProductBatchCard } from '../components/home/ProductBatchCard'
import { EditorialFooter } from '../components/layout/EditorialFooter'
import { TopNavBar } from '../components/layout/TopNavBar'
import { PRICE_RANGE_OPTIONS, REGION_FILTER_OPTIONS } from '../data/homeData'
import { useRegionalFilter } from '../hooks/useRegionalFilter'
import type { PriceRangeFilter } from '../types/home'

export function ProductsCatalogPage() {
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

  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const activeDropdownCount = [
    selectedProvince !== 'All',
    selectedCooperative !== 'All',
    selectedCertification !== 'All',
    selectedPriceRange !== 'all',
  ].filter(Boolean).length

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7F2]">
      <TopNavBar />

      <main className="mx-auto w-full max-w-[1380px] flex-1 space-y-8 px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4E5A4C]">
              Danh mục toàn bộ sản phẩm
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#141A15] sm:text-4xl">
              Đặc sản 3 miền AgriTrace OCOP
            </h1>
          </div>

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
                  className={`min-h-[40px] cursor-pointer rounded-full border px-4 py-2 text-xs font-bold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] ${
                    isSelected
                      ? 'border-[#1E2D1E] bg-[#1E2D1E] text-white'
                      : 'border-[#1E2D1E]/18 bg-white text-[#162016] hover:border-[#1E2D1E]'
                  }`}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Search & Cascading Filters Bar */}
        <div className="rounded-[22px] border border-[#1E2D1E]/12 bg-white p-3.5 sm:p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 md:max-w-lg">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4E5A4C]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Tìm tên nông sản, hợp tác xã, chứng nhận..."
                aria-label="Tìm kiếm nông sản hoặc danh mục"
                className="min-h-[44px] w-full rounded-full border border-[#1E2D1E]/18 bg-[#F6F7F2] py-2.5 pl-11 pr-10 text-sm font-medium text-[#162016] placeholder:text-[#5B6658] focus:border-[#1E2D1E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E2D1E]/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#4E5A4C] hover:bg-[#1E2D1E]/10 hover:text-[#162016]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsFilterOpen((prev) => !prev)}
                aria-expanded={isFilterOpen}
                aria-controls="products-page-filters"
                className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-colors duration-200 sm:text-sm ${
                  isFilterOpen || activeDropdownCount > 0
                    ? 'border-[#1E2D1E] bg-[#1E2D1E] text-white'
                    : 'border-[#1E2D1E]/22 bg-white text-[#162016] hover:border-[#1E2D1E]'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>Bộ lọc nâng cao</span>
                {activeDropdownCount > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-extrabold text-[#1E2D1E]">
                    {activeDropdownCount}
                  </span>
                )}
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#1E2D1E]/22 bg-white px-4 py-2 text-xs font-bold text-[#162016] transition-colors hover:border-[#1E2D1E]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Đặt lại</span>
                </button>
              )}

              <span
                aria-live="polite"
                className="font-mono-tech pl-1 text-xs font-semibold text-[#4E5A4C]"
              >
                {filteredCount} sản phẩm
              </span>
            </div>
          </div>

          {isFilterOpen && (
            <div
              id="products-page-filters"
              className="mt-3.5 grid grid-cols-1 gap-3 border-t border-[#1E2D1E]/10 pt-3.5 sm:grid-cols-2 lg:grid-cols-4"
            >
              <label className="space-y-1.5">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#4E5A4C]">
                  Tỉnh / Thành phố
                </span>
                <select
                  value={selectedProvince}
                  onChange={(event) => handleSelectProvince(event.target.value)}
                  className="min-h-[42px] w-full cursor-pointer rounded-xl border border-[#1E2D1E]/18 bg-[#F6F7F2] px-3.5 py-2 text-xs font-semibold text-[#162016]"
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
                  className="min-h-[42px] w-full cursor-pointer rounded-xl border border-[#1E2D1E]/18 bg-[#F6F7F2] px-3.5 py-2 text-xs font-semibold text-[#162016]"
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
                  className="min-h-[42px] w-full cursor-pointer rounded-xl border border-[#1E2D1E]/18 bg-[#F6F7F2] px-3.5 py-2 text-xs font-semibold text-[#162016]"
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
                  className="min-h-[42px] w-full cursor-pointer rounded-xl border border-[#1E2D1E]/18 bg-[#F6F7F2] px-3.5 py-2 text-xs font-semibold text-[#162016]"
                >
                  {PRICE_RANGE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>

        {/* Full Product Grid */}
        {isLoading ? (
          <div
            aria-busy="true"
            className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 9 }).map((_, idx) => (
              <div key={idx} className="space-y-3.5">
                <div className="aspect-[1/0.94] w-full rounded-[24px] bg-[#E8ECE2]" />
                <div className="flex items-center justify-between gap-3">
                  <div className="h-5 w-3/5 rounded-md bg-[#E8ECE2]" />
                  <div className="h-5 w-1/5 rounded-md bg-[#E8ECE2]" />
                </div>
                <div className="h-3.5 w-2/3 rounded-md bg-[#E8ECE2]" />
              </div>
            ))}
          </div>
        ) : errorMessage ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center gap-3 rounded-[22px] border border-red-200 bg-white p-12 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-700">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="text-base font-bold text-[#162016]">Chưa thể tải danh mục nông sản</p>
            <p className="text-sm text-[#4E5A4C]">{errorMessage}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-1 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#1E2D1E] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#2C422B]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Thử tải lại</span>
            </button>
          </div>
        ) : paginatedProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-[22px] border border-[#1E2D1E]/12 bg-white p-12 text-center">
            <p className="text-base font-bold text-[#162016]">
              Không tìm thấy đặc sản phù hợp bộ lọc
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#1E2D1E] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#2C422B]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Đặt lại bộ lọc</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedProducts.map((product) => (
              <ProductBatchCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      <EditorialFooter activeQuickLink="Sản phẩm" />
    </div>
  )
}
