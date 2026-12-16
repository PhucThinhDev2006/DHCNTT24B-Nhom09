import {
  AlertCircle,
  AlertTriangle,
  Ban,
  CheckCircle2,
  QrCode,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  User,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { StaffPortalShell } from '../../components/staff/StaffPortalShell'
import { useStaffReports } from '../../hooks/useStaffPortal'
import type { ViolationReportStatus } from '../../types/staff'

const REPORT_TABS: readonly { readonly key: 'All' | ViolationReportStatus; readonly label: string }[] =
  [
    { key: 'Open', label: 'Đang mở' },
    { key: 'Resolved', label: 'Đã giải quyết' },
    { key: 'Dismissed', label: 'Đã bác bỏ' },
    { key: 'All', label: 'Tất cả' },
  ]

const REPORT_BADGE: Record<
  ViolationReportStatus,
  { readonly label: string; readonly className: string }
> = {
  Open: { label: 'Đang mở', className: 'bg-amber-100 text-amber-800' },
  Resolved: { label: 'Đã giải quyết', className: 'bg-tertiary-fixed text-tertiary' },
  Dismissed: { label: 'Đã bác bỏ', className: 'bg-surface-container-high text-on-surface-variant' },
}

export function StaffReportsPage() {
  const {
    isLoading,
    errorMessage,
    busyId,
    reports,
    statusFilter,
    counts,
    actionTarget,
    resolutionNote,
    toastMessage,
    setStatusFilter,
    setResolutionNote,
    handleToggleSuspend,
    openActionModal,
    closeActionModal,
    handleConfirmAction,
    reload,
  } = useStaffReports()

  return (
    <StaffPortalShell
      pageTitle="Xử lý Báo cáo"
      pageSubtitle="Tiếp nhận phản ánh từ người mua & người quét tem QR, tạm ngưng sản phẩm nghi vấn vi phạm và chốt kết quả xử lý kèm ghi chú."
      headerRight={
        <Link
          to="/staff/recalls"
          className="inline-flex items-center gap-2 rounded-full border border-red-300 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 transition-colors hover:border-red-600 hover:bg-red-100"
        >
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Chuyển sang Thu hồi lô khẩn cấp</span>
        </Link>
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

      {/* Status Filter Tabs */}
      <section className="flex flex-wrap items-center gap-2" aria-label="Bộ lọc báo cáo vi phạm">
        {REPORT_TABS.map((tab) => {
          const isActive = statusFilter === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? 'border-on-primary-fixed bg-on-primary-fixed text-surface-container-lowest'
                  : 'border-outline-variant/50 bg-surface-container-lowest text-on-surface-variant hover:border-on-primary-fixed hover:text-on-primary-fixed'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                  isActive
                    ? 'bg-surface-container-lowest/20 text-surface-container-lowest'
                    : 'bg-surface-container-low text-on-surface-variant'
                }`}
              >
                {counts[tab.key]}
              </span>
            </button>
          )
        })}
      </section>

      {/* Violation Reports List */}
      {isLoading ? (
        <section className="space-y-4">
          {[1, 2].map((idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-2xl border border-outline-variant/40 bg-surface-container-lowest"
            />
          ))}
        </section>
      ) : reports.length === 0 ? (
        <section className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-base font-bold text-on-primary-fixed">
            Không có báo cáo nào trong mục này
          </h2>
          <p className="text-sm text-on-surface-variant">
            Tất cả phản ánh ở trạng thái hiện tại đã được xử lý gọn gàng.
          </p>
        </section>
      ) : (
        <section className="space-y-4">
          {reports.map((report) => {
            const badge = REPORT_BADGE[report.status]
            return (
              <article
                key={report.id}
                className="rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-2.5">
                    {/* Top chips left + report timestamp pinned top-right */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-tech text-xs font-bold text-on-primary-fixed">
                          {report.reportCode}
                        </span>
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-bold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        {report.isProductSuspended && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-0.5 text-xs font-bold text-red-700">
                            <Ban className="h-3 w-3" aria-hidden="true" />
                            Sản phẩm đang tạm ngưng bán
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-on-surface-variant">
                        Báo cáo lúc {report.createdAt}
                      </span>
                    </div>

                    {/* Product Title + Batch Link Inline Beside It */}
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-lg font-bold text-on-primary-fixed">
                          {report.productName}
                        </h2>
                        <Link
                          to={`/trace/${report.batchCode}`}
                          className="inline-flex items-center gap-1 rounded-full bg-surface-container-low px-2.5 py-0.5 font-mono-tech text-xs font-semibold text-tertiary transition-colors hover:bg-tertiary-fixed"
                        >
                          <QrCode className="h-3 w-3" aria-hidden="true" />
                          <span>Lô {report.batchCode}</span>
                        </Link>
                      </div>
                      <p className="mt-1 text-xs text-on-surface-variant">
                        {report.coopName} ({report.province})
                      </p>
                    </div>

                    {/* Reporter & Reason */}
                    <div className="rounded-xl bg-surface-container-low/80 p-4 text-sm">
                      <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                        <span className="inline-flex items-center gap-1 font-semibold text-on-primary-fixed">
                          <User className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                          {report.reporterName}
                        </span>
                        <span className="rounded-full bg-surface-container-lowest px-2 py-0.5 text-[11px] font-medium">
                          {report.reporterRole}
                        </span>
                        <span>·</span>
                        <span className="font-semibold text-amber-800">
                          {report.reasonCategory}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-on-surface">{report.description}</p>
                    </div>

                    {report.resolutionNote && (
                      <p className="rounded-xl border border-tertiary/25 bg-tertiary-fixed/40 px-4 py-2.5 text-xs text-on-primary-fixed">
                        <strong>Ghi chú kết luận:</strong> {report.resolutionNote}
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Footer */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/35 pt-4">
                  <button
                    type="button"
                    disabled={busyId === report.id || !report.productId}
                    onClick={() => void handleToggleSuspend(report.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition-colors disabled:opacity-60 ${
                      report.isProductSuspended
                        ? 'border-outline-variant/60 bg-surface-container-lowest text-on-primary-fixed hover:border-on-primary-fixed'
                        : 'border-red-300 bg-red-50 text-red-700 hover:border-red-600 hover:bg-red-100'
                    }`}
                  >
                    {report.isProductSuspended ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Gỡ tạm ngưng sản phẩm</span>
                      </>
                    ) : (
                      <>
                        <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Tạm ngưng sản phẩm vi phạm</span>
                      </>
                    )}
                  </button>

                  {report.status === 'Open' && (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          openActionModal({
                            reportId: report.id,
                            reportCode: report.reportCode,
                            mode: 'Dismissed',
                          })
                        }
                        className="rounded-full px-3.5 py-2 text-xs font-bold text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-primary-fixed"
                      >
                        Bác Bỏ
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openActionModal({
                            reportId: report.id,
                            reportCode: report.reportCode,
                            mode: 'Resolved',
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Giải quyết</span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </section>
      )}

      {/* Resolution / Dismiss Modal */}
      {actionTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-primary-fixed/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-action-title"
        >
          <div className="w-full max-w-lg rounded-3xl border border-outline-variant/40 bg-surface-container-lowest p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold tracking-wider text-secondary">
                  {actionTarget.mode === 'Resolved'
                    ? 'Xác nhận giải quyết báo cáo'
                    : 'Xác nhận bác bỏ báo cáo'}
                </span>
                <h3
                  id="report-action-title"
                  className="mt-0.5 font-mono-tech text-lg font-bold text-on-primary-fixed"
                >
                  {actionTarget.reportCode}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeActionModal}
                aria-label="Đóng hộp thoại xử lý báo cáo"
                className="text-on-surface-variant transition-colors hover:text-on-primary-fixed"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              <label
                htmlFor="resolution-note-input"
                className="block text-xs font-semibold text-on-primary-fixed"
              >
                Ghi chú kết luận kiểm định (bắt buộc)
              </label>
              <textarea
                id="resolution-note-input"
                rows={4}
                value={resolutionNote}
                onChange={(event) => setResolutionNote(event.target.value)}
                placeholder={
                  actionTarget.mode === 'Resolved'
                    ? 'Ví dụ: Đã yêu cầu HTX bồi hoàn trọng lượng thiếu và chấn chỉnh quy cách đóng thùng...'
                    : 'Ví dụ: Đã đối chiếu ảnh cân tại kho vận và tem niêm phong nguyên vẹn, không có dấu hiệu vi phạm.'
                }
                className="w-full rounded-2xl border border-outline-variant/60 bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
              />
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={closeActionModal}
                className="rounded-full border border-outline-variant/60 px-4 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:border-on-primary-fixed hover:text-on-primary-fixed"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={busyId === actionTarget.reportId}
                onClick={() => void handleConfirmAction()}
                className="rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:opacity-60"
              >
                {busyId === actionTarget.reportId
                  ? 'Đang lưu...'
                  : actionTarget.mode === 'Resolved'
                    ? 'Xác nhận Giải quyết'
                    : 'Xác nhận Bác Bỏ'}
              </button>
            </div>
          </div>
        </div>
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
