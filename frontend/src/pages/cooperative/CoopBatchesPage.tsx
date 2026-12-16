import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Lock,
  LockOpen,
  Pencil,
  Plus,
  Printer,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sprout,
  Timer,
  X,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { Link } from 'react-router-dom'
import { CooperativePortalShell } from '../../components/cooperative/CooperativePortalShell'
import { COOP_LOG_ACTIVITY_OPTIONS } from '../../data/cooperativeData'
import { useCoopBatches } from '../../hooks/useCooperativePortal'
import type { CoopLogActivityType } from '../../types/cooperative'

export function CoopBatchesPage() {
  const {
    isLoading,
    isLoadingLogs,
    isBusy,
    errorMessage,
    products,
    batches,
    selectedBatch,
    isCreateModalOpen,
    isHarvestModalOpen,
    isQrModalOpen,
    newBatchProductId,
    newBatchCode,
    newBatchPlantingDate,
    newBatchParcel,
    logActivityType,
    logMaterial,
    logQuarantineDays,
    logNote,
    editingLogId,
    editLogMaterial,
    editLogQuarantineDays,
    editLogNote,
    harvestActualQty,
    harvestUnitPrice,
    harvestExpiryDate,
    toastMessage,
    setSelectedBatchId,
    setIsCreateModalOpen,
    setIsHarvestModalOpen,
    setIsQrModalOpen,
    setNewBatchProductId,
    setNewBatchCode,
    setNewBatchPlantingDate,
    setNewBatchParcel,
    setLogActivityType,
    setLogMaterial,
    setLogQuarantineDays,
    setLogNote,
    setEditLogMaterial,
    setEditLogQuarantineDays,
    setEditLogNote,
    setHarvestActualQty,
    setHarvestUnitPrice,
    setHarvestExpiryDate,
    openEditLogModal,
    closeEditLogModal,
    handleSaveEditedLog,
    handleCreateBatch,
    handleAddLog,
    handleLockLogs,
    handleHarvestBatch,
    handleConfirmHarvest,
    showToast,
    reload,
  } = useCoopBatches()

  const unlockedLogCount = selectedBatch
    ? selectedBatch.logs.filter((entry) => !entry.isLocked).length
    : 0
  const traceToken = selectedBatch?.qrSignedPayload ?? selectedBatch?.batchCode ?? ''
  const qrUrl =
    selectedBatch && typeof window !== 'undefined'
      ? `${window.location.origin}/trace/${encodeURIComponent(traceToken)}`
      : `https://agritrace.vn/trace/${encodeURIComponent(traceToken)}`

  const maxLogSequence = selectedBatch
    ? selectedBatch.logs.reduce((max, entry) => Math.max(max, entry.sequenceNo), 0)
    : 0

  return (
    <CooperativePortalShell
      pageTitle="Quản lý Lô, Nhật ký & Tem QR"
      pageSubtitle="Tạo lô canh tác mới, ghi & chốt nhật ký bất biến, theo dõi đếm ngược ngày cách ly PHI và in tem QR."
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

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="space-y-3 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-4 xl:col-span-4">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="h-24 animate-pulse rounded-2xl bg-surface-container-low" />
            ))}
          </div>
          <div className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6 xl:col-span-8">
            <div className="h-20 animate-pulse rounded-xl bg-surface-container-low" />
            <div className="h-44 animate-pulse rounded-xl bg-surface-container-low" />
          </div>
        </div>
      ) : batches.length === 0 ? (
        <section className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary-container text-tertiary">
            <Sprout className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-on-primary-fixed">
              Chưa có lô canh tác nào
            </h2>
            <p className="text-sm text-on-surface-variant">
              Bấm nút dấu cộng góc dưới bên phải để khởi tạo lô canh tác mới và bắt đầu ghi nhật ký.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="mt-2 inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tạo lô canh tác đầu tiên</span>
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
          {/* Left 4 cols: Batch Selector List */}
          <aside className="space-y-3 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-4 xl:col-span-4">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold uppercase tracking-wider text-secondary">
                Danh sách lô ({batches.length})
              </span>
            </div>

            <div className="max-h-[70vh] space-y-2.5 overflow-y-auto pr-1">
              {batches.map((batch) => {
                const isSelected = batch.id === selectedBatch?.id
                const phiBlocked = batch.status === 'Growing' && batch.phiDaysRemaining > 0

                return (
                  <button
                    key={batch.id}
                    type="button"
                    onClick={() => setSelectedBatchId(batch.id)}
                    className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                      isSelected
                        ? 'border-on-primary-fixed bg-secondary-container/55'
                        : 'border-outline-variant/40 bg-surface-container-low/60 hover:border-outline-variant'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-xs font-extrabold text-on-primary-fixed">
                        {batch.batchCode}
                      </span>
                      {batch.status === 'Harvested' ? (
                        <span className="rounded-full bg-tertiary-fixed px-2.5 py-0.5 text-[11px] font-bold text-on-tertiary-fixed">
                          Harvested
                        </span>
                      ) : batch.status === 'Recall' ? (
                        <span className="rounded-full bg-error-container px-2.5 py-0.5 text-[11px] font-bold text-error">
                          Recalled
                        </span>
                      ) : phiBlocked ? (
                        <span className="rounded-full bg-error-container px-2.5 py-0.5 text-[11px] font-bold text-error">
                          Còn {batch.phiDaysRemaining}d PHI
                        </span>
                      ) : (
                        <span className="rounded-full bg-surface-container-lowest px-2.5 py-0.5 text-[11px] font-bold text-tertiary">
                          Growing
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-sm font-bold text-on-primary-fixed">
                      {batch.productName}
                    </p>
                    <p className="mt-0.5 text-xs text-on-surface-variant">{batch.parcelLabel}</p>

                    <div className="mt-3 flex items-center justify-between text-[11px] text-on-surface-variant">
                      <span>Trồng {batch.plantedAt}</span>
                      <span className="font-mono-tech">
                        {batch.status === 'Harvested'
                          ? `Còn ${batch.availableQuantityKg} / ${batch.initialQuantityKg}`
                          : 'Đang canh tác'}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </aside>

          {/* Right 8 cols: Active Batch Details, PHI Countdown, Log Entry & QR */}
          {selectedBatch && (
            <section className="space-y-5 xl:col-span-8">
              {/* Batch Header + PHI Countdown + Actions (Frameless) */}
              <div className="space-y-5">
                <div className="flex flex-col justify-between gap-4 border-b border-outline-variant/40 pb-4 sm:flex-row sm:items-start">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tech rounded-lg bg-on-primary-fixed px-2.5 py-1 text-xs font-bold text-surface-container-lowest">
                        {selectedBatch.batchCode}
                      </span>
                      <span className="text-xs font-semibold text-on-surface-variant">
                        {selectedBatch.parcelLabel}
                      </span>
                    </div>
                    <h2 className="text-xl font-extrabold text-on-primary-fixed">
                      {selectedBatch.productName}
                    </h2>
                    <p className="text-xs text-on-surface-variant">
                      Trồng {selectedBatch.plantedAt}
                      <span className="mx-1.5 text-outline-variant">|</span>
                      {selectedBatch.status === 'Harvested'
                        ? `Còn ${selectedBatch.availableQuantityKg} / ${selectedBatch.initialQuantityKg}`
                        : 'Đang canh tác (Growing)'}
                    </p>
                  </div>

                  {/* Action Buttons: Lock Logs / Harvest / Print QR */}
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedBatch.status === 'Growing' && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleLockLogs()}
                          className="inline-flex items-center gap-1.5 rounded-full border border-on-primary-fixed bg-surface-container-lowest px-4 py-2 text-xs font-bold text-on-primary-fixed transition-colors hover:bg-on-primary-fixed hover:text-surface-container-lowest disabled:opacity-60"
                        >
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            Chốt nhật ký {unlockedLogCount > 0 ? `(${unlockedLogCount})` : ''}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={handleHarvestBatch}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-5 py-2 text-xs font-bold tracking-wide transition-colors disabled:opacity-60 ${
                            selectedBatch.phiDaysRemaining > 0
                              ? 'border-error/40 bg-error-container/60 text-error'
                              : 'border-on-primary-fixed bg-on-primary-fixed text-surface-container-lowest hover:bg-surface-container-lowest hover:text-on-primary-fixed'
                          }`}
                        >
                          <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Thu hoạch &amp; Cấp QR</span>
                        </button>
                      </>
                    )}

                    {(selectedBatch.status === 'Harvested' || selectedBatch.status === 'Recall') && (
                      <button
                        type="button"
                        onClick={() => setIsQrModalOpen(true)}
                        className="inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
                      >
                        <QrCode className="h-4 w-4" aria-hidden="true" />
                        <span>Xem &amp; In tem QR</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* PHI Countdown Banner */}
                {selectedBatch.status === 'Growing' ? (
                  selectedBatch.phiDaysRemaining > 0 ? (
                    <div className="flex flex-col justify-between gap-3 rounded-2xl border border-error/30 bg-error-container/50 p-4 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-3">
                        <Timer className="mt-0.5 h-5 w-5 shrink-0 text-error" aria-hidden="true" />
                        <div>
                          <p className="text-sm font-bold text-error">
                            Đếm ngược cách ly PHI: còn {selectedBatch.phiDaysRemaining} ngày
                          </p>
                          <p className="text-xs text-on-surface-variant">
                            Mốc thu hoạch an toàn: <strong>{selectedBatch.safeHarvestDate}</strong>.
                            Lô hàng không thể thu hoạch trước mốc này để đảm bảo an toàn dư lượng.
                          </p>
                        </div>
                      </div>
                      <span className="font-mono-tech shrink-0 rounded-full bg-error px-3.5 py-1 text-xs font-bold text-surface-container-lowest">
                        -{selectedBatch.phiDaysRemaining} ngày
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col justify-between gap-3 rounded-2xl bg-secondary-container p-4 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-3">
                        <ShieldCheck
                          className="mt-0.5 h-5 w-5 shrink-0 text-tertiary"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-sm font-bold text-on-secondary-fixed">
                            Đạt chuẩn cách ly PHI (0 ngày còn lại)
                          </p>
                          <p className="text-xs text-on-secondary-fixed-variant">
                            Mốc an toàn: {selectedBatch.safeHarvestDate}.{' '}
                            {selectedBatch.logs.length === 0
                              ? 'Hãy ghi ít nhất 1 bước nhật ký canh tác và chốt khóa trước khi thu hoạch.'
                              : unlockedLogCount > 0
                                ? `Hãy bấm "Chốt nhật ký (${unlockedLogCount})" rồi bấm "Thu hoạch & Cấp QR".`
                                : 'Toàn bộ nhật ký đã khóa — sẵn sàng thu hoạch & phát hành tem QR.'}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-tertiary-fixed px-3 py-1 text-xs font-bold text-on-tertiary-fixed">
                        PHI Safe
                      </span>
                    </div>
                  )
                ) : selectedBatch.status === 'Recall' ? (
                  <div className="flex flex-col justify-between gap-3 rounded-2xl border border-error/40 bg-error-container/60 p-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-error" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-bold text-error">Lô hàng đang bị Thu hồi khẩn cấp</p>
                        <p className="text-xs text-on-surface-variant">
                          {selectedBatch.recallReason ?? 'Lô đã bị tạm khóa bán và bật cảnh báo đỏ trên trang QR.'}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/trace/${encodeURIComponent(traceToken)}`}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-error hover:underline"
                    >
                      <span>Xem cảnh báo QR</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                ) : (
                  <div className="flex flex-col justify-between gap-3 rounded-2xl bg-secondary-container p-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <QrCode className="h-5 w-5 shrink-0 text-tertiary" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-bold text-on-secondary-fixed">
                          Đã thu hoạch {selectedBatch.harvestDate ?? '—'} · HSD{' '}
                          {selectedBatch.expiryDate ?? '—'}
                        </p>
                        <p className="text-xs text-on-secondary-fixed-variant">
                          Tem QR đã được phát hành và sẵn sàng in dán thùng.
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/trace/${encodeURIComponent(traceToken)}`}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-tertiary hover:underline"
                    >
                      <span>Mở QR code</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                )}

                {/* Add Farming Log Form (Only for Growing Batches) */}
                {selectedBatch.status === 'Growing' && (
                  <div className="space-y-3.5 rounded-2xl border border-outline-variant/40 bg-surface-container-low/75 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-on-primary-fixed">
                        Ghi nhật ký canh tác mới (Khai báo thuốc &amp; QuarantineDays)
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                      <div className="space-y-1 sm:col-span-5">
                        <label className="block text-xs font-semibold text-on-surface-variant">
                          Công đoạn canh tác
                        </label>
                        <select
                          value={logActivityType}
                          onChange={(event) =>
                            setLogActivityType(event.target.value as CoopLogActivityType)
                          }
                          className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-lowest px-3.5 py-2.5 text-xs font-semibold text-on-surface focus:border-on-primary-fixed focus:outline-none"
                        >
                          {COOP_LOG_ACTIVITY_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1 sm:col-span-4">
                        <label className="block text-xs font-semibold text-on-surface-variant">
                          Vật tư / Chế phẩm sử dụng
                        </label>
                        <input
                          type="text"
                          value={logMaterial}
                          onChange={(event) => setLogMaterial(event.target.value)}
                          placeholder="VD: Chế phẩm sinh học Neem..."
                          className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-lowest px-3.5 py-2.5 text-xs text-on-surface placeholder:text-outline focus:border-on-primary-fixed focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1 sm:col-span-3">
                        <label className="block text-xs font-semibold text-on-surface-variant">
                          Cách ly PHI (ngày)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={60}
                          value={logQuarantineDays}
                          onChange={(event) => setLogQuarantineDays(event.target.value)}
                          className="font-mono-tech w-full rounded-xl border border-outline-variant/60 bg-surface-container-lowest px-3.5 py-2.5 text-xs font-bold text-on-surface focus:border-on-primary-fixed focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-9">
                        <input
                          type="text"
                          value={logNote}
                          onChange={(event) => setLogNote(event.target.value)}
                          placeholder="Ghi chú kỹ thuật (liều lượng, thời tiết, người thực hiện)..."
                          className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-lowest px-3.5 py-2.5 text-xs text-on-surface placeholder:text-outline focus:border-on-primary-fixed focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleAddLog()}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-4 py-2.5 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:opacity-60"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isBusy ? 'Đang ghi...' : 'Ghi nhật ký'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Farming Log Timeline List (Frameless) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold tracking-wider text-secondary">
                      Farming Log
                    </span>
                    <h3 className="text-lg font-bold text-on-primary-fixed">Nhật ký canh tác</h3>
                  </div>
                  {unlockedLogCount > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-ocop-honey px-3 py-1 text-xs font-bold text-ocop-amber">
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      {unlockedLogCount} bước chưa chốt khóa
                    </span>
                  )}
                </div>

                {isLoadingLogs ? (
                  <div className="space-y-3">
                    {[1, 2].map((idx) => (
                      <div key={idx} className="h-20 animate-pulse rounded-2xl bg-surface-container-low" />
                    ))}
                  </div>
                ) : selectedBatch.logs.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-outline-variant/60 p-8 text-center text-xs text-on-surface-variant">
                    Lô này chưa có bước nhật ký nào. Hãy ghi bước canh tác đầu tiên ở khung phía trên.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedBatch.logs.map((entry) => {
                      const canEditThisDraft =
                        !entry.isLocked &&
                        selectedBatch.status === 'Growing' &&
                        entry.sequenceNo === maxLogSequence

                      return (
                        <article
                          key={entry.id}
                          className="flex flex-col justify-between gap-3 rounded-2xl border border-outline-variant/45 bg-surface-container-lowest p-4 sm:flex-row sm:items-center"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono-tech rounded-md bg-on-primary-fixed px-2 py-0.5 text-xs font-bold text-surface-container-lowest">
                                #0{entry.sequenceNo}
                              </span>
                              <span className="font-mono-tech text-xs text-on-surface-variant">
                                {entry.occurredAt}
                              </span>
                              {entry.quarantineDays > 0 && (
                                <span className="rounded-full bg-error-container px-2.5 py-0.5 text-[11px] font-bold text-error">
                                  Cách ly {entry.quarantineDays} ngày
                                </span>
                              )}
                            </div>
                            <h4 className="text-sm font-bold text-on-primary-fixed">
                              {entry.activityLabel} — {entry.materialName}
                            </h4>
                            <p className="text-xs text-on-surface-variant">{entry.note}</p>
                          </div>

                          <div className="shrink-0">
                            {entry.isLocked ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-tertiary-fixed/75 px-3 py-1 text-xs font-bold text-on-tertiary-fixed">
                                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Đã khóa bất biến</span>
                              </span>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-lowest px-3 py-1 text-xs font-semibold text-on-surface-variant">
                                  <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Bản nháp</span>
                                </span>
                                {canEditThisDraft && (
                                  <button
                                    type="button"
                                    onClick={() => openEditLogModal(entry.id)}
                                    className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1 text-xs font-bold text-on-primary-fixed transition-colors hover:border-on-primary-fixed hover:bg-on-primary-fixed hover:text-surface-container-lowest"
                                  >
                                    <Pencil className="h-3 w-3" aria-hidden="true" />
                                    <span>Sửa</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </article>
                      )
                    })}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Create New Growing Batch Modal */}
      {isCreateModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-batch-modal-title"
          onClick={() => setIsCreateModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-primary-fixed/55 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md space-y-5 rounded-3xl bg-surface-container-lowest p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="create-batch-modal-title"
                className="text-lg font-extrabold text-on-primary-fixed"
              >
                Tạo lô canh tác mới
              </h2>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                aria-label="Đóng"
                className="p-1 text-on-surface-variant hover:text-on-primary-fixed"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-on-surface-variant">
                  Chọn sản phẩm nông sản
                </label>
                <select
                  value={newBatchProductId}
                  onChange={(event) => setNewBatchProductId(event.target.value)}
                  className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm font-medium text-on-surface focus:border-on-primary-fixed focus:outline-none"
                >
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-on-surface-variant">
                    Mã lô (BatchCode)
                  </label>
                  <input
                    type="text"
                    value={newBatchCode}
                    onChange={(event) => setNewBatchCode(event.target.value)}
                    placeholder={`VD: DT-XOAI-0${batches.length + 1}`}
                    className="font-mono-tech w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm uppercase text-on-surface placeholder:normal-case placeholder:text-outline focus:border-on-primary-fixed focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-on-surface-variant">
                    Ngày gieo trồng
                  </label>
                  <input
                    type="date"
                    value={newBatchPlantingDate}
                    onChange={(event) => setNewBatchPlantingDate(event.target.value)}
                    className="font-mono-tech w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-on-surface-variant">
                  Ghi chú khu vườn / Phân lô canh tác (tùy chọn)
                </label>
                <input
                  type="text"
                  value={newBatchParcel}
                  onChange={(event) => setNewBatchParcel(event.target.value)}
                  placeholder="VD: Khu vườn D1 — 1.0 ha"
                  className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="rounded-full border border-outline-variant px-5 py-2.5 text-xs font-bold text-on-primary-fixed"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={isBusy || products.length === 0}
                onClick={() => void handleCreateBatch()}
                className="rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:opacity-60"
              >
                {isBusy ? 'Đang tạo...' : 'Khởi tạo lô'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Unlocked Draft Log Modal */}
      {editingLogId && selectedBatch && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-log-modal-title"
          onClick={closeEditLogModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-primary-fixed/55 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md space-y-5 rounded-3xl bg-surface-container-lowest p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="edit-log-modal-title"
                className="text-lg font-extrabold text-on-primary-fixed"
              >
                Chỉnh sửa bản nháp nhật ký
              </h2>
              <button
                type="button"
                onClick={closeEditLogModal}
                aria-label="Đóng"
                className="p-1 text-on-surface-variant hover:text-on-primary-fixed"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-on-surface-variant">
                  Vật tư / Chế phẩm sử dụng
                </label>
                <input
                  type="text"
                  value={editLogMaterial}
                  onChange={(event) => setEditLogMaterial(event.target.value)}
                  className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-on-surface-variant">
                  Số ngày cách ly PHI
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={editLogQuarantineDays}
                  onChange={(event) => setEditLogQuarantineDays(event.target.value)}
                  className="font-mono-tech w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm font-bold text-on-surface focus:border-on-primary-fixed focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-on-surface-variant">
                  Ghi chú kỹ thuật
                </label>
                <textarea
                  rows={3}
                  value={editLogNote}
                  onChange={(event) => setEditLogNote(event.target.value)}
                  className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={closeEditLogModal}
                className="rounded-full border border-outline-variant px-5 py-2.5 text-xs font-bold text-on-primary-fixed"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleSaveEditedLog()}
                className="rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:opacity-60"
              >
                {isBusy ? 'Đang lưu...' : 'Lưu bản nháp'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Harvest Modal (ActualQuantity, UnitPrice, ExpiryDate) */}
      {isHarvestModalOpen && selectedBatch && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="harvest-batch-modal-title"
          onClick={() => setIsHarvestModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-primary-fixed/55 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md space-y-5 rounded-3xl bg-surface-container-lowest p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2
                  id="harvest-batch-modal-title"
                  className="text-lg font-extrabold text-on-primary-fixed"
                >
                  Xác nhận Thu hoạch &amp; Cấp QR
                </h2>
                <p className="mt-0.5 text-xs text-on-surface-variant">
                  Lô <span className="font-mono-tech font-bold">{selectedBatch.batchCode}</span> ·{' '}
                  {selectedBatch.productName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsHarvestModalOpen(false)}
                aria-label="Đóng"
                className="p-1 text-on-surface-variant hover:text-on-primary-fixed"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-on-surface-variant">
                    Sản lượng thực tế
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={harvestActualQty}
                    onChange={(event) => setHarvestActualQty(event.target.value)}
                    className="font-mono-tech w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm font-bold text-on-surface focus:border-on-primary-fixed focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-on-surface-variant">
                    Đơn giá bán lô (VNĐ)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    value={harvestUnitPrice}
                    onChange={(event) => setHarvestUnitPrice(event.target.value)}
                    className="font-mono-tech w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm font-bold text-on-surface focus:border-on-primary-fixed focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-on-surface-variant">
                  Hạn sử dụng lô (HSD)
                </label>
                <input
                  type="date"
                  value={harvestExpiryDate}
                  onChange={(event) => setHarvestExpiryDate(event.target.value)}
                  className="font-mono-tech w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:outline-none"
                />
              </div>

              <div className="rounded-2xl bg-secondary-container px-4 py-3 text-xs text-on-secondary-fixed">
                Sau khi xác nhận, lô chuyển sang trạng thái <strong>Harvested</strong>, mở bán trên
                sàn và tự động sinh tem QR truy xuất nguồn gốc.
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsHarvestModalOpen(false)}
                className="rounded-full border border-outline-variant px-5 py-2.5 text-xs font-bold text-on-primary-fixed"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleConfirmHarvest()}
                className="rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:opacity-60"
              >
                {isBusy ? 'Đang phát hành...' : 'Xác nhận thu hoạch'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View & Print QR Stamp Modal */}
      {isQrModalOpen && selectedBatch && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="print-qr-modal-title"
          onClick={() => setIsQrModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-primary-fixed/55 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-sm space-y-5 rounded-3xl bg-surface-container-lowest p-6 text-center shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="print-qr-modal-title" className="text-lg font-extrabold text-on-primary-fixed">
                Tem QR Lô {selectedBatch.batchCode}
              </h2>
              <button
                type="button"
                onClick={() => setIsQrModalOpen(false)}
                aria-label="Đóng"
                className="p-1 text-on-surface-variant hover:text-on-primary-fixed"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mx-auto inline-flex flex-col items-center gap-3 rounded-2xl border border-outline-variant/50 bg-surface-container-low p-6">
              <QRCodeSVG
                value={qrUrl}
                size={180}
                fgColor="#1b1c1b"
                bgColor="transparent"
                level="M"
                title={`Tem QR lô ${selectedBatch.batchCode}`}
              />
              <div className="space-y-0.5">
                <p className="font-mono-tech text-sm font-extrabold text-on-primary-fixed">
                  {selectedBatch.batchCode}
                </p>
                <p className="text-xs text-on-surface-variant">{selectedBatch.productName}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  showToast(`Đang gửi lệnh in tem QR cho lô ${selectedBatch.batchCode}...`)
                  window.print()
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-3 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>In QR code</span>
              </button>
              <Link
                to={`/trace/${encodeURIComponent(traceToken)}`}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-outline-variant py-2.5 text-xs font-bold text-on-primary-fixed transition-colors hover:border-on-primary-fixed"
              >
                <span>Xem chi tiết</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Floating Circular "+" Action Button (Expands on Hover to Show "Tạo mới") */}
      <button
        type="button"
        onClick={() => setIsCreateModalOpen(true)}
        aria-label="Tạo lô canh tác mới"
        className="group fixed bottom-6 right-6 z-40 flex h-14 min-w-14 items-center justify-center rounded-full border border-on-primary-fixed bg-on-primary-fixed px-4 text-surface-container-lowest shadow-lg transition-all duration-300 hover:bg-surface-container-lowest hover:px-5 hover:text-on-primary-fixed active:scale-95"
      >
        <Plus className="h-6 w-6 shrink-0" aria-hidden="true" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap text-xs font-bold tracking-wide opacity-0 transition-all duration-300 group-hover:ml-2 group-hover:max-w-[84px] group-hover:opacity-100">
          Tạo mới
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
