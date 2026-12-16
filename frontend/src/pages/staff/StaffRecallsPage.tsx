import { useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  BellRing,
  CheckCircle2,
  ExternalLink,
  PackageX,
  Phone,
  QrCode,
  RefreshCw,
  Search,
  Siren,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { StaffPortalShell } from '../../components/staff/StaffPortalShell'
import { useStaffRecalls } from '../../hooks/useStaffPortal'
import { ORGANIC_EASE } from '../../lib/motion'

export function StaffRecallsPage() {
  const {
    isLoading,
    errorMessage,
    isRecalling,
    batches,
    recalledBatches,
    selectedBatch,
    searchInput,
    recallReasonInput,
    toastMessage,
    setSearchInput,
    setRecallReasonInput,
    handleLookup,
    handleTriggerRecall,
    reload,
  } = useStaffRecalls()
  const [expandedRecallBatchCode, setExpandedRecallBatchCode] = useState<string | null>(null)
  const isRecallFormOpen =
    Boolean(selectedBatch) && expandedRecallBatchCode === selectedBatch?.batchCode

  return (
    <StaffPortalShell
      pageTitle="Thu hồi lô khẩn cấp"
      pageSubtitle="Tra cứu nhanh theo mã BatchCode, kích hoạt lệnh khóa bán lập tức, bật cảnh báo đỏ trên tem QR và liệt kê toàn bộ đơn hàng bị ảnh hưởng."
      headerRight={
        <span className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-700">
          <Siren className="h-4 w-4" aria-hidden="true" />
          <span>{recalledBatches.length} lô đang thu hồi</span>
        </span>
      }
    >
      {errorMessage && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-error/30 bg-error-container/50 px-5 py-4 text-sm text-error"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="font-medium">{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={reload}
            className="inline-flex items-center gap-1.5 rounded-full border border-error bg-surface-container-lowest px-4 py-1.5 text-xs font-bold text-error transition-colors hover:bg-error hover:text-surface-container-lowest"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Thử lại</span>
          </button>
        </div>
      )}

      {/* Search Bar by BatchCode */}
      <section className="rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <form
            onSubmit={(event) => {
              event.preventDefault()
              handleLookup()
            }}
            className="flex flex-1 flex-col gap-2 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Nhập mã lô cần tra cứu (VD: DT-XOAI-001, TN-CHE-001, DT-QUYT-RECALL)..."
                aria-label="Tra cứu mã lô thu hồi"
                className="w-full rounded-full border border-outline-variant/60 bg-surface-container-low py-2.5 pl-11 pr-4 font-mono-tech text-sm text-on-surface placeholder:font-sans placeholder:text-outline focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tra cứu lô</span>
            </button>
          </form>

          {/* Quick sample batch chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-on-surface-variant">Mã lô:</span>
            {batches.slice(0, 6).map((item) => (
              <button
                key={item.batchCode}
                type="button"
                onClick={() => handleLookup(item.batchCode)}
                className={`rounded-full border px-3 py-1 font-mono-tech text-[11px] font-semibold transition-colors ${
                  selectedBatch?.batchCode === item.batchCode
                    ? 'border-on-primary-fixed bg-on-primary-fixed text-surface-container-lowest'
                    : item.isRecalled
                      ? 'border-red-300 bg-red-50 text-red-700 hover:border-red-500'
                      : 'border-outline-variant/50 bg-surface-container-low text-on-primary-fixed hover:border-on-primary-fixed'
                }`}
              >
                {item.batchCode}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Split Workspace */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="h-64 animate-pulse rounded-2xl border border-outline-variant/40 bg-surface-container-lowest xl:col-span-7" />
          <div className="h-64 animate-pulse rounded-2xl border border-outline-variant/40 bg-surface-container-lowest xl:col-span-5" />
        </div>
      ) : selectedBatch ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left: Batch Inspection & Trigger Recall Control */}
          <section className="space-y-5 xl:col-span-7">
            <div
              className={`rounded-2xl border p-6 ${
                selectedBatch.isRecalled
                  ? 'border-red-300 bg-red-50/60'
                  : 'border-outline-variant/40 bg-surface-container-lowest'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tech text-sm font-bold text-on-primary-fixed">
                      {selectedBatch.batchCode}
                    </span>
                    {selectedBatch.isRecalled ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-3 py-0.5 text-xs font-bold text-white">
                        <Siren className="h-3.5 w-3.5" aria-hidden="true" />
                        ĐÃ KÍCH HOẠT THU HỒI
                      </span>
                    ) : (
                      <span className="rounded-full bg-tertiary-fixed px-3 py-0.5 text-xs font-bold text-tertiary">
                        Đang lưu hành
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 text-xl font-bold text-on-primary-fixed">
                    {selectedBatch.productName}
                  </h2>
                  <p className="mt-0.5 text-sm text-on-surface-variant">
                    {selectedBatch.coopName} · {selectedBatch.province} ({selectedBatch.region})
                  </p>
                </div>

                <Link
                  to={`/trace/${encodeURIComponent(selectedBatch.batchCode)}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-tertiary transition-colors hover:underline"
                >
                  <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Xem trang tem QR</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>

              {/* Metrics strip */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-surface-container-lowest/90 p-3 ring-1 ring-outline-variant/30">
                  <p className="text-[11px] font-medium text-on-surface-variant">Ngày thu hoạch</p>
                  <p className="mt-0.5 text-sm font-bold text-on-primary-fixed">
                    {selectedBatch.harvestDate}
                  </p>
                </div>
                <div className="rounded-xl bg-surface-container-lowest/90 p-3 ring-1 ring-outline-variant/30">
                  <p className="text-[11px] font-medium text-on-surface-variant">Hạn sử dụng</p>
                  <p className="mt-0.5 text-sm font-bold text-on-primary-fixed">
                    {selectedBatch.expiryDate}
                  </p>
                </div>
                <div className="rounded-xl bg-surface-container-lowest/90 p-3 ring-1 ring-outline-variant/30">
                  <p className="text-[11px] font-medium text-on-surface-variant">Đã xuất bán</p>
                  <p className="mt-0.5 text-sm font-bold text-on-primary-fixed">
                    {selectedBatch.soldQuantityKg} / {selectedBatch.totalQuantityKg}{' '}
                    {selectedBatch.unit ?? 'kg'}
                  </p>
                </div>
                <div className="rounded-xl bg-surface-container-lowest/90 p-3 ring-1 ring-outline-variant/30">
                  <p className="text-[11px] font-medium text-on-surface-variant">Đơn bị ảnh hưởng</p>
                  <p className="mt-0.5 text-sm font-bold text-red-700">
                    {selectedBatch.affectedOrders.length} đơn hàng
                  </p>
                </div>
              </div>

              {/* Recall Banner OR Trigger Form */}
              {selectedBatch.isRecalled ? (
                <div className="mt-5 rounded-2xl border border-red-300 bg-red-600 p-5 text-white">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    <div className="space-y-1.5">
                      <p className="text-sm font-extrabold tracking-wide">
                        CẢNH BÁO ĐỎ ĐANG HIỂN THỊ TRÊN TEM QR CÔNG KHAI
                      </p>
                      <p className="text-sm leading-relaxed text-red-50">
                        {selectedBatch.recallReason}
                      </p>
                      <p className="pt-1 text-xs text-red-100">
                        Lô hàng đã bị khóa bán hoàn toàn trên toàn sàn và hủy hiệu lực tem QR.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-5">
                  {!isRecallFormOpen && (
                    <button
                      type="button"
                      onClick={() => setExpandedRecallBatchCode(selectedBatch.batchCode)}
                      className="inline-flex items-center gap-2 rounded-full border border-red-700 bg-red-600 px-5 py-2.5 text-xs font-bold tracking-wide text-white transition-colors hover:bg-surface-container-lowest hover:text-red-700"
                    >
                      <Siren className="h-4 w-4" aria-hidden="true" />
                      <span>Thu hồi</span>
                    </button>
                  )}

                  <AnimatePresence initial={false}>
                    {isRecallFormOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: ORGANIC_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-4 rounded-2xl border border-red-200 bg-red-50/50 p-5">
                          <div className="flex items-start gap-3">
                            <PackageX className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
                            <div>
                              <h3 className="text-sm font-bold text-red-800">
                                Kích hoạt Lệnh Thu hồi Khẩn cấp
                              </h3>
                              <p className="mt-0.5 text-xs text-red-700/90">
                                Hành động này sẽ lập tức khóa mua lô {selectedBatch.batchCode}, bật biểu ngữ
                                cảnh báo đỏ trên trang quét mã QR và gửi thông báo tới{' '}
                                {selectedBatch.affectedOrders.length} khách hàng đã đặt mua.
                              </p>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label
                              htmlFor="recall-reason-textarea"
                              className="block text-xs font-semibold text-on-primary-fixed"
                            >
                              Lý do thu hồi khẩn cấp (hiển thị công khai trên trang truy xuất QR)
                            </label>
                            <textarea
                              id="recall-reason-textarea"
                              rows={3}
                              value={recallReasonInput}
                              onChange={(event) => setRecallReasonInput(event.target.value)}
                              placeholder="Nhập kết quả kiểm định hoặc lý do an toàn thực phẩm bắt buộc phải thu hồi lô..."
                              className="w-full rounded-xl border border-red-200 bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-red-600 focus:outline-none"
                            />
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              disabled={isRecalling}
                              onClick={() => void handleTriggerRecall()}
                              className="inline-flex items-center gap-2 rounded-full border border-red-700 bg-red-600 px-5 py-2.5 text-xs font-bold tracking-wide text-white transition-colors hover:bg-surface-container-lowest hover:text-red-700 disabled:opacity-60"
                            >
                              <Siren className="h-4 w-4" aria-hidden="true" />
                              <span>
                                {isRecalling
                                  ? 'ĐANG KÍCH HOẠT...'
                                  : `KÍCH HOẠT THU HỒI LÔ ${selectedBatch.batchCode}`}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setExpandedRecallBatchCode(null)}
                              className="rounded-full px-4 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-primary-fixed"
                            >
                              Hủy
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </section>

          {/* Right: Affected Orders Table */}
          <section className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6 xl:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-xs font-semibold tracking-wider text-secondary">
                  Impact List
                </span>
                <h3 className="text-base font-bold text-on-primary-fixed">
                  Đơn hàng bị ảnh hưởng ({selectedBatch.affectedOrders.length})
                </h3>
              </div>
              <BellRing className="h-4 w-4 text-secondary" aria-hidden="true" />
            </div>

            {selectedBatch.affectedOrders.length === 0 ? (
              <div className="rounded-xl border border-dashed border-outline-variant/60 p-8 text-center text-xs text-on-surface-variant">
                Chưa có đơn hàng nào đặt mua từ lô {selectedBatch.batchCode}.
              </div>
            ) : (
            <div className="space-y-3">
              {selectedBatch.affectedOrders.map((ord) => (
                <div
                  key={ord.orderCode}
                  className="rounded-xl border border-outline-variant/35 bg-surface-container-low/60 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tech text-xs font-bold text-on-primary-fixed">
                      {ord.orderCode}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        ord.notified
                          ? 'bg-red-100 text-red-700'
                          : 'bg-surface-container-lowest text-on-surface-variant'
                      }`}
                    >
                      {ord.notified ? 'Đã phát cảnh báo tới khách' : 'Chưa kích hoạt'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-on-primary-fixed">
                    {ord.customerName}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-on-surface-variant">
                    <span className="inline-flex items-center gap-1 font-mono-tech">
                      <Phone className="h-3 w-3" aria-hidden="true" />
                      {ord.customerPhone}
                    </span>
                    <span>·</span>
                    <span>SL: {ord.quantityText}</span>
                    <span>·</span>
                    <span>{ord.orderStatus}</span>
                  </div>
                </div>
              ))}
            </div>
            )}
          </section>
        </div>
      ) : (
        <section className="rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-12 text-center">
          <p className="text-base font-bold text-on-primary-fixed">
            Không tìm thấy lô hàng khớp với mã vừa nhập
          </p>
          <p className="mt-1 text-sm text-on-surface-variant">
            Hãy chọn một trong các mã lô mẫu phía trên để xem chi tiết và thử lệnh thu hồi khẩn cấp.
          </p>
        </section>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-full bg-on-primary-fixed px-5 py-3 text-sm font-semibold text-surface-container-lowest shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-primary-container" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </StaffPortalShell>
  )
}
