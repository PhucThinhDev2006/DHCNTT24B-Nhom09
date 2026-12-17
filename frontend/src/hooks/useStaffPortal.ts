import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  activateStaffProductApi,
  dismissStaffReportApi,
  getStaffBatchesApi,
  getStaffCertificationsApi,
  getStaffCooperativesApi,
  getStaffReportsApi,
  recallBatchApi,
  resolveStaffReportApi,
  reviewCertificationApi,
  reviewCooperativeApi,
  suspendStaffProductApi,
  type StaffCertificationApiDto,
  type StaffCooperativeApiDto,
  type StaffRecallBatchApiDto,
  type StaffViolationReportApiDto,
} from '../api/staffApi'
import type {
  PendingCertApplication,
  PendingCoopApplication,
  RecallableBatchRecord,
  VerificationDecision,
  ViolationReportRecord,
  ViolationReportStatus,
} from '../types/staff'
import {
  formatApiDate,
  formatApiDateTime,
  normalizeCertificationLabel,
} from '../utils/productImageMapper'

function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message.trim()) return err.message
  return fallback
}

function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError'
}

function normalizeVerificationStatus(raw: string): VerificationDecision {
  if (raw === 'Approved') return 'Approved'
  if (raw === 'Rejected') return 'Rejected'
  return 'Pending'
}

function normalizeReportStatus(raw: string): ViolationReportStatus {
  if (raw === 'Resolved') return 'Resolved'
  if (raw === 'Dismissed') return 'Dismissed'
  return 'Open'
}

function mapCoopApiToRecord(item: StaffCooperativeApiDto): PendingCoopApplication {
  return {
    id: item.id,
    coopCode: `HTX-${item.taxCode.slice(-4)}`,
    name: item.name,
    taxCode: item.taxCode,
    representative: item.ownerDisplayName || 'Chủ nhiệm HTX',
    phone: item.address,
    region: item.regionName,
    province: item.provinceName,
    orchardAreaHa: item.address,
    submittedAt: formatApiDateTime(item.createdAt),
    status: normalizeVerificationStatus(item.status),
    reviewNote: item.rejectionReason ?? undefined,
  }
}

function mapCertApiToRecord(item: StaffCertificationApiDto): PendingCertApplication {
  return {
    id: item.id,
    coopName: item.cooperativeName,
    province: item.provinceName,
    certType: normalizeCertificationLabel(item.certificationName),
    certCode: item.certificateNumber,
    issuedAt: formatApiDate(item.issuedDate),
    expiresAt: formatApiDate(item.expiryDate),
    submittedAt: formatApiDate(item.issuedDate),
    evidenceUrl: item.evidenceUrl,
    status: normalizeVerificationStatus(item.status),
    reviewNote: item.rejectionReason ?? undefined,
  }
}

function mapReportApiToRecord(item: StaffViolationReportApiDto): ViolationReportRecord {
  return {
    id: item.id,
    reportCode: item.reportCode,
    productId: item.productId ?? undefined,
    productName: item.productName,
    batchCode: item.batchCode,
    coopName: item.cooperativeName,
    province: item.provinceName,
    reporterName: item.reporterName,
    reporterRole: item.reporterRole === 'Đã mua' ? 'Đã mua' : 'Người tra cứu QR',
    reasonCategory: 'Phản ánh chất lượng & truy xuất',
    description: item.reason,
    createdAt: formatApiDateTime(item.createdAt),
    status: normalizeReportStatus(item.status),
    isProductSuspended: item.isProductSuspended,
    resolutionNote: item.resolutionNote ?? undefined,
  }
}

function mapRecallBatchApiToRecord(item: StaffRecallBatchApiDto): RecallableBatchRecord {
  const soldQty = Math.max(0, item.initialQuantity - item.availableQuantity)
  return {
    batchId: item.batchId,
    batchCode: item.batchCode,
    productName: item.productName,
    unit: item.unit,
    coopName: item.cooperativeName,
    region: item.regionName,
    province: item.provinceName,
    harvestDate: formatApiDate(item.harvestedAt),
    expiryDate: formatApiDate(item.expiryDate),
    totalQuantityKg: item.initialQuantity,
    soldQuantityKg: soldQty,
    isRecalled: item.isRecalled,
    recallReason: item.recallReason ?? undefined,
    affectedOrders: item.affectedOrders.map((o) => ({
      orderCode: o.orderCode,
      customerName: o.customerName,
      customerPhone: o.customerEmail || 'Liên hệ qua đơn',
      quantityText: `${o.quantity} ${o.unit}`,
      orderStatus: o.orderStatus,
      notified: o.notified,
    })),
  }
}

function useTransientToast() {
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setToastMessage(null), 3800)
  }, [])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  return { toastMessage, showToast }
}

