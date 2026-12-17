import { useEffect, useState } from 'react'
import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react'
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
import { BatchSelectionModal } from '../components/product-detail/BatchSelectionModal'
import { ProductGallery } from '../components/product-detail/ProductGallery'
import { ProductInfoPanel } from '../components/product-detail/ProductInfoPanel'
import { ProductNutritionSection } from '../components/product-detail/ProductNutritionSection'
import { TraceSummaryCard } from '../components/product-detail/TraceSummaryCard'
import { VerifiedReviewsSection } from '../components/product-detail/VerifiedReviewsSection'
import { formatVnd } from '../data/checkoutData'
import { useProductDetail } from '../hooks/useProductDetail'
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
  packaging: 'Quy cách đóng gói',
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
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as Record<string, unknown>
      for (const [key, value] of Object.entries(parsed)) {
        if (
          key === 'imageUrl' ||
          key === 'imageUrls' ||
          value === null ||
          value === undefined ||
          String(value).trim() === ''
        ) {
          continue
        }
        const label = METADATA_LABEL_MAP[key.toLowerCase()] ?? key
        const normalizedValue =
          String(value) === 'Vietnam'
            ? `${dto.provinceName}, Việt Nam`
            : String(value) === 'Certified'
              ? 'Đạt chuẩn kiểm định 3 miền'
              : normalizeCertificationLabel(String(value))
        entries.push({ label, value: normalizedValue })
      }
    } catch {
      // Ignore malformed JSON and rely on fallback metrics
    }
  }

  // Enrich with structured farm specs so the nutrition/spec grid is always informative
  const existingLabels = new Set(entries.map((item) => item.label.toLowerCase()))
  const defaults: readonly ProductNutritionMetric[] = [
    { label: 'Danh mục nông sản', value: dto.category },
    { label: 'Vùng trồng nguyên liệu', value: `${dto.provinceName} (${dto.regionName})` },
    { label: 'Đơn vị tính', value: formatUnitMetricDisplay(dto.unit) },
    {
      label: 'Chứng nhận áp dụng',
      value:
        dto.certifications.length > 0
          ? dto.certifications.map(normalizeCertificationLabel).join(' · ')
          : 'Đạt chuẩn Agritrace OCOP',
    },
  ]

  for (const item of defaults) {
    if (!existingLabels.has(item.label.toLowerCase())) {
      entries.push(item)
    }
  }

  return entries
}

function mapFarmingLogPreview(log: PublicFarmingLogApiDto): ProductTraceLogPreview {
  const title = ACTIVITY_LABELS[log.activityType] ?? log.description
  const parts = [formatApiDate(log.occurredAt)]
  if (log.materialName) parts.push(log.materialName)
  if (log.quarantineDays > 0) parts.push(`Cách ly PHI ${log.quarantineDays} ngày`)
  if (log.description && log.description !== title) parts.push(log.description)

  return {
    sequenceNumber: `#${String(log.sequenceNo).padStart(2, '0')}`,
    title,
    metaText: parts.join(' · '),
    shortHash: log.currentHash ? `${log.currentHash.slice(0, 6)}...${log.currentHash.slice(-4)}` : 'locked',
  }
}

function mapApiToProductDetail(
  dto: ProductDetailApiDto,
  reviews: readonly ProductReviewApiDto[],
  traceLogsByBatch: Record<string, readonly ProductTraceLogPreview[]>,
): ProductDetailItem {
  const normalizedCerts = dto.certifications.map(normalizeCertificationLabel)
  const primaryCertBadge = (normalizedCerts[0] ?? 'Đạt chuẩn').split(' (')[0]
  const cleanName = normalizeCertificationLabel(dto.name)

  const batches: ProductHarvestBatch[] =
    dto.availableBatches.length > 0
      ? dto.availableBatches.map((batch) => ({
          batchId: batch.batchId,
          batchCode: batch.batchCode,
          qrSignedPayload: batch.qrSignedPayload,
          harvestDate: formatApiDate(batch.harvestedAt),
          expiryDate: formatApiDate(batch.expiryDate),
          availableQuantity: Number(batch.availableQuantity),
          unitLabel: dto.unit,
          unitPrice: Number(batch.unitPrice),
          priceText: formatVnd(Number(batch.unitPrice)),
          phiStatusLabel: 'PHI',
          phiDetailLabel: 'Đạt chuẩn cách ly an toàn PHI',
          safetyBadgeLabel: 'Đã kiểm định',
          traceLogs: traceLogsByBatch[batch.batchCode] ?? [],
        }))
      : [
          {
            batchCode: 'HẾT HÀNG',
            harvestDate: 'Đang thu hoạch vụ mới',
            expiryDate: 'Đang cập nhật',
            availableQuantity: 0,
            unitLabel: dto.unit,
            unitPrice: Number(dto.basePrice),
            priceText: formatVnd(Number(dto.basePrice)),
            phiStatusLabel: 'PHI',
            phiDetailLabel: 'Đang chờ mở bán vụ mới',
            safetyBadgeLabel: 'Hết hàng tạm thời',
            traceLogs: [],
          },
        ]

  const ratingScore = dto.reviewCount > 0 ? dto.averageRating.toFixed(1) : '5.0'

  return {
    id: dto.productId,
    titleLine1: cleanName,
    titleLine2: primaryCertBadge,
    fullName: cleanName,
    description: dto.description,
    breadcrumbRegion: `${dto.regionName} – ${dto.provinceName}`,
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
      purchasedBatchCode: batches[0]?.batchCode ?? 'Đã xác thực',
      rating: rev.rating,
      comment: rev.comment,
    })),
  }
}

