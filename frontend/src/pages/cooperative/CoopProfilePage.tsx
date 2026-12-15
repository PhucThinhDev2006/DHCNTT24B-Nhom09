import { BadgeCheck, CheckCircle2, ExternalLink, Plus, Save } from 'lucide-react'
import { CooperativePortalShell } from '../../components/cooperative/CooperativePortalShell'
import { COOP_CERTIFICATION_TYPES } from '../../data/cooperativeData'
import { useCoopProfile } from '../../hooks/useCooperativePortal'
import type { CoopCertificationType, CoopProfileInfo } from '../../types/cooperative'

export function CoopProfilePage() {
  const {
    profile,
    certifications,
    certType,
    certCode,
    certExpiresAt,
    certEvidenceUrl,
    toastMessage,
    setCertType,
    setCertCode,
    setCertExpiresAt,
    setCertEvidenceUrl,
    handleUpdateField,
    handleSaveProfile,
    handleSubmitCertification,
  } = useCoopProfile()

  return (
    <CooperativePortalShell
      pageTitle="Hồ sơ HTX & Chứng nhận"
      pageSubtitle="Cập nhật thông tin pháp lý Hợp tác xã và nộp hồ sơ chứng nhận OCOP, VietGAP, GlobalGAP, Hữu cơ."
    >
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left 7 cols: Cooperative Profile Form */}
        <section className="space-y-5 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/40 pb-4">
            <div>
              <span className="text-xs font-semibold tracking-wider text-secondary">
                Cooperative Profile
              </span>
              <h2 className="text-lg font-bold text-on-primary-fixed">Thông tin Hợp tác xã</h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-tertiary-fixed px-3 py-1 text-xs font-bold text-on-tertiary-fixed">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Đã kiểm duyệt (Approved)
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="coop-name"
                className="block text-xs font-semibold text-on-surface-variant"
              >
                Tên Hợp tác xã
              </label>
              <input
                id="coop-name"
                type="text"
                value={profile.name}
                onChange={(event) => handleUpdateField('name', event.target.value)}
                className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="coop-tax"
                className="block text-xs font-semibold text-on-surface-variant"
              >
                Mã số thuế (MST)
              </label>
              <input
                id="coop-tax"
                type="text"
                value={profile.taxCode}
                onChange={(event) => handleUpdateField('taxCode', event.target.value)}
                className="font-mono-tech w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="coop-rep"
                className="block text-xs font-semibold text-on-surface-variant"
              >
                Người đại diện pháp luật
              </label>
              <input
                id="coop-rep"
                type="text"
                value={profile.representative}
                onChange={(event) => handleUpdateField('representative', event.target.value)}
                className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="coop-phone"
                className="block text-xs font-semibold text-on-surface-variant"
              >
                Số điện thoại liên hệ
              </label>
              <input
                id="coop-phone"
                type="text"
                value={profile.phone}
                onChange={(event) => handleUpdateField('phone', event.target.value)}
                className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="coop-region"
                className="block text-xs font-semibold text-on-surface-variant"
              >
                Vùng miền
              </label>
              <select
                id="coop-region"
                value={profile.region}
                onChange={(event) =>
                  handleUpdateField('region', event.target.value as CoopProfileInfo['region'])
                }
                className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
              >
                <option value="Miền Bắc">Miền Bắc</option>
                <option value="Miền Trung">Miền Trung</option>
                <option value="Miền Nam">Miền Nam</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="coop-province"
                className="block text-xs font-semibold text-on-surface-variant"
              >
                Tỉnh / Thành phố (34 tỉnh thành)
              </label>
              <input
                id="coop-province"
                type="text"
                value={profile.province}
                onChange={(event) => handleUpdateField('province', event.target.value)}
                className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="coop-area"
                className="block text-xs font-semibold text-on-surface-variant"
              >
                Tổng diện tích vùng trồng
              </label>
              <input
                id="coop-area"
                type="text"
                value={profile.orchardAreaHa}
                onChange={(event) => handleUpdateField('orchardAreaHa', event.target.value)}
                className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="coop-address"
                className="block text-xs font-semibold text-on-surface-variant"
              >
                Địa chỉ vùng trồng &amp; nhà đóng gói
              </label>
              <input
                id="coop-address"
                type="text"
                value={profile.address}
                onChange={(event) => handleUpdateField('address', event.target.value)}
                className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="coop-desc"
                className="block text-xs font-semibold text-on-surface-variant"
              >
                Giới thiệu Hợp tác xã
              </label>
              <textarea
                id="coop-desc"
                rows={3}
                value={profile.description}
                onChange={(event) => handleUpdateField('description', event.target.value)}
                className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={handleSaveProfile}
              className="inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Lưu hồ sơ HTX</span>
            </button>
          </div>
        </section>

        {/* Right 5 cols: Submit New Certification Form */}
        <section className="space-y-4 rounded-2xl bg-secondary-container p-6 xl:col-span-5">
          <div>
            <span className="text-xs font-semibold tracking-wider text-on-secondary-fixed-variant">
              Submit Certification
            </span>
            <h2 className="text-lg font-bold text-on-secondary-fixed">Nộp hồ sơ chứng nhận mới</h2>
            <p className="mt-1 text-xs leading-relaxed text-on-secondary-fixed-variant">
              Hồ sơ chứng nhận sau khi gửi sẽ chuyển tới hàng đợi thẩm định của Staff.
            </p>
          </div>

          <div className="space-y-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="cert-type"
                className="block text-xs font-semibold text-on-secondary-fixed"
              >
                Loại chứng nhận
              </label>
              <select
                id="cert-type"
                value={certType}
                onChange={(event) => setCertType(event.target.value as CoopCertificationType)}
                className="w-full rounded-xl border-0 bg-surface-container-lowest px-4 py-2.5 text-sm font-medium text-on-surface focus:outline-none focus:ring-2 focus:ring-on-primary-fixed"
              >
                {COOP_CERTIFICATION_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="cert-code"
                className="block text-xs font-semibold text-on-secondary-fixed"
              >
                Số hiệu giấy chứng nhận
              </label>
              <input
                id="cert-code"
                type="text"
                value={certCode}
                onChange={(event) => setCertCode(event.target.value)}
                placeholder="VD: GGAP-DT-2026-210"
                className="font-mono-tech w-full rounded-xl border-0 bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-on-primary-fixed"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="cert-expiry"
                className="block text-xs font-semibold text-on-secondary-fixed"
              >
                Ngày hết hạn hiệu lực
              </label>
              <input
                id="cert-expiry"
                type="text"
                value={certExpiresAt}
                onChange={(event) => setCertExpiresAt(event.target.value)}
                placeholder="DD/MM/YYYY — VD: 30/12/2028"
                className="w-full rounded-xl border-0 bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-on-primary-fixed"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="cert-url"
                className="block text-xs font-semibold text-on-secondary-fixed"
              >
                Link tài liệu minh chứng (PDF / ảnh scan)
              </label>
              <input
                id="cert-url"
                type="url"
                value={certEvidenceUrl}
                onChange={(event) => setCertEvidenceUrl(event.target.value)}
                placeholder="https://agritrace.vn/docs/..."
                className="w-full rounded-xl border-0 bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-on-primary-fixed"
              />
            </div>

            <button
              type="button"
              onClick={handleSubmitCertification}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-3 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Gửi hồ sơ thẩm định</span>
            </button>
          </div>
        </section>
      </div>

      {/* Bottom Full-Width Certification Status Table */}
      <section className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6">
        <div>
          <span className="text-xs font-semibold tracking-wider text-secondary">
            Certification Ledger
          </span>
          <h2 className="text-lg font-bold text-on-primary-fixed">
            Bảng trạng thái chứng nhận ({certifications.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-outline-variant/40 text-xs font-semibold text-on-surface-variant">
                <th className="pb-3 pr-4">Loại chứng nhận</th>
                <th className="pb-3 pr-4">Số hiệu</th>
                <th className="pb-3 pr-4">Ngày cấp</th>
                <th className="pb-3 pr-4">Ngày hết hạn</th>
                <th className="pb-3 pr-4">Minh chứng</th>
                <th className="pb-3 text-right">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {certifications.map((cert) => {
                const badgeClass =
                  cert.status === 'Approved'
                    ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                    : cert.status === 'ExpiringSoon'
                      ? 'bg-ocop-honey text-ocop-amber'
                      : cert.status === 'Rejected' || cert.status === 'Expired'
                        ? 'bg-error-container text-error'
                        : 'bg-surface-container text-on-surface-variant'
                const label =
                  cert.status === 'Approved'
                    ? 'Đã phê duyệt'
                    : cert.status === 'ExpiringSoon'
                      ? `Sắp hết hạn (${cert.daysRemaining} ngày)`
                      : cert.status === 'Pending'
                        ? 'Chờ thẩm định'
                        : cert.status

                return (
                  <tr key={cert.id} className="hover:bg-surface-container-low/50">
                    <td className="py-3.5 pr-4 font-bold text-on-primary-fixed">{cert.type}</td>
                    <td className="font-mono-tech py-3.5 pr-4 text-xs font-semibold text-on-surface">
                      {cert.code}
                    </td>
                    <td className="font-mono-tech py-3.5 pr-4 text-xs text-on-surface-variant">
                      {cert.issuedAt}
                    </td>
                    <td className="font-mono-tech py-3.5 pr-4 text-xs font-semibold text-on-surface">
                      {cert.expiresAt}
                    </td>
                    <td className="py-3.5 pr-4">
                      <a
                        href={cert.evidenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-tertiary hover:underline"
                      >
                        <span>Xem hồ sơ</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </td>
                    <td className="py-3.5 text-right">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${badgeClass}`}>
                        {label}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-on-primary-fixed px-5 py-3 text-sm font-medium text-surface-container-lowest shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-tertiary-fixed" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </CooperativePortalShell>
  )
}