// ============================================================================
// 0. Staff Shell Live Summary Hook (Sidebar Badges)
// ============================================================================

export function useStaffShellSummary() {
  const [pendingVerificationsCount, setPendingVerificationsCount] = useState<number>(0)
  const [openReportsCount, setOpenReportsCount] = useState<number>(0)

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const [coops, certs, reports] = await Promise.all([
          getStaffCooperativesApi(controller.signal),
          getStaffCertificationsApi(controller.signal),
          getStaffReportsApi(controller.signal),
        ])
        if (controller.signal.aborted) return
        const pendingCoops = coops.filter((c) => c.status === 'Pending').length
        const pendingCerts = certs.filter((c) => c.status === 'Pending').length
        const openReports = reports.filter((r) => r.status === 'Open').length
        setPendingVerificationsCount(pendingCoops + pendingCerts)
        setOpenReportsCount(openReports)
      } catch {
        // Keep graceful fallback 0 badges when summary cannot load
      }
    })()
    return () => controller.abort()
  }, [])

  return { pendingVerificationsCount, openReportsCount }
}

// ============================================================================
// 1. Verifications Hook (/staff/verifications)
// ============================================================================

export type VerificationQueueTab = 'coops' | 'certs'

export interface RejectTarget {
  readonly kind: 'coop' | 'cert'
  readonly id: string
  readonly title: string
}

export function useStaffVerifications() {
  const [reloadToken, setReloadToken] = useState(0)
  const [loadedToken, setLoadedToken] = useState(-1)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const [activeTab, setActiveTab] = useState<VerificationQueueTab>('coops')
  const [coopApps, setCoopApps] = useState<readonly PendingCoopApplication[]>([])
  const [certApps, setCertApps] = useState<readonly PendingCertApplication[]>([])
  const [rejectTarget, setRejectTarget] = useState<RejectTarget | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const { toastMessage, showToast } = useTransientToast()

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const [coopsRes, certsRes] = await Promise.all([
          getStaffCooperativesApi(controller.signal),
          getStaffCertificationsApi(controller.signal),
        ])
        if (controller.signal.aborted) return
        setCoopApps(coopsRes.map(mapCoopApiToRecord))
        setCertApps(certsRes.map(mapCertApiToRecord))
        setErrorMessage(null)
        setLoadedToken(reloadToken)
      } catch (err) {
        if (isAbortError(err)) return
        setErrorMessage(extractErrorMessage(err, 'Không thể tải hàng đợi thẩm định HTX & chứng nhận.'))
        setLoadedToken(reloadToken)
      }
    })()
    return () => controller.abort()
  }, [reloadToken])

  const reload = useCallback(() => setReloadToken((n) => n + 1), [])

  const pendingCoopCount = useMemo(
    () => coopApps.filter((item) => item.status === 'Pending').length,
    [coopApps],
  )
  const pendingCertCount = useMemo(
    () => certApps.filter((item) => item.status === 'Pending').length,
    [certApps],
  )

  const handleApproveCoop = useCallback(
    async (id: string) => {
      const target = coopApps.find((item) => item.id === id)
      setBusyId(id)
      try {
        await reviewCooperativeApi(id, { approve: true })
        setCoopApps((current) =>
          current.map((item) =>
            item.id === id
              ? { ...item, status: 'Approved', reviewNote: undefined }
              : item,
          ),
        )
        showToast(`Đã phê duyệt hồ sơ ${target?.name ?? 'Hợp tác xã'}.`)
      } catch (err) {
        showToast(extractErrorMessage(err, 'Không thể phê duyệt Hợp tác xã.'))
      } finally {
        setBusyId(null)
      }
    },
    [coopApps, showToast],
  )

  const handleApproveCert = useCallback(
    async (id: string) => {
      const target = certApps.find((item) => item.id === id)
      setBusyId(id)
      try {
        await reviewCertificationApi(id, { approve: true })
        setCertApps((current) =>
          current.map((item) =>
            item.id === id
              ? { ...item, status: 'Approved', reviewNote: undefined }
              : item,
          ),
        )
        showToast(`Đã phê duyệt chứng nhận ${target?.certCode ?? ''}.`)
      } catch (err) {
        showToast(extractErrorMessage(err, 'Không thể phê duyệt chứng nhận.'))
      } finally {
        setBusyId(null)
      }
    },
    [certApps, showToast],
  )

  const openRejectModal = useCallback((target: RejectTarget) => {
    setRejectTarget(target)
    setRejectReason('')
  }, [])

  const closeRejectModal = useCallback(() => {
    setRejectTarget(null)
    setRejectReason('')
  }, [])

  const handleConfirmReject = useCallback(async () => {
    if (!rejectTarget) return
    const trimmed = rejectReason.trim()
    if (trimmed.length < 5) {
      showToast('Vui lòng nhập lý do từ chối tối thiểu 5 ký tự.')
      return
    }

    setBusyId(rejectTarget.id)
    try {
      if (rejectTarget.kind === 'coop') {
        await reviewCooperativeApi(rejectTarget.id, { approve: false, reason: trimmed })
        setCoopApps((current) =>
          current.map((item) =>
            item.id === rejectTarget.id
              ? { ...item, status: 'Rejected', reviewNote: trimmed }
              : item,
          ),
        )
        showToast(`Đã từ chối hồ sơ HTX "${rejectTarget.title}".`)
      } else {
        await reviewCertificationApi(rejectTarget.id, { approve: false, reason: trimmed })
        setCertApps((current) =>
          current.map((item) =>
            item.id === rejectTarget.id
              ? { ...item, status: 'Rejected', reviewNote: trimmed }
              : item,
          ),
        )
        showToast(`Đã từ chối chứng nhận "${rejectTarget.title}".`)
      }
      setRejectTarget(null)
      setRejectReason('')
    } catch (err) {
      showToast(extractErrorMessage(err, 'Không thể gửi quyết định từ chối.'))
    } finally {
      setBusyId(null)
    }
  }, [rejectReason, rejectTarget, showToast])

  return {
    isLoading: loadedToken !== reloadToken,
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
  }
}

