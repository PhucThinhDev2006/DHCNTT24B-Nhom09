import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { AlertCircle, ArrowLeft, Check, RefreshCw, ShoppingCart, Store } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import {
  getProductDetailApi,
  getProductReviewsApi,
  type ProductDetailApiDto,
  type ProductReviewApiDto,
} from '../api/catalogApi'
import { ApiError } from '../api/client'
import { tracePublicApi, type PublicFarmingLogApiDto } from '../api/traceApi'
import { EditorialFooter } from '../components/layout/EditorialFooter'
import { TopNavBar } from '../components/layout/TopNavBar'
import {
  AddToCartFeedbackLayer,
  type CartFlightItem,
} from '../components/product-detail/AddToCartFeedbackLayer'
import { ProductGallery } from '../components/product-detail/ProductGallery'
import { ProductInfoPanel } from '../components/product-detail/ProductInfoPanel'
import { ProductNutritionSection } from '../components/product-detail/ProductNutritionSection'
import { RelatedProductsSection } from '../components/product-detail/RelatedProductsSection'
import { TraceSummaryCard } from '../components/product-detail/TraceSummaryCard'
import { VerifiedReviewsSection } from '../components/product-detail/VerifiedReviewsSection'
import { formatVnd } from '../data/checkoutData'
import { useProductDetail } from '../hooks/useProductDetail'
import { dispatchCartImpactEvent, resolveVisibleCartTargetRect } from '../lib/cartFlyEvent'
import type {
  ProductDetailItem,
  ProductHarvestBatch,
  ProductNutritionMetric,
  ProductTraceLogPreview,
} from '../types/productDetail'
import {
  formatApiDate,
  formatUnitMetricDisplay,
  normalizeCertificationLabel,
  resolveProductGallerySlots,
} from '../utils/productImageMapper'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const METADATA_LABEL_MAP: Record<string, string> = {
  origin: 'Xuất xứ',
  standard: 'Tiêu chuẩn chất lượng',
  brix: 'Độ ngọt (Brix)',
  calories: 'Năng lượng (100g)',
  storage: 'Bảo quản khuyến nghị',
  baoquan: 'Bảo quản khuyến nghị',
  packaging: 'Quy cách đóng gói',
  quy_cach: 'Quy cách đóng gói',
  weight: 'Khối lượng tịnh',
  shelf_life: 'Hạn sử dụng khuyến nghị',
  harvest_season: 'Mùa vụ thu hoạch',
}

const ACTIVITY_LABELS: Record<string, string> = {
  Seeding: 'Xuống giống & Khởi tạo lô',
  Fertilizing: 'Bón phân hữu cơ / vi sinh',
  PesticideApplication: 'Phun chế phẩm bảo vệ thực vật',
  Irrigation: 'Tưới tiêu & Chăm sóc',
  Inspection: 'Kiểm định mẫu & Xác nhận PHI',
  HarvestPrep: 'Thu hoạch & Đóng gói',
}

function parseMetadataJson(
  rawJson: string | null | undefined,
  dto: ProductDetailApiDto,
): readonly ProductNutritionMetric[] {
  const entries: ProductNutritionMetric[] = []
  const seenLabels = new Set<string>()

  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as Record<string, unknown>
      for (const [key, value] of Object.entries(parsed)) {
        if (value === null || value === undefined || String(value).trim() === '') {
          continue
        }
        const normalizedKey = key.toLowerCase()
        const label = METADATA_LABEL_MAP[normalizedKey]
        if (!label || seenLabels.has(label.toLowerCase())) {
          continue
        }
        const normalizedValue =
          String(value) === 'Vietnam'
            ? `${dto.provinceName}, Việt Nam`
            : String(value) === 'Certified'
              ? 'Đạt chuẩn kiểm định 3 miền'
              : normalizeCertificationLabel(String(value))
        entries.push({ label, value: normalizedValue })
        seenLabels.add(label.toLowerCase())
      }
    } catch {
      // Ignore malformed JSON and rely on fallback metrics
    }
  }

  // Only fill non-duplicative structured farm specs so the spec table stays concise and informative
  const defaults: readonly ProductNutritionMetric[] = [
    { label: 'Danh mục nông sản', value: dto.category },
    { label: 'Vùng trồng nguyên liệu', value: `${dto.provinceName} (${dto.regionName})` },
    { label: 'Quy cách đơn vị', value: formatUnitMetricDisplay(dto.unit) },
    {
      label: 'Chứng nhận áp dụng',
      value:
        dto.certifications.length > 0
          ? dto.certifications.map(normalizeCertificationLabel).join(' · ')
          : 'Đạt chuẩn AgriTrace OCOP',
    },
  ]

  for (const item of defaults) {
    if (!seenLabels.has(item.label.toLowerCase())) {
      entries.push(item)
      seenLabels.add(item.label.toLowerCase())
    }
  }

  return entries
}

