import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Plus,
  RefreshCw,
  Save,
  X,
} from 'lucide-react'
import { CooperativePortalShell } from '../../components/cooperative/CooperativePortalShell'
import { useCoopProfile } from '../../hooks/useCooperativePortal'

export function CoopProfilePage() {
  const {
    isLoading,
    errorMessage,
    isSubmittingProfile,
    isRegisteringNewCoop,
    isSubmittingCert,
    cooperatives,
    selectedCoop,
    selectedCoopId,
    isRegisterModalOpen,
    provinces,
    certCatalog,
    coopName,
    coopTaxCode,
    coopProvinceId,
    coopAddress,
    newCoopName,
    newCoopTaxCode,
    newCoopProvinceId,
    newCoopAddress,
    certifications,
    certTypeId,
    certCode,
    certIssuedAt,
    certExpiresAt,
    certEvidenceUrl,
    toastMessage,
    setCoopName,
    setCoopProvinceId,
    setCoopAddress,
    setNewCoopName,
    setNewCoopTaxCode,
    setNewCoopProvinceId,
    setNewCoopAddress,
    setCertTypeId,
    setCertCode,
    setCertIssuedAt,
    setCertExpiresAt,
    setCertEvidenceUrl,
    handleSelectCoop,
    openRegisterModal,
    closeRegisterModal,
    handleSaveProfile,
    handleRegisterNewCoop,
    handleSubmitCertification,
    reload,
  } = useCoopProfile()

  return (
    <CooperativePortalShell
      pageTitle="Hồ sơ HTX & Chứng nhận"
      pageSubtitle="Đăng ký hoặc cập nhật thông tin pháp lý Hợp tác xã và nộp hồ sơ chứng nhận OCOP, VietGAP, GlobalGAP, Hữu cơ."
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

      {/* Cooperative Switcher (when account manages multiple HTX) */}
      {cooperatives.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
              Hợp tác xã đang quản lý ({cooperatives.length}):
            </span>
            <select
              aria-label="Chọn Hợp tác xã đang chỉnh sửa"
              value={selectedCoopId}
              onChange={(event) => {
                if (event.target.value) handleSelectCoop(event.target.value)
              }}
              className="rounded-xl border border-outline-variant/60 bg-surface-container-low px-3.5 py-2 text-xs font-bold text-on-primary-fixed focus:border-on-primary-fixed focus:outline-none"
            >
              {cooperatives.map((coop) => (
                <option key={coop.id} value={coop.id}>
                  {coop.name} (MST: {coop.taxCode})
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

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
          </div>

          {selectedCoop?.rejectionReason && (
            <div className="rounded-xl border border-error/30 bg-error-container/50 p-3.5 text-xs text-error">
              <strong>Lý do từ chối hồ sơ HTX:</strong> {selectedCoop.rejectionReason}
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[1, 2, 3, 4].map((idx) => (
                <div key={idx} className="h-12 animate-pulse rounded-xl bg-surface-container-low" />
              ))}
            </div>
          ) : !selectedCoop ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-outline-variant/60 px-6 py-10 text-center">
              <p className="text-sm font-bold text-on-primary-fixed">
                Tài khoản chưa có hồ sơ Hợp tác xã nào
              </p>
              <p className="max-w-sm text-xs text-on-surface-variant">
                Đăng ký hồ sơ Hợp tác xã để được thẩm định, nộp chứng nhận đạt chuẩn và mở bán nông
                sản trên sàn.
              </p>
              <button
                type="button"
                onClick={openRegisterModal}
                className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Đăng ký Hợp tác xã ngay</span>
              </button>
            </div>
          ) : (
            <>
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
                    value={coopName}
                    onChange={(event) => setCoopName(event.target.value)}
                    placeholder="VD: HTX Xoài Cao Lãnh Đồng Tháp"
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
                    value={coopTaxCode}
                    disabled
                    className="font-mono-tech w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none disabled:cursor-not-allowed disabled:opacity-65"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="coop-province"
                    className="block text-xs font-semibold text-on-surface-variant"
                  >
                    Tỉnh / Thành phố
                  </label>
                  <select
                    id="coop-province"
                    value={coopProvinceId}
                    onChange={(event) => setCoopProvinceId(Number(event.target.value))}
                    className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                  >
                    {provinces.map((province) => (
                      <option key={province.id} value={province.id}>
                        {province.name}
                      </option>
                    ))}
                  </select>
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
                    value={coopAddress}
                    onChange={(event) => setCoopAddress(event.target.value)}
                    placeholder="VD: Mỹ Xương, Cao Lãnh, Đồng Tháp"
                    className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  disabled={isSubmittingProfile}
                  onClick={() => void handleSaveProfile()}
                  className="inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:opacity-60"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>{isSubmittingProfile ? 'Đang lưu...' : 'Lưu hồ sơ HTX'}</span>
                </button>
              </div>
            </>
          )}
        </section>

        {/* Right 5 cols: Submit New Certification Form */}
        <section className="space-y-4 rounded-2xl bg-secondary-container p-6 xl:col-span-5">
          <div>
            <span className="text-xs font-semibold tracking-wider text-on-secondary-fixed-variant">
              Submit Certification
            </span>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-on-secondary-fixed">Nộp hồ sơ chứng nhận mới</h2>
              <span className="group relative inline-flex shrink-0 items-center">
                <button
                  type="button"
                  aria-label="Thông tin quy trình thẩm định chứng nhận"
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-on-secondary-fixed/30 bg-surface-container-lowest/90 text-[11px] font-bold text-on-secondary-fixed transition-colors hover:border-on-primary-fixed hover:text-on-primary-fixed focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
                >
                  ?
                </button>
                <span
                  role="tooltip"
                  className="pointer-events-none invisible absolute right-0 top-full z-40 mt-2 w-64 rounded-xl bg-on-primary-fixed px-3.5 py-2.5 text-left text-xs font-normal leading-relaxed text-surface-container-lowest opacity-0 shadow-lg transition-opacity duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
                >
                  Hồ sơ chứng nhận sau khi gửi sẽ chuyển tới hàng đợi thẩm định của Staff.
                </span>
              </span>
            </div>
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
                value={certTypeId}
                onChange={(event) => setCertTypeId(Number(event.target.value))}
                className="w-full rounded-xl border-0 bg-surface-container-lowest px-4 py-2.5 text-sm font-medium text-on-surface focus:outline-none focus:ring-2 focus:ring-on-primary-fixed"
              >
                {certCatalog.map((cert) => (
                  <option key={cert.id} value={cert.id}>
                    {cert.name}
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

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="cert-issued"
                  className="block text-xs font-semibold text-on-secondary-fixed"
                >
                  Ngày cấp
                </label>
                <input
                  id="cert-issued"
                  type="date"
                  value={certIssuedAt}
                  onChange={(event) => setCertIssuedAt(event.target.value)}
                  className="font-mono-tech w-full rounded-xl border-0 bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-on-primary-fixed"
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
                  type="date"
                  value={certExpiresAt}
                  onChange={(event) => setCertExpiresAt(event.target.value)}
                  className="font-mono-tech w-full rounded-xl border-0 bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-on-primary-fixed"
                />
              </div>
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
              disabled={isSubmittingCert || !selectedCoopId}
              onClick={() => void handleSubmitCertification()}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-3 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:opacity-60"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{isSubmittingCert ? 'Đang gửi...' : 'Gửi hồ sơ thẩm định'}</span>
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

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="h-12 animate-pulse rounded-xl bg-surface-container-low" />
            ))}
          </div>
        ) : certifications.length === 0 ? (
          <div className="rounded-xl border border-dashed border-outline-variant/60 p-8 text-center text-xs text-on-surface-variant">
            Hợp tác xã này chưa nộp giấy chứng nhận nào. Hãy điền biểu mẫu bên trên để gửi thẩm định.
          </div>
        ) : (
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
                      ? 'Đã duyệt'
                      : cert.status === 'ExpiringSoon'
                        ? `Sắp hết hạn (${cert.daysRemaining} ngày)`
                        : cert.status === 'Pending'
                          ? 'Chờ thẩm định'
                          : cert.status === 'Rejected'
                            ? 'Bị từ chối'
                            : 'Hết hạn'

                  return (
                    <tr key={cert.id} className="hover:bg-surface-container-low/50">
                      <td className="py-3.5 pr-4">
                        <p className="font-bold text-on-primary-fixed">{cert.type}</p>
                        {cert.rejectionReason && (
                          <p className="mt-0.5 text-xs font-medium text-error">
                            Lý do từ chối: {cert.rejectionReason}
                          </p>
                        )}
                      </td>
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
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${badgeClass}`}
                        >
                          {label}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Register New Cooperative Modal */}
      {isRegisterModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="register-coop-modal-title"
          onClick={closeRegisterModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-primary-fixed/55 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-lg space-y-5 rounded-3xl bg-surface-container-lowest p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2
                  id="register-coop-modal-title"
                  className="text-lg font-extrabold text-on-primary-fixed"
                >
                  Đăng ký Hợp tác xã mới
                </h2>
                <p className="mt-0.5 text-xs text-on-surface-variant">
                  Hồ sơ sau khi đăng ký sẽ chuyển sang trạng thái chờ Staff thẩm định.
                </p>
              </div>
              <button
                type="button"
                onClick={closeRegisterModal}
                aria-label="Đóng hộp thoại"
                className="p-1 text-on-surface-variant hover:text-on-primary-fixed"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="new-coop-name"
                  className="block text-xs font-semibold text-on-surface-variant"
                >
                  Tên Hợp tác xã
                </label>
                <input
                  id="new-coop-name"
                  type="text"
                  value={newCoopName}
                  onChange={(event) => setNewCoopName(event.target.value)}
                  placeholder="VD: HTX Xoài Cát Chu Cao Lãnh"
                  className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="new-coop-tax"
                    className="block text-xs font-semibold text-on-surface-variant"
                  >
                    Mã số thuế (MST)
                  </label>
                  <input
                    id="new-coop-tax"
                    type="text"
                    value={newCoopTaxCode}
                    onChange={(event) => setNewCoopTaxCode(event.target.value)}
                    placeholder="VD: 1400998877"
                    className="font-mono-tech w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="new-coop-province"
                    className="block text-xs font-semibold text-on-surface-variant"
                  >
                    Tỉnh / Thành phố
                  </label>
                  <select
                    id="new-coop-province"
                    value={newCoopProvinceId}
                    onChange={(event) => setNewCoopProvinceId(Number(event.target.value))}
                    className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                  >
                    {provinces.map((province) => (
                      <option key={province.id} value={province.id}>
                        {province.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="new-coop-address"
                  className="block text-xs font-semibold text-on-surface-variant"
                >
                  Địa chỉ vùng trồng &amp; nhà đóng gói
                </label>
                <input
                  id="new-coop-address"
                  type="text"
                  value={newCoopAddress}
                  onChange={(event) => setNewCoopAddress(event.target.value)}
                  placeholder="VD: Xã Mỹ Xương, Huyện Cao Lãnh, Đồng Tháp"
                  className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={closeRegisterModal}
                className="rounded-full border border-outline-variant px-5 py-2.5 text-xs font-bold text-on-primary-fixed transition-colors hover:border-on-primary-fixed"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={isRegisteringNewCoop}
                onClick={() => void handleRegisterNewCoop()}
                className="rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:opacity-60"
              >
                {isRegisteringNewCoop ? 'Đang đăng ký...' : 'Đăng ký HTX'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Circular "+" Action Button (Expands on Hover to Show "Đăng ký mới") */}
      <button
        type="button"
        onClick={openRegisterModal}
        aria-label="Đăng ký Hợp tác xã mới"
        className="group fixed bottom-6 right-6 z-40 flex h-14 min-w-14 items-center justify-center rounded-full border border-on-primary-fixed bg-on-primary-fixed px-4 text-surface-container-lowest shadow-lg transition-all duration-300 hover:bg-surface-container-lowest hover:px-5 hover:text-on-primary-fixed active:scale-95"
      >
        <Plus className="h-6 w-6 shrink-0" aria-hidden="true" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap text-xs font-bold tracking-wide opacity-0 transition-all duration-300 group-hover:ml-2 group-hover:max-w-[110px] group-hover:opacity-100">
          Đăng ký mới
        </span>
      </button>

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-24 right-6 z-50 flex items-center gap-2 rounded-full bg-on-primary-fixed px-5 py-3 text-sm font-medium text-surface-container-lowest shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-tertiary-fixed" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </CooperativePortalShell>
  )
}