// ============================================================================
// 2. Violation Reports Hook (/staff/reports)
// ============================================================================

export interface ReportActionTarget {
  readonly reportId: string
  readonly reportCode: string
  readonly mode: 'Resolved' | 'Dismissed'
}

export function useStaffReports() {
  const [reloadToken, setReloadToken] = useState(0)
  const [loadedToken, setLoadedToken] = useState(-1)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const [reports, setReports] = useState<readonly ViolationReportRecord[]>([])
  const [statusFilter, setStatusFilter] = useState<'All' | ViolationReportStatus>('Open')
  const [actionTarget, setActionTarget] = useState<ReportActionTarget | null>(null)
  const [resolutionNote, setResolutionNote] = useState('')
  const { toastMessage, showToast } = useTransientToast()

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const res = await getStaffReportsApi(controller.signal)
        if (controller.signal.aborted) return
        setReports(res.map(mapReportApiToRecord))
        setErrorMessage(null)
        setLoadedToken(reloadToken)
      } catch (err) {
        if (isAbortError(err)) return
        setErrorMessage(extractErrorMessage(err, 'Không thể tải danh sách báo cáo vi phạm.'))
        setLoadedToken(reloadToken)
      }
    })()
    return () => controller.abort()
  }, [reloadToken])

  const reload = useCallback(() => setReloadToken((n) => n + 1), [])

  const filteredReports = useMemo(() => {
    if (statusFilter === 'All') return reports
    return reports.filter((item) => item.status === statusFilter)
  }, [reports, statusFilter])

  const counts = useMemo(() => {
    const map: Record<'All' | ViolationReportStatus, number> = {
      All: reports.length,
      Open: 0,
      Resolved: 0,
      Dismissed: 0,
    }
    for (const item of reports) {
      map[item.status] += 1
    }
    return map
  }, [reports])

  const handleToggleSuspend = useCallback(
    async (reportId: string) => {
      const target = reports.find((item) => item.id === reportId)
      if (!target?.productId) {
        showToast('Báo cáo này không gắn trực tiếp với sản phẩm cụ thể.')
        return
      }
      setBusyId(reportId)
      try {
        const result = target.isProductSuspended
          ? await activateStaffProductApi(target.productId)
          : await suspendStaffProductApi(target.productId)

        const suspended = !result.isActive
        setReports((current) =>
          current.map((item) =>
            item.productId === target.productId
              ? { ...item, isProductSuspended: suspended }
              : item,
          ),
        )
        showToast(
          suspended
            ? `Đã tạm ngưng bán sản phẩm "${target.productName}".`
            : `Đã gỡ tạm ngưng cho sản phẩm "${target.productName}".`,
        )
      } catch (err) {
        showToast(extractErrorMessage(err, 'Không thể thay đổi trạng thái sản phẩm.'))
      } finally {
        setBusyId(null)
      }
    },
    [reports, showToast],
  )

  const openActionModal = useCallback((target: ReportActionTarget) => {
    setActionTarget(target)
    setResolutionNote('')
  }, [])

  const closeActionModal = useCallback(() => {
    setActionTarget(null)
    setResolutionNote('')
  }, [])

  const handleConfirmAction = useCallback(async () => {
    if (!actionTarget) return
    const trimmed = resolutionNote.trim()
    if (trimmed.length < 5) {
      showToast('Vui lòng nhập ghi chú kết luận xử lý tối thiểu 5 ký tự.')
      return
    }
    setBusyId(actionTarget.reportId)
    try {
      const updatedApi =
        actionTarget.mode === 'Resolved'
          ? await resolveStaffReportApi(actionTarget.reportId, trimmed)
          : await dismissStaffReportApi(actionTarget.reportId, trimmed)
      const updated = mapReportApiToRecord(updatedApi)
      setReports((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      )
      showToast(
        actionTarget.mode === 'Resolved'
          ? `Đã chốt giải quyết báo cáo ${actionTarget.reportCode}.`
          : `Đã bác bỏ báo cáo ${actionTarget.reportCode}.`,
      )
      setActionTarget(null)
      setResolutionNote('')
    } catch (err) {
      showToast(extractErrorMessage(err, 'Không thể xử lý báo cáo vi phạm.'))
    } finally {
      setBusyId(null)
    }
  }, [actionTarget, resolutionNote, showToast])

  return {
    isLoading: loadedToken !== reloadToken,
    errorMessage,
    busyId,
    reports: filteredReports,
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
  }
}