function mapFarmingLogPreview(log: PublicFarmingLogApiDto): ProductTraceLogPreview {
  const title = ACTIVITY_LABELS[log.activityType] ?? log.description
  const occurredAtText = formatApiDate(log.occurredAt)
  const parts = [occurredAtText]
  if (log.materialName) parts.push(log.materialName)
  if (log.quarantineDays > 0) parts.push(`Cách ly PHI ${log.quarantineDays} ngày`)
  if (log.description && log.description !== title) parts.push(log.description)

  return {
    sequenceNumber: `#${String(log.sequenceNo).padStart(2, '0')}`,
    title,
    metaText: parts.join(' · '),
    occurredAtText,
  }
}

interface BatchTraceState {
  readonly logs: readonly ProductTraceLogPreview[]
  readonly error: string | null
}

function mapApiToProductDetail(
  dto: ProductDetailApiDto,
  reviews: readonly ProductReviewApiDto[],
  traceByBatch: Record<string, BatchTraceState>,
): ProductDetailItem {
  const normalizedCerts = dto.certifications.map(normalizeCertificationLabel)
  const primaryCertBadge = (normalizedCerts[0] ?? 'Đạt chuẩn').split(' (')[0]
  const cleanName = normalizeCertificationLabel(dto.name)

  const batches: ProductHarvestBatch[] =
    dto.availableBatches.length > 0
      ? dto.availableBatches.map((batch) => {
          const qty = Number(batch.availableQuantity)
          const isSellable = Boolean(batch.batchId && qty > 0)
          const traceState = traceByBatch[batch.batchCode]
          return {
            batchId: batch.batchId,
            batchCode: batch.batchCode,
            qrSignedPayload: batch.qrSignedPayload,
            harvestDate: formatApiDate(batch.harvestedAt),
            expiryDate: formatApiDate(batch.expiryDate),
            availableQuantity: qty,
            unitLabel: dto.unit,
            unitPrice: Number(batch.unitPrice),
            priceText: formatVnd(Number(batch.unitPrice)),
            phiStatusLabel: isSellable ? 'PHI' : '',
            phiDetailLabel: isSellable ? 'Đạt chuẩn cách ly an toàn PHI' : '',
            isSellable,
            traceLogs: traceState?.logs ?? [],
            traceLogError: traceState?.error ?? null,
          }
        })
      : [
          {
            batchCode: 'TẠM HẾT HÀNG',
            harvestDate: 'Đang thu hoạch vụ mới',
            expiryDate: 'Đang cập nhật',
            availableQuantity: 0,
            unitLabel: dto.unit,
            unitPrice: Number(dto.basePrice),
            priceText: formatVnd(Number(dto.basePrice)),
            phiStatusLabel: '',
            phiDetailLabel: '',
            isSellable: false,
            traceLogs: [],
            traceLogError: null,
          },
        ]

  const hasReviews = dto.reviewCount > 0
  const averageRating = hasReviews ? Number(dto.averageRating) : 0
  const ratingScore = hasReviews ? averageRating.toFixed(1) : null

  return {
    id: dto.productId,
    titleLine1: cleanName,
    titleLine2: primaryCertBadge,
    fullName: cleanName,
    description: dto.description,
    breadcrumbRegion: `${dto.regionName} – ${dto.provinceName}`,
    averageRating,
    ratingScore,
    reviewCount: dto.reviewCount,
    certificationSummary: `${normalizedCerts.length > 0 ? normalizedCerts.join(' · ') : 'Đạt chuẩn kiểm định'} · ${dto.provinceName} (${dto.regionName})`,
    cooperativeName: dto.cooperativeName,
    cooperativeStatus: 'HTX đã kiểm duyệt',
    categories: [dto.category, `Đặc sản ${dto.provinceName}`, dto.regionName, primaryCertBadge],
    nutritionMetadata: parseMetadataJson(dto.metadataJson, dto),
    gallerySlots: resolveProductGallerySlots(dto.name, dto.productId, dto.metadataJson),
    batches,
    reviews: reviews.map((rev) => ({
      id: rev.id,
      authorName: rev.customerName,
      createdAtText: formatApiDate(rev.createdAt),
      rating: rev.rating,
      comment: rev.comment,
    })),
  }
}

