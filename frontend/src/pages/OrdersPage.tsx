import { useEffect } from 'react'
import { CheckCircle2, Search, Star, X } from 'lucide-react'
import { EditorialFooter } from '../components/layout/EditorialFooter'
import { TopNavBar } from '../components/layout/TopNavBar'
import { OrderFeedCard } from '../components/orders/OrderFeedCard'
import { OrderQrSidebar } from '../components/orders/OrderQrSidebar'
import { OrderStatusFilterStrip } from '../components/orders/OrderStatusFilterStrip'
import { useOrders } from '../hooks/useOrders'

export function OrdersPage() {
  const {
    filteredOrders,
    activeFilter,
    searchQuery,
    statusCounts,
    selectedOrder,
    reviewingOrderCode,
    reviewRating,
    reviewComment,
    toastMessage,
    setActiveFilter,
    setSearchQuery,
    setSelectedOrderId,
    setReviewingOrderCode,
    setReviewRating,
    setReviewComment,
    handleConfirmReceived,
    handleCancelOrder,
    handleReportOrder,
    handleOpenReview,
    handleSubmitReview,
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

        {/* Main 2-Column Asymmetric Layout (8 / 4) */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-outline-variant/50 bg-surface-container-lowest p-10 text-center">
                <p className="text-base font-bold text-on-primary-fixed">
                  Không có đơn hàng nào khớp bộ lọc
                </p>
                <p className="mt-1 text-sm text-on-surface-variant">
                  Thử đổi trạng thái lọc hoặc nhập lại mã đơn / mã lô khác.
                </p>
              </div>
            ) : (
              filteredOrders.map((order) => (
                <OrderFeedCard
                  key={order.id}
                  order={order}
                  isSelected={selectedOrder?.id === order.id}
                  onSelectOrder={setSelectedOrderId}
                  onConfirmReceived={handleConfirmReceived}
                  onCancelOrder={handleCancelOrder}
                  onReportOrder={handleReportOrder}
                  onOpenReview={handleOpenReview}
                />
              ))
            )}
          </div>

          {selectedOrder && <OrderQrSidebar order={selectedOrder} />}
        </div>
      </main>

      <EditorialFooter />

      {/* Verified Review Modal */}
      {reviewingOrderCode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          onClick={() => setReviewingOrderCode(null)}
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
                onClick={() => setReviewingOrderCode(null)}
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

            <button
              type="button"
              onClick={handleSubmitReview}
              className="w-full rounded-full bg-on-primary-fixed py-3 text-sm font-bold text-surface-container-lowest transition-colors hover:bg-tertiary"
            >
              Gửi đánh giá xác thực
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
