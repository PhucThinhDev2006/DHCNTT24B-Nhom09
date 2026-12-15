import { useEffect } from 'react'
import { AlertCircle, CheckCircle2, RefreshCw, Search, ShoppingBag, Star, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EditorialFooter } from '../components/layout/EditorialFooter'
import { TopNavBar } from '../components/layout/TopNavBar'
import { OrderFeedCard } from '../components/orders/OrderFeedCard'
import { OrderStatusFilterStrip } from '../components/orders/OrderStatusFilterStrip'
import { useOrders } from '../hooks/useOrders'

export function OrdersPage() {
  const {
    filteredOrders,
    activeFilter,
    searchQuery,
    statusCounts,
    isLoading,
    errorMessage,
    busyOrderId,
    reviewingOrderCode,
    reviewRating,
    reviewComment,
    reviewError,
    isSubmittingReview,
    toastMessage,
    setActiveFilter,
    setSearchQuery,
    handleCloseReview,
    setReviewRating,
    setReviewComment,
    handleConfirmReceived,
    handleCancelOrder,
    handleReportOrder,
    handleOpenReview,
    handleSubmitReview,
    handleRetry,
  } = useOrders()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <TopNavBar />

      <main className="mx-auto w-full max-w-[1536px] flex-1 space-y-6 px-4 pb-16 pt-8 sm:px-8 lg:px-12">
        {/* Page Header & Search */}
        <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <h1 className="text-3xl font-extrabold tracking-tight text-on-primary-fixed md:text-4xl">
            Đơn hàng của tôi
          </h1>

          <div className="w-full lg:w-80">
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-4 h-4 w-4 text-on-surface-variant"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Tìm mã đơn (ORD-...) hoặc mã lô..."
                aria-label="Tìm mã đơn hoặc mã lô"
                className="w-full rounded-full border border-outline-variant bg-surface-container-lowest py-2.5 pl-11 pr-4 text-sm text-on-surface placeholder:text-outline transition-colors focus:border-on-primary-fixed focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Status Filter Strip */}
        <OrderStatusFilterStrip
          activeFilter={activeFilter}
          counts={statusCounts}
          onSelectFilter={setActiveFilter}
        />

        {/* Full-Width Order Feed */}
        <section aria-label="Danh sách đơn hàng" className="space-y-5">
          {isLoading ? (
            <div className="space-y-4" aria-busy="true">
              {Array.from({ length: 2 }).map((_, idx) => (
                <div
                  key={idx}
                  className="animate-pulse rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6"
                >
                  <div className="mb-4 flex justify-between">
                    <div className="h-5 w-48 rounded bg-surface-container-high" />
                    <div className="h-5 w-32 rounded bg-surface-container-high" />
                  </div>
                  <div className="flex items-center gap-4 py-3">
                    <div className="h-20 w-20 rounded-xl bg-surface-container-high" />
                    <div className="flex-1 space-y-2">
                      <div className="h-5 w-2/5 rounded bg-surface-container-high" />
                      <div className="h-4 w-1/3 rounded bg-surface-container-high" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : errorMessage ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-surface-container-lowest p-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-700">
                <AlertCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-base font-bold text-on-primary-fixed">
                Chưa thể tải danh sách đơn hàng
              </p>
              <p className="max-w-md text-sm text-on-surface-variant">{errorMessage}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="mt-1 inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-2.5 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Thử tải lại</span>
              </button>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-outline-variant/50 bg-surface-container-lowest p-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary-container text-on-secondary-fixed">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-base font-bold text-on-primary-fixed">
                {statusCounts.all === 0
                  ? 'Bạn chưa có đơn hàng nào'
                  : 'Không có đơn hàng nào khớp bộ lọc'}
              </p>
              <p className="text-sm text-on-surface-variant">
                {statusCounts.all === 0
                  ? 'Khám phá đặc sản 3 miền đạt chuẩn và đặt mua lô nông sản đầu tiên nhé!'
                  : 'Thử đổi trạng thái lọc hoặc nhập lại mã đơn / mã lô khác.'}
              </p>
              {statusCounts.all === 0 && (
                <Link
                  to="/"
                  className="mt-1 inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-2.5 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
                >
                  Khám phá đặc sản 3 miền
                </Link>
              )}
            </div>
          ) : (
            filteredOrders.map((order) => (
              <OrderFeedCard
                key={order.id}
                order={order}
                isBusy={busyOrderId === order.id}
                onConfirmReceived={handleConfirmReceived}
                onCancelOrder={(orderId) => {
                  void handleCancelOrder(orderId)
                }}
                onReportOrder={handleReportOrder}
                onOpenReview={handleOpenReview}
              />
            ))
          )}
        </section>
      </main>

      <EditorialFooter />

      {/* Verified Review Modal */}
      {reviewingOrderCode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          onClick={handleCloseReview}
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-primary-fixed/55 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md space-y-5 rounded-3xl bg-surface-container-lowest p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="review-modal-title" className="text-lg font-bold text-on-primary-fixed">
                Đánh giá đơn {reviewingOrderCode}
              </h2>
              <button
                type="button"
                onClick={handleCloseReview}
                aria-label="Đóng đánh giá"
                className="p-1 text-on-surface-variant hover:text-on-primary-fixed"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((starValue) => (
                <button
                  key={starValue}
                  type="button"
                  onClick={() => setReviewRating(starValue)}
                  aria-label={`Chọn ${starValue} sao`}
                  className={
                    starValue <= reviewRating ? 'text-tertiary' : 'text-outline-variant'
                  }
                >
                  <Star
                    className={`h-7 w-7 ${starValue <= reviewRating ? 'fill-current' : ''}`}
                  />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={reviewComment}
              onChange={(event) => setReviewComment(event.target.value)}
              placeholder="Chia sẻ cảm nhận của bạn về độ tươi ngon và trải nghiệm quét QR..."
              className="w-full rounded-2xl border border-outline-variant/60 bg-surface-container-low p-3.5 text-sm text-on-surface placeholder:text-outline focus:border-on-primary-fixed focus:outline-none"
            />

            {reviewError && (
              <p
                role="alert"
                className="rounded-xl bg-error-container/70 px-3.5 py-2 text-xs font-semibold text-error"
              >
                {reviewError}
              </p>
            )}

            <button
              type="button"
              disabled={isSubmittingReview}
              onClick={() => {
                void handleSubmitReview()
              }}
              className="w-full rounded-full border border-on-primary-fixed bg-on-primary-fixed py-3 text-sm font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmittingReview ? 'Đang gửi đánh giá...' : 'Gửi đánh giá'}
            </button>
          </div>
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-full bg-on-primary-fixed px-5 py-3 text-sm font-medium text-surface-container-lowest shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-tertiary-fixed" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  )
}
