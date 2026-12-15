import { useMemo, useState } from 'react'
import type { FeaturedBatchProduct, PriceRangeFilter, RegionFilter } from '../types/home'

const ITEMS_PER_PAGE = 3

function matchesPriceRange(price: number, range: PriceRangeFilter): boolean {
  switch (range) {
    case 'under-100k':
      return price < 100000
    case '100k-250k':
      return price >= 100000 && price <= 250000
    case 'over-250k':
      return price > 250000
    default:
      return true
  }
}

export function useRegionalFilter(products: readonly FeaturedBatchProduct[]) {
  const [selectedRegion, setSelectedRegion] = useState<RegionFilter>('All')
  const [selectedProvince, setSelectedProvince] = useState<string>('All')
  const [selectedCooperative, setSelectedCooperative] = useState<string>('All')
  const [selectedCertification, setSelectedCertification] = useState<string>('All')
  const [selectedPriceRange, setSelectedPriceRange] = useState<PriceRangeFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  /** Step 1: Products narrowed by Region (feeds Province options) */
  const regionScopedProducts = useMemo(() => {
    if (selectedRegion === 'All') return products
    return products.filter((item) => item.region === selectedRegion)
  }, [products, selectedRegion])

  const provinceOptions = useMemo(
    () => Array.from(new Set(regionScopedProducts.map((item) => item.provinceName))),
    [regionScopedProducts],
  )

  /** Step 2: Products narrowed by Region -> Province (feeds Cooperative options) */
  const provinceScopedProducts = useMemo(() => {
    if (selectedProvince === 'All') return regionScopedProducts
    return regionScopedProducts.filter((item) => item.provinceName === selectedProvince)
  }, [regionScopedProducts, selectedProvince])

  const cooperativeOptions = useMemo(
    () => Array.from(new Set(provinceScopedProducts.map((item) => item.cooperativeName))),
    [provinceScopedProducts],
  )

  /** Final filtered catalog across all cascading filters + search */
  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return provinceScopedProducts.filter((item) => {
      if (selectedCooperative !== 'All' && item.cooperativeName !== selectedCooperative) {
        return false
      }
      if (
        selectedCertification !== 'All' &&
        !item.certifications.includes(selectedCertification)
      ) {
        return false
      }
      if (!matchesPriceRange(item.lowestPrice, selectedPriceRange)) {
        return false
      }
      if (!normalizedQuery) return true

      const haystack = [
        item.name,
        item.batchCode,
        item.cooperativeName,
        item.provinceName,
        item.regionLabel,
        ...item.certifications,
      ]
        .join(' ')
        .toLowerCase()

      return haystack.includes(normalizedQuery)
    })
  }, [
    provinceScopedProducts,
    searchQuery,
    selectedCertification,
    selectedCooperative,
    selectedPriceRange,
  ])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)

  const paginatedProducts = useMemo(() => {
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filteredProducts, safePage])

  const hasActiveFilters =
    selectedRegion !== 'All' ||
    selectedProvince !== 'All' ||
    selectedCooperative !== 'All' ||
    selectedCertification !== 'All' ||
    selectedPriceRange !== 'all' ||
    searchQuery.trim().length > 0

  const handleSelectRegion = (region: RegionFilter) => {
    setSelectedRegion(region)
    setSelectedProvince('All')
    setSelectedCooperative('All')
    setCurrentPage(1)
  }

  const handleSelectProvince = (province: string) => {
    setSelectedProvince(province)
    setSelectedCooperative('All')
    setCurrentPage(1)
  }

  const handleSelectCooperative = (cooperative: string) => {
    setSelectedCooperative(cooperative)
    setCurrentPage(1)
  }

  const handleSelectCertification = (certification: string) => {
    setSelectedCertification(certification)
    setCurrentPage(1)
  }

  const handleSelectPriceRange = (range: PriceRangeFilter) => {
    setSelectedPriceRange(range)
    setCurrentPage(1)
  }

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }

  const handleResetFilters = () => {
    setSelectedRegion('All')
    setSelectedProvince('All')
    setSelectedCooperative('All')
    setSelectedCertification('All')
    setSelectedPriceRange('all')
    setSearchQuery('')
    setCurrentPage(1)
  }

  const handlePrev = () => {
    setCurrentPage((prev) => (prev <= 1 ? totalPages : prev - 1))
  }

  const handleNext = () => {
    setCurrentPage((prev) => (prev >= totalPages ? 1 : prev + 1))
  }

  return {
    selectedRegion,
    selectedProvince,
    selectedCooperative,
    selectedCertification,
    selectedPriceRange,
    searchQuery,
    provinceOptions,
    cooperativeOptions,
    filteredCount: filteredProducts.length,
    paginatedProducts,
    currentPage: safePage,
    totalPages,
    itemsPerPage: ITEMS_PER_PAGE,
    hasActiveFilters,
    handleSelectRegion,
    handleSelectProvince,
    handleSelectCooperative,
    handleSelectCertification,
    handleSelectPriceRange,
    handleSearchChange,
    handleResetFilters,
    handleGoToPage: setCurrentPage,
    handlePrev,
    handleNext,
  }
}
