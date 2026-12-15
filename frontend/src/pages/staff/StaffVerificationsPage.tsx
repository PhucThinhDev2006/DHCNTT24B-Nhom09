import {
  Award,
  Building2,
  Check,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Phone,
  User,
  X,
} from 'lucide-react'
import { StaffPortalShell } from '../../components/staff/StaffPortalShell'
import { useStaffVerifications } from '../../hooks/useStaffPortal'
import type { VerificationDecision } from '../../types/staff'

const DECISION_BADGE: Record<
  VerificationDecision,
  { readonly label: string; readonly className: string }
> = {
  Pending: { label: 'Chờ thẩm định', className: 'bg-amber-100 text-amber-800' },
  Approved: { label: 'Đã phê duyệt', className: 'bg-tertiary-fixed text-tertiary' },
  Rejected: { label: 'Đã từ chối', className: 'bg-red-100 text-red-700' },
}

export function StaffVerificationsPage() {
  const {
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
      {/* 2 Queue Tabs */}
      <section className="flex flex-wrap items-center gap-2.5" aria-label="Hàng đợi thẩm định">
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
      </section>

      {/* Tab 1: Cooperatives Queue */}
      {activeTab === 'coops' ? (
        <section className="space-y-4">
          {coopApps.map((app) => {
            const badge = DECISION_BADGE[app.status]
            return (
              <article
                key={app.id}
                className="rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono-tech text-xs font-semibold text-on-surface-variant">
                        {app.coopCode}
                      </span>
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-bold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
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
                      <span className="inline-flex items-center gap-1 font-mono-tech">
                        <Phone className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                        {app.phone}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                        {app.province} ({app.region}) · {app.orchardAreaHa}
                      </span>
                    </div>

                    <div className="pt-1">
                      <a
                        href={app.evidenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/50 bg-surface-container-low px-3.5 py-1.5 text-xs font-semibold text-tertiary transition-colors hover:border-tertiary hover:bg-surface-container-lowest"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Xem hồ sơ ĐKKD &amp; giấy tờ vùng trồng</span>
                      </a>
                    </div>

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
                        onClick={() =>
                          openRejectModal({ kind: 'coop', id: app.id, title: app.name })
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-surface-container-lowest px-4 py-2 text-xs font-bold text-red-700 transition-colors hover:border-red-600 hover:bg-red-50"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Từ chối</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApproveCoop(app.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Phê duyệt HTX</span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </section>
      ) : (
        /* Tab 2: Certifications Queue */
        <section className="space-y-4">
          {certApps.map((cert) => {
            const badge = DECISION_BADGE[cert.status]
            return (
              <article
                key={cert.id}
                className="rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-full bg-primary-container px-3 py-0.5 text-xs font-bold text-on-primary-fixed">
                        {cert.certType}
                      </span>
                      <span className="font-mono-tech text-xs font-bold text-on-primary-fixed">
                        {cert.certCode}
                      </span>
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-bold ${badge.className}`}
                      >
                        {badge.label}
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
                      <span>Nộp lúc {cert.submittedAt}</span>
                    </div>

                    <div className="pt-1">
                      <a
                        href={cert.evidenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/50 bg-surface-container-low px-3.5 py-1.5 text-xs font-semibold text-tertiary transition-colors hover:border-tertiary hover:bg-surface-container-lowest"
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
                        onClick={() =>
                          openRejectModal({
                            kind: 'cert',
                            id: cert.id,
                            title: `${cert.certType} — ${cert.certCode}`,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-surface-container-lowest px-4 py-2 text-xs font-bold text-red-700 transition-colors hover:border-red-600 hover:bg-red-50"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Từ chối</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApproveCert(cert.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Phê duyệt</span>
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
                onClick={handleConfirmReject}
                className="inline-flex items-center gap-1.5 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
              >
                <span>Xác nhận từ chối</span>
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