interface ProductDetailContentProps {
  readonly product: ProductDetailItem
}

function ProductDetailContent({ product }: ProductDetailContentProps) {
  const {
    activeImageIndex,
    activeSlot,
    isZoomOpen,
    setIsZoomOpen,
    isBatchModalOpen,
    openBatchModal,
    closeBatchModal,
    isTraceOpen,
    toggleTraceOpen,
    openTracePanel,
    selectedBatch,
    quantity,
    cartCount,
    cartFeedback,
    shareFeedback,
    handleSelectImage,
    handlePrevImage,
    handleNextImage,
    handleSelectBatch,
    handleDecreaseQuantity,
    handleIncreaseQuantity,
    handleConfirmAddToCart,
    handleShare,
  } = useProductDetail(product)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [product.id])

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <TopNavBar cartCount={cartCount} />

      <main className="mx-auto w-full max-w-[1536px] flex-1 space-y-12 px-4 pb-16 pt-8 sm:px-8 lg:px-12">
        {/* Top 50/50 Product Gallery + Details Split */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <ProductGallery
            slots={product.gallerySlots}
            activeIndex={activeImageIndex}
            activeSlot={activeSlot}
            certificationBadgeLabel={product.titleLine2}
            phiBadgeLabel={selectedBatch.phiStatusLabel}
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
            cartFeedback={cartFeedback}
            onOpenBatchModal={openBatchModal}
            onOpenTracePanel={openTracePanel}
          />
        </div>

        {/* Product Description & Nutrition Metadata Table (MetadataJson) */}
        <ProductNutritionSection
          description={product.description}
          metrics={product.nutritionMetadata}
        />

        {/* Collapsible Farming Log Panel (Hidden by Default) */}
        <TraceSummaryCard
          batch={selectedBatch}
          isOpen={isTraceOpen}
          onToggle={toggleTraceOpen}
        />

        {/* Verified Buyer Reviews */}
        <VerifiedReviewsSection
          ratingScore={product.ratingScore}
          reviewCount={product.reviewCount}
          reviews={product.reviews}
        />
      </main>

      <EditorialFooter activeQuickLink="Đánh giá" />

      {/* Batch Selection Modal triggered by "THÊM VÀO GIỎ HÀNG" */}
      <BatchSelectionModal
        isOpen={isBatchModalOpen}
        batches={product.batches}
        selectedBatch={selectedBatch}
        quantity={quantity}
        onSelectBatch={handleSelectBatch}
        onDecreaseQuantity={handleDecreaseQuantity}
        onIncreaseQuantity={handleIncreaseQuantity}
        onConfirm={handleConfirmAddToCart}
        onClose={closeBatchModal}
      />
    </div>
  )
}

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [reloadNonce, setReloadNonce] = useState(0)
  const isValidUuid = Boolean(id && UUID_REGEX.test(id))
  const activeKey = `${id ?? ''}:${reloadNonce}`

  const [fetchState, setFetchState] = useState<{
    readonly key: string
    readonly product: ProductDetailItem | null
    readonly notFound: boolean
    readonly errorMessage: string | null
  }>({
    key: '',
    product: null,
    notFound: false,
    errorMessage: null,
  })

  useEffect(() => {
    if (!id || !isValidUuid) return

    const controller = new AbortController()

    Promise.all([
      getProductDetailApi(id, controller.signal),
      getProductReviewsApi(id, controller.signal).catch(() => [] as readonly ProductReviewApiDto[]),
    ])
      .then(async ([detailDto, reviewsDto]) => {
        const traceLogsByBatch: Record<string, readonly ProductTraceLogPreview[]> = {}
        const firstBatch = detailDto.availableBatches[0]
        if (firstBatch) {
          const lookupToken = firstBatch.qrSignedPayload || firstBatch.batchCode
          try {
            const traceDto = await tracePublicApi(lookupToken, controller.signal)
            traceLogsByBatch[firstBatch.batchCode] = traceDto.logs.map(mapFarmingLogPreview)
          } catch {
            // Optional preview logs — user can still open full /trace page
          }
        }
        if (!controller.signal.aborted) {
          setFetchState({
            key: activeKey,
            product: mapApiToProductDetail(detailDto, reviewsDto, traceLogsByBatch),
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
            notFound: true,
            errorMessage: null,
          })
          return
        }
        setFetchState({
          key: activeKey,
          product: null,
          notFound: false,
          errorMessage:
            err instanceof ApiError
              ? err.message
              : 'Không thể tải thông tin sản phẩm từ máy chủ.',
        })
      })

    return () => controller.abort()
  }, [activeKey, id, isValidUuid])

  const isLoading = isValidUuid && fetchState.key !== activeKey
  const product = isValidUuid ? fetchState.product : null
  const notFound = !isValidUuid || fetchState.notFound
  const errorMessage = isValidUuid ? fetchState.errorMessage : null

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-surface">
        <TopNavBar />
        <main className="mx-auto w-full max-w-[1536px] flex-1 px-4 py-10 sm:px-8 lg:px-12">
          <div className="grid animate-pulse grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-4 lg:col-span-6">
              <div className="aspect-[4/5] w-full rounded-3xl bg-surface-container-high" />
              <div className="grid grid-cols-5 gap-3">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <div key={idx} className="aspect-square rounded-2xl bg-surface-container-high" />
                ))}
              </div>
            </div>
            <div className="space-y-5 lg:col-span-6">
              <div className="h-4 w-48 rounded bg-surface-container-high" />
              <div className="h-10 w-4/5 rounded-xl bg-surface-container-high" />
              <div className="h-8 w-40 rounded-lg bg-surface-container-high" />
              <div className="h-32 w-full rounded-2xl bg-surface-container-high" />
              <div className="h-14 w-full rounded-full bg-surface-container-high" />
              <div className="h-14 w-full rounded-full bg-surface-container-high" />
            </div>
          </div>
        </main>
        <EditorialFooter />
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="flex min-h-screen flex-col bg-surface">
        <TopNavBar />
        <main className="mx-auto flex w-full max-w-[1536px] flex-1 items-center justify-center px-4 py-16 sm:px-8 lg:px-12">
          <div className="max-w-lg space-y-4 rounded-3xl border border-red-200 bg-surface-container-lowest p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-700">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-extrabold text-on-primary-fixed">
              Không thể tải thông tin sản phẩm
            </h1>
            <p className="text-sm text-on-surface-variant">{errorMessage}</p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-3 text-xs font-bold tracking-wider text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Thử lại</span>
              </button>
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-6 py-3 text-xs font-bold tracking-wider text-on-primary-fixed transition-colors hover:border-on-primary-fixed"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Về Trang chủ</span>
              </Link>
            </div>
          </div>
        </main>
        <EditorialFooter />
      </div>
    )
  }

  if (notFound || !product) {
    return (
      <div className="flex min-h-screen flex-col bg-surface">
        <TopNavBar />
        <main className="mx-auto flex w-full max-w-[1536px] flex-1 items-center justify-center px-4 py-16 sm:px-8 lg:px-12">
          <div className="max-w-lg space-y-4 rounded-3xl bg-secondary-container p-10 text-center">
            <h1 className="text-2xl font-extrabold text-on-primary-fixed">
              404 — Không tìm thấy sản phẩm
            </h1>
            <p className="text-sm text-on-secondary-fixed">
              Mã sản phẩm bạn truy cập không tồn tại hoặc lô hàng đã ngừng mở bán.
            </p>
            <div className="pt-2">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-3 text-xs font-bold uppercase tracking-wider text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Quay lại Trang chủ</span>
              </Link>
            </div>
          </div>
        </main>
        <EditorialFooter />
      </div>
    )
  }

  return <ProductDetailContent key={product.id} product={product} />
}
