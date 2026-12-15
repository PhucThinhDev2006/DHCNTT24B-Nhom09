import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  INITIAL_PENDING_CERTS,
  INITIAL_PENDING_COOPS,
  INITIAL_RECALLABLE_BATCHES,
  INITIAL_VIOLATION_REPORTS,
} from '../data/staffData'
import type {
  PendingCertApplication,
  PendingCoopApplication,
  RecallableBatchRecord,
  ViolationReportRecord,
  ViolationReportStatus,
} from '../types/staff'

function useStaffToast() {
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      setToastMessage(null)
    }, 3400)
  }, [])

  return { toastMessage, showToast }
}

export interface RejectTarget {
  readonly kind: 'coop' | 'cert'
  readonly id: string
  readonly title: string
}

export function useStaffVerifications() {
  const [activeTab, setActiveTab] = useState<'coops' | 'certs'>('coops')
  const [coopApps, setCoopApps] = useState<readonly PendingCoopApplication[]>(INITIAL_PENDING_COOPS)
  const [certApps, setCertApps] = useState<readonly PendingCertApplication[]>(INITIAL_PENDING_CERTS)
  const [rejectTarget, setRejectTarget] = useState<RejectTarget | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const { toastMessage, showToast } = useStaffToast()

  const pendingCoopCount = useMemo(
    () => coopApps.filter((item) => item.status === 'Pending').length,
    [coopApps],
  )
  const pendingCertCount = useMemo(
    () => certApps.filter((item) => item.status === 'Pending').length,
    [certApps],
  )

  const handleApproveCoop = useCallback(
    (id: string) => {
      const target = coopApps.find((item) => item.id === id)
      setCoopApps((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, status: 'Approved', reviewNote: 'Đã phê duyệt hồ sơ đăng ký HTX.' }
            : item,
        ),
      )
      if (target) showToast(`Đã phê duyệt ${target.name}!`)
    },
    [coopApps, showToast],
  )

  const handleApproveCert = useCallback(
    (id: string) => {
      const target = certApps.find((item) => item.id === id)
      setCertApps((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, status: 'Approved', reviewNote: 'Đã xác thực chứng thư hợp lệ.' }
            : item,
        ),
      )
      if (target) showToast(`Đã phê duyệt chứng nhận ${target.certType} (${target.certCode})!`)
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

  const handleConfirmReject = useCallback(() => {
    if (!rejectTarget) return
    if (!rejectReason.trim()) {
      showToast('Vui lòng nhập lý do từ chối để thông báo tới Hợp tác xã.')
      return
    }
    if (rejectTarget.kind === 'coop') {
      setCoopApps((current) =>
        current.map((item) =>
          item.id === rejectTarget.id
            ? { ...item, status: 'Rejected', reviewNote: rejectReason.trim() }
            : item,
        ),
      )
    } else {
      setCertApps((current) =>
        current.map((item) =>
          item.id === rejectTarget.id
            ? { ...item, status: 'Rejected', reviewNote: rejectReason.trim() }
            : item,
        ),
      )
    }
    showToast(`Đã từ chối hồ sơ "${rejectTarget.title}".`)
    setRejectTarget(null)
    setRejectReason('')
  }, [rejectReason, rejectTarget, showToast])

  return {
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
  }
}

export interface ResolveReportTarget {
  readonly reportId: string
  readonly reportCode: string
  readonly mode: 'Resolved' | 'Dismissed'
}

