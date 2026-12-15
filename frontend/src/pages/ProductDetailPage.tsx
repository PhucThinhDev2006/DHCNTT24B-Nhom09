import { useEffect } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { EditorialFooter } from '../components/layout/EditorialFooter'
import { TopNavBar } from '../components/layout/TopNavBar'
import { BatchSelectionModal } from '../components/product-detail/BatchSelectionModal'
import { ProductGallery } from '../components/product-detail/ProductGallery'
import { ProductInfoPanel } from '../components/product-detail/ProductInfoPanel'
import { ProductNutritionSection } from '../components/product-detail/ProductNutritionSection'
import { TraceSummaryCard } from '../components/product-detail/TraceSummaryCard'
import { VerifiedReviewsSection } from '../components/product-detail/VerifiedReviewsSection'
import { getProductDetailById } from '../data/productDetailData'
import { useProductDetail } from '../hooks/useProductDetail'
import type { ProductDetailItem } from '../types/productDetail'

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
  const product = getProductDetailById(id)

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col bg-surface">
        <TopNavBar />
        <main className="mx-auto flex w-full max-w-[1536px] flex-1 items-center justify-center px-4 py-16 sm:px-8 lg:px-12">
          <div className="max-w-lg space-y-4 rounded-3xl bg-secondary-container p-10 text-center">
            <h1 className="text-2xl font-extrabold text-on-primary-fixed">
              Không tìm thấy sản phẩm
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
