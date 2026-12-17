import { apiRequest } from './client'

export interface RegionApiDto {
  readonly id: number
  readonly code: string
  readonly name: string
}

export interface ProvinceApiDto {
  readonly id: number
  readonly regionId: number
  readonly code: string
  readonly name: string
}

export interface CertificationApiDto {
  readonly id: number
  readonly type: string
  readonly name: string
  readonly issuingAuthority: string
}

export interface ApprovedCooperativeApiDto {
  readonly id: string
  readonly name: string
  readonly taxCode: string
  readonly address: string
  readonly provinceId: number
  readonly provinceName: string
  readonly regionId: number
}

export interface CatalogProductApiDto {
  readonly productId: string
  readonly name: string
  readonly category: string
  readonly unit: string
  readonly minPrice: number
  readonly totalAvailableQuantity: number
  readonly cooperativeId: string
  readonly cooperativeName: string
  readonly provinceId: number
  readonly provinceName: string
  readonly regionId: number
  readonly regionName: string
  readonly certifications: readonly string[]
  readonly averageRating: number
  readonly reviewCount: number
  readonly primaryImageUrl?: string | null
}

export interface PagedCatalogResponse {
  readonly items: readonly CatalogProductApiDto[]
  readonly page: number
  readonly pageSize: number
  readonly totalCount: number
  readonly totalPages: number
}

export interface SellableBatchApiDto {
  readonly batchId: string
  readonly batchCode: string
  readonly availableQuantity: number
  readonly unitPrice: number
  readonly harvestedAt?: string | null
  readonly expiryDate?: string | null
  readonly qrSignedPayload?: string | null
}

export interface ProductDetailApiDto {
  readonly productId: string
  readonly name: string
  readonly category: string
  readonly description: string
  readonly unit: string
  readonly basePrice: number
  readonly metadataJson?: string | null
  readonly cooperativeId: string
  readonly cooperativeName: string
  readonly provinceName: string
  readonly regionName: string
  readonly certifications: readonly string[]
  readonly availableBatches: readonly SellableBatchApiDto[]
  readonly averageRating: number
  readonly reviewCount: number
}

export interface ProductReviewApiDto {
  readonly id: string
  readonly orderItemId: string
  readonly productId: string
  readonly customerName: string
  readonly rating: number
  readonly comment: string
  readonly createdAt: string
}

export interface CatalogSearchParams {
  readonly regionId?: number
  readonly provinceId?: number
  readonly cooperativeId?: string
  readonly certType?: string
  readonly minPrice?: number
  readonly maxPrice?: number
  readonly search?: string
  readonly page?: number
  readonly pageSize?: number
}

export function getRegionsApi(signal?: AbortSignal): Promise<readonly RegionApiDto[]> {
  return apiRequest<readonly RegionApiDto[]>('/api/regions', { signal })
}

export function getProvincesApi(
  regionId?: number,
  signal?: AbortSignal,
): Promise<readonly ProvinceApiDto[]> {
  const qs = regionId ? `?regionId=${regionId}` : ''
  return apiRequest<readonly ProvinceApiDto[]>(`/api/provinces${qs}`, { signal })
}

export function getCertificationsApi(
  signal?: AbortSignal,
): Promise<readonly CertificationApiDto[]> {
  return apiRequest<readonly CertificationApiDto[]>('/api/certifications', { signal })
}

export function getApprovedCooperativesApi(
  params?: { readonly regionId?: number; readonly provinceId?: number },
  signal?: AbortSignal,
): Promise<readonly ApprovedCooperativeApiDto[]> {
  const searchParams = new URLSearchParams()
  if (params?.regionId) searchParams.set('regionId', String(params.regionId))
  if (params?.provinceId) searchParams.set('provinceId', String(params.provinceId))
  const qs = searchParams.toString()
  return apiRequest<readonly ApprovedCooperativeApiDto[]>(
    `/api/cooperatives${qs ? `?${qs}` : ''}`,
    { signal },
  )
}

export function searchCatalogProductsApi(
  params: CatalogSearchParams,
  signal?: AbortSignal,
): Promise<PagedCatalogResponse> {
  const searchParams = new URLSearchParams()
  if (params.regionId) searchParams.set('regionId', String(params.regionId))
  if (params.provinceId) searchParams.set('provinceId', String(params.provinceId))
  if (params.cooperativeId) searchParams.set('cooperativeId', params.cooperativeId)
  if (params.certType) searchParams.set('certType', params.certType)
  if (params.minPrice !== undefined) searchParams.set('minPrice', String(params.minPrice))
  if (params.maxPrice !== undefined) searchParams.set('maxPrice', String(params.maxPrice))
  if (params.search?.trim()) searchParams.set('search', params.search.trim())
  if (params.page) searchParams.set('page', String(params.page))
  if (params.pageSize) searchParams.set('pageSize', String(params.pageSize))

  const qs = searchParams.toString()
  return apiRequest<PagedCatalogResponse>(`/api/catalog/products${qs ? `?${qs}` : ''}`, { signal })
}

export function getProductDetailApi(
  productId: string,
  signal?: AbortSignal,
): Promise<ProductDetailApiDto> {
  return apiRequest<ProductDetailApiDto>(`/api/catalog/products/${encodeURIComponent(productId)}`, {
    signal,
  })
}

export function getProductReviewsApi(
  productId: string,
  signal?: AbortSignal,
): Promise<readonly ProductReviewApiDto[]> {
  return apiRequest<readonly ProductReviewApiDto[]>(
    `/api/products/${encodeURIComponent(productId)}/reviews`,
    { signal },
  )
}