// ============================================================================
// 3. Batch Recall Hook (/staff/recalls)
// ============================================================================

export function useStaffRecalls() {
  const [reloadToken, setReloadToken] = useState(0)
  const [loadedToken, setLoadedToken] = useState(-1)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isRecalling, setIsRecalling] = useState(false)

  const [batches, setBatches] = useState<readonly RecallableBatchRecord[]>([])
  const [searchInput, setSearchInput] = useState('')
  const [selectedCode, setSelectedCode] = useState('')
  const [recallReasonInput, setRecallReasonInput] = useState('')
  const { toastMessage, showToast } = useTransientToast()

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const res = await getStaffBatchesApi(undefined, controller.signal)
        if (controller.signal.aborted) return
        const mapped = res.map(mapRecallBatchApiToRecord)
        setBatches(mapped)
        if (mapped.length > 0) {
          setSelectedCode((curr) =>
            mapped.some((b) => b.batchCode === curr) ? curr : mapped[0].batchCode,
          )
          setSearchInput((curr) => curr || mapped[0].batchCode)
        }
        setErrorMessage(null)
        setLoadedToken(reloadToken)
      } catch (err) {
        if (isAbortError(err)) return
        setErrorMessage(extractErrorMessage(err, 'Không thể tải danh sách lô hàng thu hồi.'))
        setLoadedToken(reloadToken)
      }
    })()
    return () => controller.abort()
  }, [reloadToken])

  const reload = useCallback(() => setReloadToken((n) => n + 1), [])

  const selectedBatch = useMemo(
    () =>
      batches.find((item) => item.batchCode.toUpperCase() === selectedCode.toUpperCase()) ?? null,
    [batches, selectedCode],
  )

  const recalledBatches = useMemo(
    () => batches.filter((item) => item.isRecalled),
    [batches],
  )

  const handleLookup = useCallback(
    (codeOverride?: string) => {
      const normalized = (codeOverride ?? searchInput).trim().toUpperCase()
      if (!normalized) return
      const match = batches.find(
        (item) =>
          item.batchCode.toUpperCase() === normalized ||
          item.batchCode.toUpperCase().includes(normalized),
      )
      setSearchInput(match ? match.batchCode : normalized)
      setSelectedCode(match ? match.batchCode : normalized)
      setRecallReasonInput('')
      if (!match) {
        showToast(`Không tìm thấy lô hàng nào khớp mã "${normalized}".`)
      }
    },
    [batches, searchInput, showToast],
  )

  const handleTriggerRecall = useCallback(async () => {
    if (!selectedBatch?.batchId) return
    if (selectedBatch.isRecalled) {
      showToast(`Lô ${selectedBatch.batchCode} đã được kích hoạt thu hồi trước đó.`)
      return
    }
    const reason = recallReasonInput.trim()
    if (reason.length < 8) {
      showToast('Vui lòng nhập lý do thu hồi khẩn cấp tối thiểu 8 ký tự.')
      return
    }

    setIsRecalling(true)
    try {
      const updatedApi = await recallBatchApi(selectedBatch.batchId, reason)
      const updated = mapRecallBatchApiToRecord(updatedApi)
      setBatches((current) =>
        current.map((item) => (item.batchId === updated.batchId ? updated : item)),
      )
      setRecallReasonInput('')
      showToast(
        `Đã kích hoạt THU HỒI KHẨN CẤP lô ${updated.batchCode} — khóa bán & bật cảnh báo đỏ trên tem QR!`,
      )
    } catch (err) {
      showToast(extractErrorMessage(err, 'Không thể kích hoạt lệnh thu hồi lô hàng.'))
    } finally {
      setIsRecalling(false)
    }
  }, [recallReasonInput, selectedBatch, showToast])

  return {
    isLoading: loadedToken !== reloadToken,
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
  }
}