interface ProductDetailContentProps {
  readonly product: ProductDetailItem
  readonly reviewsError: string | null
  readonly isRetryingReviews: boolean
  readonly onRetryReviews: () => void
  readonly onRetryBatchTrace: (batchCode: string, lookupToken: string) => Promise<void>
}

function ProductDetailContent({
  product,
  reviewsError,
  isRetryingReviews,
  onRetryReviews,
  onRetryBatchTrace,
}: ProductDetailContentProps) {
  const {
    activeImageIndex,
    activeSlot,
    isZoomOpen,
    setIsZoomOpen,
    selectedBatch,
    quantity,
    cartCount,
    canPurchase,
    purchaseDisabledReason,
    cartFeedback,
    dismissCartFeedback,
    shareFeedback,
    handleSelectImage,
    handlePrevImage,
    handleNextImage,
    handleSelectBatch,
    handleDecreaseQuantity,
    handleIncreaseQuantity,
    handleAddToCart,
    handleShare,
  } = useProductDetail(product)

  const coopTooltipId = useId()
  const [isRetryingTrace, setIsRetryingTrace] = useState(false)
  const [isTraceOpen, setIsTraceOpen] = useState(false)
  const [toastVisible, setToastVisible] = useState(false)
  const [toastKey, setToastKey] = useState(0)
  const [flights, setFlights] = useState<readonly CartFlightItem[]>([])
  const toastTimerRef = useRef<number | null>(null)
  const flightIdRef = useRef(0)

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  const handleFlightComplete = useCallback((flightId: number) => {
    setFlights((prev) => prev.filter((item) => item.id !== flightId))
  }, [])

  const handleAddToCartWithMotion = useCallback(
    (triggerElement: HTMLElement | null) => {
      const added = handleAddToCart()
      if (!added) return

      // 1. Show top-center pill toast simultaneously
      setToastKey((prev) => prev + 1)
      setToastVisible(true)
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
      toastTimerRef.current = window.setTimeout(() => {
        setToastVisible(false)
      }, 2300)

      // 2. Launch Shopee-style flying thumbnail from the clicked button to TopNavBar cart button
      const targetRect = resolveVisibleCartTargetRect()
      if (triggerElement && targetRect) {
        const startRect = triggerElement.getBoundingClientRect()
        const nextId = ++flightIdRef.current
        const flightImage = activeSlot?.src ?? product.gallerySlots[0]?.src
        setFlights((prev) => [
          ...prev,
          {
            id: nextId,
            imageSrc: flightImage,
            imageAlt: product.fullName,
            startX: startRect.left + startRect.width / 2,
            startY: startRect.top + startRect.height / 2,
            endX: targetRect.left + targetRect.width / 2,
            endY: targetRect.top + targetRect.height / 2,
          },
        ])
      } else {
        dispatchCartImpactEvent()
      }
    },
    [activeSlot?.src, handleAddToCart, product.fullName, product.gallerySlots],
  )

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [product.id])

  useEffect(() => {
    const prevTitle = document.title
    document.title = `${product.fullName} — AgriTrace OCOP`
    return () => {
      document.title = prevTitle
    }
  }, [product.fullName])

  const handleRetryCurrentTrace = async () => {
    if (!selectedBatch.isSellable || isRetryingTrace) return
    setIsRetryingTrace(true)
    try {
      await onRetryBatchTrace(
        selectedBatch.batchCode,
        selectedBatch.qrSignedPayload || selectedBatch.batchCode,
      )
    } finally {
      setIsRetryingTrace(false)
    }
  }

  const isPurchaseDisabled = !canPurchase || !selectedBatch.isSellable

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7F2] pb-20 lg:pb-0">
      <TopNavBar cartCount={cartCount} />

      <main className="mx-auto w-full max-w-[1160px] flex-1 space-y-9 px-4 pb-14 pt-8 sm:px-6 lg:space-y-10 lg:px-8 lg:pt-10">
        {/* Clean SPA Breadcrumb Above Product Showcase */}
        <div className="space-y-6 sm:space-y-7">
          <nav
            aria-label="Đường dẫn điều hướng"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#4E5A4C]"
          >
            <Link
              to="/"
              className="transition-colors hover:text-[#111C13] focus:outline-none focus-visible:underline"
            >
              Trang chủ
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              to="/products"
              className="transition-colors hover:text-[#111C13] focus:outline-none focus-visible:underline"
            >
              Sản phẩm
            </Link>
            <span aria-hidden="true">/</span>
            <span className="min-w-0 break-words font-semibold text-[#111C13]">
              {product.fullName}
            </span>
          </nav>

          {/* Top Balanced Editorial Gallery + Inline Buy-Box Split */}
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-10">
            <ProductGallery
              slots={product.gallerySlots}
              activeIndex={activeImageIndex}
              activeSlot={activeSlot}
              phiBadgeLabel={selectedBatch.isSellable ? selectedBatch.phiStatusLabel : ''}
              phiDetailLabel={selectedBatch.phiDetailLabel}
              isZoomOpen={isZoomOpen}
              shareFeedback={shareFeedback}
              onSelectIndex={handleSelectImage}
              onPrev={handlePrevImage}
              onNext={handleNextImage}
              onOpenZoom={() => setIsZoomOpen(true)}
              onCloseZoom={() => setIsZoomOpen(false)}
              onShare={handleShare}
            />

            <ProductInfoPanel
              product={product}
              selectedBatch={selectedBatch}
              quantity={quantity}
              canPurchase={canPurchase}
              purchaseDisabledReason={purchaseDisabledReason}
              cartFeedback={cartFeedback}
              onSelectBatch={handleSelectBatch}
              onDecreaseQuantity={handleDecreaseQuantity}
              onIncreaseQuantity={handleIncreaseQuantity}
              onAddToCart={handleAddToCartWithMotion}
              onDismissCartFeedback={dismissCartFeedback}
              onOpenTracePanel={() => setIsTraceOpen(true)}
            />
          </div>
        </div>

        {/* Cooperative Identity Strip Below Product Frame (Circle Emblem + 2-Line Info) */}
        <section
          aria-label="Thông tin hợp tác xã"
          className="flex items-center gap-4 rounded-[20px] bg-white px-5 py-4 sm:px-6 sm:py-5"
        >
          <span
            aria-hidden="true"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#ECEFE6] text-[#1E2D1E]"
          >
            <Store className="h-6 w-6" />
          </span>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="break-words text-base font-bold text-[#111C13] sm:text-lg">
                {product.cooperativeName}
              </h2>
              <span className="group relative inline-flex items-center">
                <button
                  type="button"
                  aria-label="Đã kiểm duyệt"
                  aria-describedby={coopTooltipId}
                  className="inline-flex h-5 w-5 cursor-default items-center justify-center rounded-full bg-[#15803D] text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2"
                >
                  <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                </button>
                <span
                  id={coopTooltipId}
                  role="tooltip"
                  className="pointer-events-none invisible absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#1E2D1E] px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
                >
                  Đã kiểm duyệt
                </span>
              </span>
            </div>

            <p className="text-xs font-medium text-[#4E5A4C] sm:text-sm">
              {product.breadcrumbRegion}
            </p>
          </div>
        </section>

        {/* Frameless Collapsible Info Rows (Farming Log & Product Specifications) */}
        <section aria-labelledby="product-info-more-heading" className="space-y-3 pt-2">
          <h2
            id="product-info-more-heading"
            className="text-balance text-[clamp(1.35rem,2.1vw,1.8rem)] font-semibold leading-[1.18] tracking-[-0.02em] text-[#111C13]"
          >
            Thông tin sản phẩm
          </h2>

          <div className="divide-y divide-[#1E2D1E]/14 border-b border-[#1E2D1E]/14">
            {selectedBatch.isSellable && (
              <TraceSummaryCard
                batch={selectedBatch}
                isOpen={isTraceOpen}
                onToggle={() => setIsTraceOpen((prev) => !prev)}
                isRetrying={isRetryingTrace}
                onRetry={handleRetryCurrentTrace}
              />
            )}

            <ProductNutritionSection metrics={product.nutritionMetadata} />
          </div>
        </section>

        {/* Verified Buyer Reviews */}
        <VerifiedReviewsSection
          averageRating={product.averageRating}
          ratingScore={product.ratingScore}
          reviewCount={product.reviewCount}
          reviews={product.reviews}
          reviewsError={reviewsError}
          isRetrying={isRetryingReviews}
          onRetry={onRetryReviews}
        />

        {/* Single-Row Related Products Recommendations */}
        <RelatedProductsSection currentProductId={product.id} />
      </main>

      <EditorialFooter activeQuickLink="Sản phẩm" />

      <AddToCartFeedbackLayer
        toastVisible={toastVisible}
        toastKey={toastKey}
        flights={flights}
        onFlightComplete={handleFlightComplete}
        onToastClick={() => setToastVisible(false)}
      />

      {/* Mobile Sticky Bottom Buy-Bar (Thumb-Zone Access on < lg) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#1E2D1E]/12 bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium text-[#4E5A4C]">
              {selectedBatch.isSellable
                ? `Lô ${selectedBatch.batchCode} · x${quantity}`
                : 'Tạm hết hàng'}
            </p>
            <p className="text-base font-bold tabular-nums text-[#111C13]">
              {formatVnd(selectedBatch.unitPrice * quantity)}
            </p>
          </div>

          <button
            type="button"
            onClick={(event) => handleAddToCartWithMotion(event.currentTarget)}
            disabled={isPurchaseDisabled}
            className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1E2D1E] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2C422B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#1E2D1E]/25 disabled:text-[#111C13]/60"
          >
            <ShoppingCart className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {!selectedBatch.isSellable
                ? 'Hết hàng'
                : !canPurchase
                  ? 'Chỉ Khách hàng'
                  : 'Thêm vào giỏ'}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [reloadNonce, setReloadNonce] = useState(0)
  const [isRetryingReviews, setIsRetryingReviews] = useState(false)
  const isValidUuid = Boolean(id && UUID_REGEX.test(id))
  const activeKey = `${id ?? ''}:${reloadNonce}`

  const [fetchState, setFetchState] = useState<{
    readonly key: string
    readonly product: ProductDetailItem | null
    readonly reviewsError: string | null
    readonly notFound: boolean
    readonly errorMessage: string | null
  }>({
    key: '',
    product: null,
    reviewsError: null,
    notFound: false,
    errorMessage: null,
  })

  useEffect(() => {
    if (!id || !isValidUuid) return

    const controller = new AbortController()

    Promise.all([
      getProductDetailApi(id, controller.signal),
      getProductReviewsApi(id, controller.signal)
        .then((items) => ({ items, error: null as string | null }))
        .catch((err) => {
          if (err instanceof DOMException && err.name === 'AbortError') throw err
          return {
            items: [] as readonly ProductReviewApiDto[],
            error:
              err instanceof ApiError
                ? err.message
                : 'Không thể tải danh sách đánh giá khách hàng.',
          }
        }),
    ])
      .then(async ([detailDto, reviewsResult]) => {
        const traceByBatch: Record<string, BatchTraceState> = {}
        if (detailDto.availableBatches.length > 0) {
          const settled = await Promise.allSettled(
            detailDto.availableBatches.map(async (batch) => {
              const lookupToken = batch.qrSignedPayload || batch.batchCode
              const traceDto = await tracePublicApi(lookupToken, controller.signal)
              return {
                batchCode: batch.batchCode,
                logs: traceDto.logs.map(mapFarmingLogPreview),
              }
            }),
          )

          settled.forEach((entry, index) => {
            const batchCode = detailDto.availableBatches[index].batchCode
            if (entry.status === 'fulfilled') {
              traceByBatch[batchCode] = { logs: entry.value.logs, error: null }
            } else {
              traceByBatch[batchCode] = {
                logs: [],
                error: 'Không thể tải nhật ký canh tác cho lô hàng này.',
              }
            }
          })
        }

        if (!controller.signal.aborted) {
          setFetchState({
            key: activeKey,
            product: mapApiToProductDetail(detailDto, reviewsResult.items, traceByBatch),
            reviewsError: reviewsResult.error,
            notFound: false,
            errorMessage: null,
          })
        }
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        if (err instanceof ApiError && err.status === 404) {
          setFetchState({
            key: activeKey,
            product: null,
            reviewsError: null,
            notFound: true,
            errorMessage: null,
          })
          return
        }
        setFetchState({
          key: activeKey,
          product: null,
          reviewsError: null,
          notFound: false,
          errorMessage:
            err instanceof ApiError
              ? err.message
              : 'Không thể tải thông tin sản phẩm từ máy chủ.',
        })
      })

    return () => controller.abort()
  }, [activeKey, id, isValidUuid])

  const handleRetryReviews = async () => {
    if (!id || !isValidUuid || isRetryingReviews) return
    setIsRetryingReviews(true)
    try {
      const nextReviews = await getProductReviewsApi(id)
      setFetchState((prev) => {
        if (!prev.product) return prev
        return {
          ...prev,
          reviewsError: null,
          product: {
            ...prev.product,
            reviews: nextReviews.map((rev) => ({
              id: rev.id,
              authorName: rev.customerName,
              createdAtText: formatApiDate(rev.createdAt),
              rating: rev.rating,
              comment: rev.comment,
            })),
          },
        }
      })
    } catch (err) {
      setFetchState((prev) => ({
        ...prev,
        reviewsError:
          err instanceof ApiError ? err.message : 'Không thể tải danh sách đánh giá khách hàng.',
      }))
    } finally {
      setIsRetryingReviews(false)
    }
  }

  const handleRetryBatchTrace = async (batchCode: string, lookupToken: string) => {
    try {
      const traceDto = await tracePublicApi(lookupToken)
      const mappedLogs = traceDto.logs.map(mapFarmingLogPreview)
      setFetchState((prev) => {
        if (!prev.product) return prev
        return {
          ...prev,
          product: {
            ...prev.product,
            batches: prev.product.batches.map((b) =>
              b.batchCode === batchCode
                ? { ...b, traceLogs: mappedLogs, traceLogError: null }
                : b,
            ),
          },
        }
      })
    } catch {
      setFetchState((prev) => {
        if (!prev.product) return prev
        return {
          ...prev,
          product: {
            ...prev.product,
            batches: prev.product.batches.map((b) =>
              b.batchCode === batchCode
                ? { ...b, traceLogError: 'Không thể tải nhật ký canh tác cho lô hàng này.' }
                : b,
            ),
          },
        }
      })
    }
  }

  const isLoading = isValidUuid && fetchState.key !== activeKey
  const product = isValidUuid ? fetchState.product : null
  const reviewsError = isValidUuid ? fetchState.reviewsError : null
  const notFound = !isValidUuid || fetchState.notFound
  const errorMessage = isValidUuid ? fetchState.errorMessage : null

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F6F7F2]">
        <TopNavBar />
        <main
          aria-busy="true"
          className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          <span className="sr-only">Đang tải thông tin sản phẩm...</span>
          <div className="grid animate-pulse grid-cols-1 gap-7 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-3 lg:col-span-6">
              <div className="aspect-square max-h-[490px] w-full rounded-[20px] bg-[#E8ECE2]" />
              <div className="flex gap-2">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="h-[60px] w-[60px] rounded-[12px] bg-[#E8ECE2]" />
                ))}
              </div>
            </div>
            <div className="space-y-4 lg:col-span-6">
              <div className="h-3.5 w-44 rounded bg-[#E8ECE2]" />
              <div className="h-9 w-4/5 rounded-xl bg-[#E8ECE2]" />
              <div className="h-7 w-36 rounded-lg bg-[#E8ECE2]" />
              <div className="h-24 w-full rounded-[14px] bg-[#E8ECE2]" />
              <div className="h-12 w-full rounded-full bg-[#E8ECE2]" />
            </div>
          </div>
        </main>
        <EditorialFooter activeQuickLink="Sản phẩm" />
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F6F7F2]">
        <TopNavBar />
        <main className="mx-auto flex w-full max-w-[1160px] flex-1 items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-lg space-y-4 rounded-[24px] bg-white p-8 text-center sm:p-10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-[#B42318]">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold text-[#111C13]">
              Không thể tải thông tin sản phẩm
            </h1>
            <p className="text-sm leading-relaxed text-[#4E5A4C]">{errorMessage}</p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#1E2D1E] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2C422B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2 sm:text-sm"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Thử lại</span>
              </button>
              <Link
                to="/products"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#1E2D1E]/25 bg-white px-6 py-2.5 text-xs font-semibold text-[#1E2D1E] transition-colors hover:border-[#1E2D1E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Xem tất cả sản phẩm</span>
              </Link>
            </div>
          </div>
        </main>
        <EditorialFooter activeQuickLink="Sản phẩm" />
      </div>
    )
  }

  if (notFound || !product) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F6F7F2]">
        <TopNavBar />
        <main className="mx-auto flex w-full max-w-[1160px] flex-1 items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-lg space-y-4 rounded-[24px] bg-white p-8 text-center sm:p-10">
            <h1 className="text-2xl font-bold text-[#111C13]">
              Không tìm thấy sản phẩm
            </h1>
            <p className="text-sm leading-relaxed text-[#4E5A4C]">
              Đường dẫn sản phẩm không tồn tại hoặc lô hàng đã ngừng mở bán trên AgriTrace OCOP.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/products"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1E2D1E] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2C422B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2 sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Xem danh mục sản phẩm</span>
              </Link>
              <Link
                to="/"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#1E2D1E]/25 bg-white px-6 py-2.5 text-xs font-semibold text-[#1E2D1E] transition-colors hover:border-[#1E2D1E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] sm:text-sm"
              >
                <span>Về Trang chủ</span>
              </Link>
            </div>
          </div>
        </main>
        <EditorialFooter activeQuickLink="Sản phẩm" />
      </div>
    )
  }

  return (
    <ProductDetailContent
      key={product.id}
      product={product}
      reviewsError={reviewsError}
      isRetryingReviews={isRetryingReviews}
      onRetryReviews={handleRetryReviews}
      onRetryBatchTrace={handleRetryBatchTrace}
    />
  )
}
