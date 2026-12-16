import {
  AlertCircle,
  Award,
  Building2,
  Check,
  CheckCircle2,
  ExternalLink,
  MapPin,
  RefreshCw,
  User,
  X,
} from 'lucide-react'
import { StaffPortalShell } from '../../components/staff/StaffPortalShell'
import { useStaffVerifications } from '../../hooks/useStaffPortal'
import type { VerificationDecision } from '../../types/staff'

const DECISION_STATUS_STYLE: Record<
  VerificationDecision,
  { readonly label: string; readonly barClass: string; readonly dotClass: string }
> = {
  Pending: {
    label: 'Chờ thẩm định',
    barClass: 'bg-amber-500',
    dotClass: 'bg-amber-500',
  },
  Approved: {
    label: 'Đã phê duyệt',
    barClass: 'bg-tertiary',
    dotClass: 'bg-tertiary',
  },
  Rejected: {
    label: 'Từ chối',
    barClass: 'bg-error',
    dotClass: 'bg-error',
  },
}

const STATUS_LEGEND_ORDER: readonly VerificationDecision[] = ['Pending', 'Approved', 'Rejected']

export function StaffVerificationsPage() {
  const {
    isLoading,
    errorMessage,
    busyId,
    activeTab,
    coopApps,
    certApps,
    pendingCoopCount,
    pendingCertCount,
    rejectTarget,
    rejectReason,
    toastMessage,
    setActiveTab,
    setRejectReason,
    handleApproveCoop,
    handleApproveCert,
    openRejectModal,
    closeRejectModal,
    handleConfirmReject,
    reload,
  } = useStaffVerifications()

  const totalPending = pendingCoopCount + pendingCertCount

  return (
    <StaffPortalShell
      pageTitle="Thẩm định HTX & Chứng nhận"
      pageSubtitle="Kiểm tra hồ sơ pháp lý Hợp tác xã và xác thực chứng thư OCOP, VietGAP, GlobalGAP, Hữu cơ trước khi cấp phép mở bán."
      headerRight={
        <span className="inline-flex items-center gap-2 rounded-full border border-outline-variant/50 bg-surface-container-low px-4 py-2 text-xs font-semibold text-on-primary-fixed">
          <span>Tổng hồ sơ chờ duyệt:</span>
          <span className="font-mono-tech font-bold text-tertiary">{totalPending}</span>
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

      {/* 2 Queue Tabs (Left) + Circular Status Legend (Right, Same Row) */}
      <section
        className="flex flex-wrap items-center justify-between gap-3"
        aria-label="Hàng đợi thẩm định"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('coops')}
            className={`inline-flex items-center gap-2.5 rounded-full border px-5 py-2.5 text-xs font-bold transition-colors ${
              activeTab === 'coops'
                ? 'border-on-primary-fixed bg-on-primary-fixed text-surface-container-lowest'
                : 'border-outline-variant/50 bg-surface-container-lowest text-on-surface-variant hover:border-on-primary-fixed hover:text-on-primary-fixed'
            }`}
          >
            <Building2 className="h-4 w-4" aria-hidden="true" />
            <span>HTX chờ duyệt</span>
            <span
              className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                activeTab === 'coops'
                  ? 'bg-surface-container-lowest/20 text-surface-container-lowest'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {pendingCoopCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('certs')}
            className={`inline-flex items-center gap-2.5 rounded-full border px-5 py-2.5 text-xs font-bold transition-colors ${
              activeTab === 'certs'
                ? 'border-on-primary-fixed bg-on-primary-fixed text-surface-container-lowest'
                : 'border-outline-variant/50 bg-surface-container-lowest text-on-surface-variant hover:border-on-primary-fixed hover:text-on-primary-fixed'
            }`}
          >
            <Award className="h-4 w-4" aria-hidden="true" />
            <span>Chứng nhận chờ duyệt</span>
            <span
              className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                activeTab === 'certs'
                  ? 'bg-surface-container-lowest/20 text-surface-container-lowest'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {pendingCertCount}
            </span>
          </button>
        </div>

        {/* Circular Status Legend */}
        <div
          aria-label="Chú thích trạng thái thẻ"
          className="flex flex-wrap items-center gap-4 text-xs font-medium text-on-surface-variant"
        >
          {STATUS_LEGEND_ORDER.map((statusKey) => {
            const meta = DECISION_STATUS_STYLE[statusKey]
            return (
              <span key={statusKey} className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${meta.dotClass}`}
                />
                <span>{meta.label}</span>
              </span>
            )
          })}
        </div>
      </section>

      {/* Tab 1: Cooperatives Queue */}
      {isLoading ? (
        <section className="space-y-4">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-36 animate-pulse rounded-2xl border border-outline-variant/40 bg-surface-container-lowest"
            />
          ))}
        </section>
      ) : activeTab === 'coops' ? (
        coopApps.length === 0 ? (
          <section className="rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-12 text-center text-sm text-on-surface-variant">
            Chưa có hồ sơ Hợp tác xã nào trong hệ thống.
          </section>
        ) : (
        <section className="space-y-4">
          {coopApps.map((app) => {
            const statusMeta = DECISION_STATUS_STYLE[app.status]
            const isBusy = busyId === app.id
            return (
              <article
                key={app.id}
                aria-label={`${app.name} — ${statusMeta.label}`}
                className="relative overflow-hidden rounded-2xl border border-outline-variant/40 bg-surface-container-lowest py-6 pl-7 pr-6"
              >
                <span
                  aria-hidden="true"
                  title={statusMeta.label}
                  className={`absolute inset-y-0 left-0 w-1.5 ${statusMeta.barClass}`}
                />
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono-tech text-xs font-semibold text-on-surface-variant">
                        {app.coopCode}
                      </span>
                      <span className="text-xs text-outline">·</span>
                      <span className="text-xs text-on-surface-variant">
                        Nộp lúc {app.submittedAt}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-on-primary-fixed">{app.name}</h2>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-on-surface-variant">
                      <span>
                        MST:{' '}
                        <strong className="font-mono-tech text-on-primary-fixed">
                          {app.taxCode}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                        {app.representative}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                        {app.orchardAreaHa} · {app.province} ({app.region})
                      </span>
                    </div>

                    {app.evidenceUrl && (
                      <div className="pt-1">
                        <a
                          href={app.evidenceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-tertiary transition-colors hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Xem hồ sơ ĐKKD &amp; giấy tờ vùng trồng</span>
                        </a>
                      </div>
                    )}

                    {app.reviewNote && (
                      <p className="rounded-xl bg-surface-container-low px-3.5 py-2 text-xs text-on-surface-variant">
                        <strong className="text-on-primary-fixed">Ghi chú kiểm định:</strong>{' '}
                        {app.reviewNote}
                      </p>
                    )}
                  </div>

                  {app.status === 'Pending' && (
                    <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          openRejectModal({ kind: 'coop', id: app.id, title: app.name })
                        }
                        className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-red-700 transition-colors hover:bg-red-50 hover:text-red-800 disabled:opacity-60"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Từ chối</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleApproveCoop(app.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:opacity-60"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isBusy ? 'Đang duyệt...' : 'Phê Duyệt'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </section>
        )
      ) : certApps.length === 0 ? (
        <section className="rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-12 text-center text-sm text-on-surface-variant">
          Chưa có hồ sơ chứng nhận nào trong hệ thống.
        </section>
      ) : (
        /* Tab 2: Certifications Queue */
        <section className="space-y-4">
          {certApps.map((cert) => {
            const statusMeta = DECISION_STATUS_STYLE[cert.status]
            const isBusy = busyId === cert.id
            return (
              <article
                key={cert.id}
                aria-label={`${cert.coopName} — ${statusMeta.label}`}
                className="relative overflow-hidden rounded-2xl border border-outline-variant/40 bg-surface-container-lowest py-6 pl-7 pr-6"
              >
                <span
                  aria-hidden="true"
                  title={statusMeta.label}
                  className={`absolute inset-y-0 left-0 w-1.5 ${statusMeta.barClass}`}
                />
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-full bg-primary-container px-3 py-0.5 text-xs font-bold text-on-primary-fixed">
                        {cert.certType}
                      </span>
                      <span className="font-mono-tech text-xs font-bold text-on-primary-fixed">
                        {cert.certCode}
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-on-primary-fixed">{cert.coopName}</h2>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-on-surface-variant">
                      <span>Tỉnh thành: {cert.province}</span>
                      <span>
                        Ngày cấp: <strong className="text-on-primary-fixed">{cert.issuedAt}</strong>
                      </span>
                      <span>
                        Hiệu lực đến:{' '}
                        <strong className="text-on-primary-fixed">{cert.expiresAt}</strong>
                      </span>
                    </div>

                    <div className="pt-1">
                      <a
                        href={cert.evidenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-tertiary transition-colors hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Mở file chứng thư minh chứng ({cert.certCode})</span>
                      </a>
                    </div>

                    {cert.reviewNote && (
                      <p className="rounded-xl bg-surface-container-low px-3.5 py-2 text-xs text-on-surface-variant">
                        <strong className="text-on-primary-fixed">Ghi chú kiểm định:</strong>{' '}
                        {cert.reviewNote}
                      </p>
                    )}
                  </div>

                  {cert.status === 'Pending' && (
                    <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          openRejectModal({
                            kind: 'cert',
                            id: cert.id,
                            title: `${cert.certType} — ${cert.certCode}`,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-red-700 transition-colors hover:bg-red-50 hover:text-red-800 disabled:opacity-60"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Từ chối</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleApproveCert(cert.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:opacity-60"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isBusy ? 'Đang duyệt...' : 'Phê Duyệt'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </section>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-primary-fixed/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-modal-title"
        >
          <div className="w-full max-w-lg rounded-3xl border border-outline-variant/40 bg-surface-container-lowest p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold tracking-wider text-red-700">
                  Từ chối hồ sơ
                </span>
                <h3 id="reject-modal-title" className="mt-0.5 text-lg font-bold text-on-primary-fixed">
                  {rejectTarget.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeRejectModal}
                aria-label="Đóng cửa sổ từ chối"
                className="text-on-surface-variant transition-colors hover:text-on-primary-fixed"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              <label
                htmlFor="reject-reason-input"
                className="block text-xs font-semibold text-on-primary-fixed"
              >
                Lý do từ chối (bắt buộc — gửi trực tiếp về Hợp tác xã)
              </label>
              <textarea
                id="reject-reason-input"
                rows={4}
                value={rejectReason}
                onChange={(event) => setRejectReason(event.target.value)}
                placeholder="Ví dụ: Ảnh chụp bản scan chứng thư bị mờ mã số, chưa có dấu mộc đơn vị cấp..."
                className="w-full rounded-2xl border border-outline-variant/60 bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
              />
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={closeRejectModal}
                className="rounded-full border border-outline-variant/60 px-4 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:border-on-primary-fixed hover:text-on-primary-fixed"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={busyId === rejectTarget.id}
                onClick={() => void handleConfirmReject()}
                className="inline-flex items-center gap-1.5 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:opacity-60"
              >
                <span>{busyId === rejectTarget.id ? 'Đang gửi...' : 'Xác nhận từ chối'}</span>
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
