import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  getApprovedCooperativesApi,
  getCertificationsApi,
  getProvincesApi,
  getRegionsApi,
  searchCatalogProductsApi,
  type ApprovedCooperativeApiDto,
  type CatalogProductApiDto,
  type CertificationApiDto,
  type ProvinceApiDto,
  type RegionApiDto,
} from '../api/catalogApi'
import { ApiError } from '../api/client'
import { formatVnd } from '../data/checkoutData'
import type { FeaturedBatchProduct, PriceRangeFilter, RegionFilter } from '../types/home'

type RegionCode = Exclude<RegionFilter, 'All'>
import { normalizeCertificationLabel, resolveCardImageSlot } from '../utils/productImageMapper'

const ITEMS_PER_PAGE = 3

function resolveRegionCode(regionName: string): RegionCode {
  const lower = regionName.toLowerCase()
  if (lower.includes('bắc')) return 'North'
  if (lower.includes('trung')) return 'Central'
  return 'South'
}

function resolvePriceBounds(range: PriceRangeFilter): { minPrice?: number; maxPrice?: number } {
  switch (range) {
    case 'under-100k':
      return { maxPrice: 99999 }
    case '100k-250k':
      return { minPrice: 100000, maxPrice: 250000 }
    case 'over-250k':
      return { minPrice: 250001 }
    default:
      return {}
  }
}

function mapCatalogDtoToCard(dto: CatalogProductApiDto): FeaturedBatchProduct {
  const normalizedCerts = dto.certifications.map(normalizeCertificationLabel)
  const primaryBadge = normalizedCerts[0] ?? 'Đạt chuẩn'
  const regionCode = resolveRegionCode(dto.regionName)
  const ratingText = dto.reviewCount > 0 ? dto.averageRating.toFixed(1) : '5.0'

  return {
    id: dto.productId,
    detailProductId: dto.productId,
    name: normalizeCertificationLabel(dto.name),
    region: regionCode,
    regionLabel: dto.regionName,
    provinceName: dto.provinceName,
    cooperativeName: dto.cooperativeName,
    batchCode: `Còn ${dto.totalAvailableQuantity} ${dto.unit}`,
    primaryBadge,
    certifications: normalizedCerts.length > 0 ? normalizedCerts : [primaryBadge],
    safetyBadge: 'PHI Safe',
    lowestPrice: dto.minPrice,
    priceText: formatVnd(dto.minPrice),
    unitLabel: `/ ${dto.unit}`,
    ratingScore: ratingText,
    reviewCount: dto.reviewCount,
    imageSlot: resolveCardImageSlot(dto.name, dto.productId, dto.primaryImageUrl),
  }
}

function parseRegionParam(value: string | null): RegionFilter | null {
  if (value === 'North' || value === 'Central' || value === 'South' || value === 'All') {
    return value
  }
  return null
}