export function useStaffReports() {
  const [reports, setReports] = useState<readonly ViolationReportRecord[]>(INITIAL_VIOLATION_REPORTS)
  const [statusFilter, setStatusFilter] = useState<'All' | ViolationReportStatus>('Open')
  const [actionTarget, setActionTarget] = useState<ResolveReportTarget | null>(null)
  const [resolutionNote, setResolutionNote] = useState('')
  const { toastMessage, showToast } = useStaffToast()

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
    (reportId: string) => {
      const target = reports.find((item) => item.id === reportId)
      setReports((current) =>
        current.map((item) =>
          item.id === reportId ? { ...item, isProductSuspended: !item.isProductSuspended } : item,
        ),
      )
      if (target) {
        showToast(
          target.isProductSuspended
            ? `Đã mở bán trở lại sản phẩm "${target.productName}".`
            : `Đã tạm ngưng hiển thị sản phẩm "${target.productName}" để xác minh vi phạm!`,
        )
      }
    },
    [reports, showToast],
  )

  const openActionModal = useCallback((target: ResolveReportTarget) => {
    setActionTarget(target)
    setResolutionNote('')
  }, [])

  const closeActionModal = useCallback(() => {
    setActionTarget(null)
    setResolutionNote('')
  }, [])

  const handleConfirmAction = useCallback(() => {
    if (!actionTarget) return
    if (!resolutionNote.trim()) {
      showToast('Vui lòng nhập ghi chú xử lý trước khi xác nhận.')
      return
    }
    setReports((current) =>
      current.map((item) =>
        item.id === actionTarget.reportId
          ? { ...item, status: actionTarget.mode, resolutionNote: resolutionNote.trim() }
          : item,
      ),
    )
    showToast(
      actionTarget.mode === 'Resolved'
        ? `Đã giải quyết báo cáo ${actionTarget.reportCode}.`
        : `Đã bác bỏ báo cáo ${actionTarget.reportCode}.`,
    )
    setActionTarget(null)
    setResolutionNote('')
  }, [actionTarget, resolutionNote, showToast])

  return {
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
  }
}

export function useStaffRecalls() {
  const [batches, setBatches] = useState<readonly RecallableBatchRecord[]>(INITIAL_RECALLABLE_BATCHES)
  const [searchInput, setSearchInput] = useState('DT-XOAI-001')
  const [selectedBatchCode, setSelectedBatchCode] = useState('DT-XOAI-001')
  const [recallReasonInput, setRecallReasonInput] = useState('')
  const { toastMessage, showToast } = useStaffToast()

  const selectedBatch = useMemo(
    () => batches.find((item) => item.batchCode.toUpperCase() === selectedBatchCode.toUpperCase()) ?? null,
    [batches, selectedBatchCode],
  )

  const recalledBatches = useMemo(
    () => batches.filter((item) => item.isRecalled),
    [batches],
  )

  const handleLookup = useCallback(
    (codeOverride?: string) => {
      const normalized = (codeOverride ?? searchInput).trim().toUpperCase()
      if (!normalized) return
      setSearchInput(normalized)
      setSelectedBatchCode(normalized)
      setRecallReasonInput('')
      const found = batches.some((item) => item.batchCode.toUpperCase() === normalized)
      if (!found) {
        showToast(`Không tìm thấy lô hàng nào khớp với mã "${normalized}".`)
      }
    },
    [batches, searchInput, showToast],
  )

  const handleTriggerRecall = useCallback(() => {
    if (!selectedBatch || selectedBatch.isRecalled) return
    if (!recallReasonInput.trim()) {
      showToast('Vui lòng nhập lý do thu hồi khẩn cấp trước khi kích hoạt lệnh.')
      return
    }
    const reasonText = recallReasonInput.trim()
    setBatches((current) =>
      current.map((item) =>
        item.batchCode === selectedBatch.batchCode
          ? {
              ...item,
              isRecalled: true,
              recalledAt: '15/12/2026 14:55',
              recallReason: reasonText,
              recalledBy: 'Trần Minh Quang (Staff Kiểm định)',
              affectedOrders: item.affectedOrders.map((ord) => ({ ...ord, notified: true })),
            }
          : item,
      ),
    )
    setRecallReasonInput('')
    showToast(
      `ĐÃ KÍCH HOẠT THU HỒI KHẨN CẤP lô ${selectedBatch.batchCode} — khóa bán & bật cảnh báo đỏ trên tem QR!`,
    )
  }, [recallReasonInput, selectedBatch, showToast])

  return {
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
  }
}