export function useRegionalFilter() {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlRegion = parseRegionParam(searchParams.get('region'))

  const [regions, setRegions] = useState<readonly RegionApiDto[]>([])
  const [provinces, setProvinces] = useState<readonly ProvinceApiDto[]>([])
  const [cooperatives, setCooperatives] = useState<readonly ApprovedCooperativeApiDto[]>([])
  const [certifications, setCertifications] = useState<readonly CertificationApiDto[]>([])

  const [manualRegion, setManualRegion] = useState<RegionFilter>('All')
  const selectedRegion: RegionFilter = urlRegion ?? manualRegion
  const [selectedProvinceId, setSelectedProvinceId] = useState<string>('All')
  const [selectedCooperativeId, setSelectedCooperativeId] = useState<string>('All')
  const [selectedCertType, setSelectedCertType] = useState<string>('All')
  const [selectedPriceRange, setSelectedPriceRange] = useState<PriceRangeFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [reloadNonce, setReloadNonce] = useState(0)

  const [fetchState, setFetchState] = useState<{
    readonly key: string
    readonly products: readonly FeaturedBatchProduct[]
    readonly totalCount: number
    readonly totalPages: number
    readonly errorMessage: string | null
  }>({
    key: '',
    products: [],
    totalCount: 0,
    totalPages: 1,
    errorMessage: null,
  })

  // Debounce search text slightly for smooth typing
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim())
    }, 260)
    return () => window.clearTimeout(timer)
  }, [searchQuery])

  // 1. Load static reference data: Regions + Certifications
  useEffect(() => {
    const controller = new AbortController()
    Promise.all([
      getRegionsApi(controller.signal),
      getCertificationsApi(controller.signal),
    ])
      .then(([regionList, certList]) => {
        setRegions(regionList)
        setCertifications(certList)
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
      })
    return () => controller.abort()
  }, [reloadNonce])

  const selectedRegionId = useMemo(() => {
    if (selectedRegion === 'All') return undefined
    const match = regions.find(
      (item) => item.code.toLowerCase() === selectedRegion.toLowerCase(),
    )
    if (match) return match.id
    return selectedRegion === 'North' ? 1 : selectedRegion === 'Central' ? 2 : 3
  }, [regions, selectedRegion])

  // 2. Cascade: Region -> Provinces
  useEffect(() => {
    const controller = new AbortController()
    getProvincesApi(selectedRegionId, controller.signal)
      .then((list) => setProvinces(list))
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
      })
    return () => controller.abort()
  }, [selectedRegionId, reloadNonce])

  // 3. Cascade: Region + Province -> Approved Cooperatives
  useEffect(() => {
    const controller = new AbortController()
    const provinceIdNum = selectedProvinceId === 'All' ? undefined : Number(selectedProvinceId)
    getApprovedCooperativesApi(
      { regionId: selectedRegionId, provinceId: provinceIdNum },
      controller.signal,
    )
      .then((list) => setCooperatives(list))
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
      })
    return () => controller.abort()
  }, [selectedRegionId, selectedProvinceId, reloadNonce])

  const activeRequestKey = [
    selectedRegionId ?? 'all',
    selectedProvinceId,
    selectedCooperativeId,
    selectedCertType,
    selectedPriceRange,
    debouncedSearch,
    currentPage,
    reloadNonce,
  ].join('|')

  // 4. Fetch paged products from real Catalog API
  useEffect(() => {
    const controller = new AbortController()
    const { minPrice, maxPrice } = resolvePriceBounds(selectedPriceRange)
    const provinceIdNum = selectedProvinceId === 'All' ? undefined : Number(selectedProvinceId)

    searchCatalogProductsApi(
      {
        regionId: selectedRegionId,
        provinceId: provinceIdNum,
        cooperativeId: selectedCooperativeId === 'All' ? undefined : selectedCooperativeId,
        certType: selectedCertType === 'All' ? undefined : selectedCertType,
        minPrice,
        maxPrice,
        search: debouncedSearch || undefined,
        page: currentPage,
        pageSize: ITEMS_PER_PAGE,
      },
      controller.signal,
    )
      .then((res) => {
        if (controller.signal.aborted) return
        setFetchState({
          key: activeRequestKey,
          products: res.items.map(mapCatalogDtoToCard),
          totalCount: res.totalCount,
          totalPages: Math.max(1, res.totalPages),
          errorMessage: null,
        })
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        const message =
          err instanceof ApiError
            ? err.message
            : 'Không thể tải danh mục nông sản từ máy chủ. Vui lòng thử lại.'
        setFetchState({
          key: activeRequestKey,
          products: [],
          totalCount: 0,
          totalPages: 1,
          errorMessage: message,
        })
      })

    return () => controller.abort()
  }, [
    activeRequestKey,
    currentPage,
    debouncedSearch,
    selectedCertType,
    selectedCooperativeId,
    selectedPriceRange,
    selectedProvinceId,
    selectedRegionId,
  ])

  const isLoading = fetchState.key !== activeRequestKey
  const { products, totalCount, totalPages, errorMessage } = fetchState

  const provinceOptions = useMemo(
    () => provinces.map((p) => ({ value: String(p.id), label: p.name })),
    [provinces],
  )

  const cooperativeOptions = useMemo(
    () => cooperatives.map((c) => ({ value: c.id, label: c.name })),
    [cooperatives],
  )

  const certificationOptions = useMemo(
    () =>
      certifications.map((c) => ({
        value: c.type,
        label: normalizeCertificationLabel(c.name),
      })),
    [certifications],
  )

  const hasActiveFilters =
    selectedRegion !== 'All' ||
    selectedProvinceId !== 'All' ||
    selectedCooperativeId !== 'All' ||
    selectedCertType !== 'All' ||
    selectedPriceRange !== 'all' ||
    searchQuery.trim().length > 0

  const handleSelectRegion = useCallback(
    (region: RegionFilter) => {
      setManualRegion(region)
      setSelectedProvinceId('All')
      setSelectedCooperativeId('All')
      setCurrentPage(1)
      if (searchParams.has('region')) {
        const next = new URLSearchParams(searchParams)
        if (region === 'All') {
          next.delete('region')
        } else {
          next.set('region', region)
        }
        setSearchParams(next, { replace: true })
      }
    },
    [searchParams, setSearchParams],
  )

  const handleSelectProvince = useCallback((provinceId: string) => {
    setSelectedProvinceId(provinceId)
    setSelectedCooperativeId('All')
    setCurrentPage(1)
  }, [])

  const handleSelectCooperative = useCallback((cooperativeId: string) => {
    setSelectedCooperativeId(cooperativeId)
    setCurrentPage(1)
  }, [])

  const handleSelectCertification = useCallback((certType: string) => {
    setSelectedCertType(certType)
    setCurrentPage(1)
  }, [])

  const handleSelectPriceRange = useCallback((range: PriceRangeFilter) => {
    setSelectedPriceRange(range)
    setCurrentPage(1)
  }, [])

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }, [])

  const handleResetFilters = useCallback(() => {
    setManualRegion('All')
    setSelectedProvinceId('All')
    setSelectedCooperativeId('All')
    setSelectedCertType('All')
    setSelectedPriceRange('all')
    setSearchQuery('')
    setDebouncedSearch('')
    setCurrentPage(1)
    if (searchParams.has('region')) {
      const next = new URLSearchParams(searchParams)
      next.delete('region')
      setSearchParams(next, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const handleRetry = useCallback(() => {
    setReloadNonce((n) => n + 1)
  }, [])

  const handlePrev = useCallback(() => {
    setCurrentPage((prev) => (prev <= 1 ? totalPages : prev - 1))
  }, [totalPages])

  const handleNext = useCallback(() => {
    setCurrentPage((prev) => (prev >= totalPages ? 1 : prev + 1))
  }, [totalPages])

  return {
    selectedRegion,
    selectedProvince: selectedProvinceId,
    selectedCooperative: selectedCooperativeId,
    selectedCertification: selectedCertType,
    selectedPriceRange,
    searchQuery,
    provinceOptions,
    cooperativeOptions,
    certificationOptions,
    filteredCount: totalCount,
    paginatedProducts: products,
    currentPage,
    totalPages,
    itemsPerPage: ITEMS_PER_PAGE,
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
    handleGoToPage: setCurrentPage,
    handlePrev,
    handleNext,
  }
}
