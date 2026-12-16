import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  confirmAdminSettlementApi,
  createAdminStaffUserApi,
  getAdminAuditLogsApi,
  getAdminCommissionConfigApi,
  getAdminRevenueApi,
  getAdminUsersApi,
  updateAdminCommissionConfigApi,
  updateAdminUserRoleApi,
  updateAdminUserStatusApi,
  type AdminAuditLogApiDto,
  type AdminRevenueReportApiDto,
  type AdminUserApiDto,
  type CommissionConfigApiDto,
} from '../api/adminApi'
import { ApiError } from '../api/client'
import type {
  AdminPeriodAnalytics,
  AdminPeriodKey,
  AuditActionType,
  AuditLogRecord,
  CoopSettlementRow,
  PlatformRole,
  PlatformUserRecord,
  RegionRevenueStat,
} from '../types/admin'

const PERIOD_LABELS: Record<AdminPeriodKey, string> = {
  '2026-12': 'Tháng 12/2026',
  '2026-Q4': 'Quý IV/2026',
  '2026-ALL': 'Cả năm 2026',
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    return err.message || fallback
  }
  if (err instanceof Error && err.message) {
    return err.message
  }
  return fallback
}

function formatDateVi(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function formatDateTimeVi(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  const d = date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
  const t = date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  return `${d} ${t}`
}

function normalizeRegion(region: string): 'Miền Bắc' | 'Miền Trung' | 'Miền Nam' {
  if (region.includes('Bắc')) return 'Miền Bắc'
  if (region.includes('Trung')) return 'Miền Trung'
  return 'Miền Nam'
}

function regionBarClass(region: 'Miền Bắc' | 'Miền Trung' | 'Miền Nam'): string {
  if (region === 'Miền Nam') return 'bg-tertiary'
  if (region === 'Miền Bắc') return 'bg-secondary'
  return 'bg-ocop-amber'
}

function createEmptyAnalytics(period: AdminPeriodKey): AdminPeriodAnalytics {
  return {
    periodLabel: PERIOD_LABELS[period],
    totalGmv: 0,
    totalCommission: 0,
    commissionRateLabel: '5% – 8% theo chứng nhận',
    completedOrders: 0,
    activeCoopsCount: 0,
    regions: [
      { region: 'Miền Nam', gmv: 0, ordersCount: 0, sharePercent: 0, barClass: 'bg-tertiary' },
      { region: 'Miền Bắc', gmv: 0, ordersCount: 0, sharePercent: 0, barClass: 'bg-secondary' },
      { region: 'Miền Trung', gmv: 0, ordersCount: 0, sharePercent: 0, barClass: 'bg-ocop-amber' },
    ],
    topProvinces: [],
    topCoops: [],
    byCertification: [],
    settlements: [],
  }
}

function mapRevenueReport(dto: AdminRevenueReportApiDto): AdminPeriodAnalytics {
  const regions: RegionRevenueStat[] = dto.regions.map((item) => {
    const normalized = normalizeRegion(item.region)
    return {
      region: normalized,
      gmv: item.gmv,
      ordersCount: item.ordersCount,
      sharePercent: item.sharePercent,
      barClass: regionBarClass(normalized),
    }
  })

  const settlements: CoopSettlementRow[] = dto.settlements.map((row) => ({
    id: row.id,
    cooperativeId: row.cooperativeId,
    coopName: row.coopName,
    province: row.province,
    region: normalizeRegion(row.region),
    completedOrders: row.completedOrders,
    gmv: row.gmv,
    commissionFee: row.commissionFee,
    netPayout: row.netPayout,
    status: row.status === 'Settled' ? 'Settled' : 'PendingSettlement',
  }))

  return {
    periodLabel: dto.periodLabel,
    totalGmv: dto.totalGmv,
    totalCommission: dto.totalCommission,
    commissionRateLabel: dto.commissionRateLabel,
    completedOrders: dto.completedOrders,
    activeCoopsCount: dto.activeCoopsCount,
    regions,
    topProvinces: dto.topProvinces,
    topCoops: dto.topCoops,
    byCertification: dto.byCertification,
    settlements,
  }
}

function normalizeRole(role: string): PlatformRole {
  if (role === 'Admin' || role === 'Staff' || role === 'Cooperative') return role
  return 'Customer'
}

function mapAdminUser(dto: AdminUserApiDto): PlatformUserRecord {
  return {
    id: dto.id,
    fullName: dto.fullName,
    email: dto.email,
    phone: dto.phone,
    role: normalizeRole(dto.role),
    organizationLabel: dto.organizationLabel,
    isActive: dto.isActive,
    joinedAt: formatDateVi(dto.joinedAt),
  }
}

function safeParseJson(raw?: string | null): Record<string, unknown> | null {
  if (!raw) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>
    }
    return null
  } catch {
    return null
  }
}

function summarizeJsonState(obj: Record<string, unknown> | null, fallback: string): string {
  if (!obj) return fallback
  const keys = ['Summary', 'Status', 'IsActive', 'Role']
  for (const key of keys) {
    if (key in obj && obj[key] !== null && obj[key] !== undefined) {
      return key === 'Summary' ? String(obj[key]) : `${key}: ${String(obj[key])}`
    }
  }
  const firstEntry = Object.entries(obj).find(([, v]) => v !== null && v !== undefined)
  return firstEntry ? `${firstEntry[0]}: ${String(firstEntry[1])}` : fallback
}

function mapAuditActionMeta(action: string): {
  readonly actionType: AuditActionType
  readonly actionLabel: string
} {
  switch (action.toUpperCase()) {
    case 'APPROVE_COOPERATIVE':
      return { actionType: 'ApproveCertification', actionLabel: 'Phê duyệt Hợp tác xã' }
    case 'REJECT_COOPERATIVE':
      return { actionType: 'ApproveCertification', actionLabel: 'Từ chối Hợp tác xã' }
    case 'APPROVE_CERTIFICATION':
      return { actionType: 'ApproveCertification', actionLabel: 'Phê duyệt Chứng nhận' }
    case 'REJECT_CERTIFICATION':
      return { actionType: 'ApproveCertification', actionLabel: 'Từ chối Chứng nhận' }
    case 'RECALL_BATCH':
      return { actionType: 'TriggerBatchRecall', actionLabel: 'Thu hồi lô khẩn cấp' }
    case 'TOGGLE_USER_ACTIVE':
      return { actionType: 'ToggleUserActive', actionLabel: 'Khóa / Mở tài khoản' }
    case 'UPDATE_USER_ROLE':
    case 'CREATE_STAFF_USER':
      return { actionType: 'UpdateUserRole', actionLabel: 'Cấp / Đổi quyền Staff' }
    case 'RESOLVE_VIOLATION_REPORT':
      return { actionType: 'ResolveViolation', actionLabel: 'Giải quyết báo cáo vi phạm' }
    case 'DISMISS_VIOLATION_REPORT':
      return { actionType: 'ResolveViolation', actionLabel: 'Bác bỏ báo cáo vi phạm' }
    case 'SUSPEND_PRODUCT':
      return { actionType: 'ResolveViolation', actionLabel: 'Tạm ngưng sản phẩm' }
    case 'ACTIVATE_PRODUCT':
      return { actionType: 'ResolveViolation', actionLabel: 'Khôi phục sản phẩm' }
    case 'CONFIRM_COOP_SETTLEMENT':
      return { actionType: 'ResolveViolation', actionLabel: 'Xác nhận đối soát HTX' }
    case 'UPDATE_COMMISSION_CONFIG':
      return { actionType: 'UpdateUserRole', actionLabel: 'Cấu hình tỷ lệ hoa hồng' }
    default:
      return { actionType: 'ResolveViolation', actionLabel: action }
  }
}

function mapAuditLog(dto: AdminAuditLogApiDto): AuditLogRecord {
  const { actionType, actionLabel } = mapAuditActionMeta(dto.action)
  const oldObj = safeParseJson(dto.oldValuesJson)
  const newObj = safeParseJson(dto.newValuesJson)

  const shortEntityId = dto.entityId.length > 18 ? `${dto.entityId.slice(0, 8)}…` : dto.entityId
  const namedTarget =
    (typeof newObj?.CooperativeName === 'string' && newObj.CooperativeName) ||
    (typeof newObj?.CertificateNumber === 'string' && `Chứng nhận ${newObj.CertificateNumber}`) ||
    (typeof newObj?.DisplayName === 'string' &&
      `${newObj.DisplayName}${typeof newObj.Email === 'string' ? ` (${newObj.Email})` : ''}`) ||
    (typeof newObj?.Email === 'string' && newObj.Email) ||
    `${dto.entityName} #${shortEntityId}`

  const note =
    (typeof newObj?.Reason === 'string' && newObj.Reason) ||
    (typeof newObj?.Note === 'string' && newObj.Note) ||
    (typeof newObj?.ResolutionNote === 'string' && newObj.ResolutionNote) ||
    (typeof newObj?.RecallReason === 'string' && newObj.RecallReason) ||
    (typeof newObj?.RejectionReason === 'string' && newObj.RejectionReason) ||
    (typeof newObj?.Period === 'string' && `Đối soát kỳ ${newObj.Period}`) ||
    `Cập nhật bản ghi ${dto.entityName} (${shortEntityId})`

  return {
    id: dto.id,
    occurredAt: formatDateTimeVi(dto.occurredAt),
    actorName: dto.actorName,
    actorRole: dto.actorRole === 'Admin' ? 'Admin' : 'Staff',
    actionType,
    actionLabel,
    targetLabel: namedTarget,
    oldValue: summarizeJsonState(oldObj, 'Khởi tạo'),
    newValue: summarizeJsonState(newObj, 'Đã cập nhật'),
    note,
  }
}

function useAdminToast() {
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

export function useAdminRevenue() {
  const [period, setPeriod] = useState<AdminPeriodKey>('2026-12')
  const [analytics, setAnalytics] = useState<AdminPeriodAnalytics>(() =>
    createEmptyAnalytics('2026-12'),
  )
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [confirmingCoopId, setConfirmingCoopId] = useState<string | null>(null)
  const [reloadNonce, setReloadNonce] = useState(0)
  const [commissionConfig, setCommissionConfig] = useState<CommissionConfigApiDto>({
    premiumRatePercent: 4,
    standardRatePercent: 5,
    defaultRatePercent: 6,
  })
  const [isSavingCommission, setIsSavingCommission] = useState(false)
  const { toastMessage, showToast } = useAdminToast()

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    getAdminCommissionConfigApi(controller.signal)
      .then((cfg) => {
        if (active) setCommissionConfig(cfg)
      })
      .catch(() => {
        // Keep defaults if config fetch fails independently
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [reloadNonce])

  const handleSaveCommissionConfig = useCallback(
    async (
      premiumRatePercent: number,
      standardRatePercent: number,
      defaultRatePercent: number,
      note?: string,
    ): Promise<boolean> => {
      setIsSavingCommission(true)
      try {
        const updated = await updateAdminCommissionConfigApi({
          premiumRatePercent,
          standardRatePercent,
          defaultRatePercent,
          note,
        })
        setCommissionConfig(updated)
        showToast(
          `Đã cập nhật tỷ lệ hoa hồng nền tảng (${updated.premiumRatePercent}% / ${updated.standardRatePercent}% / ${updated.defaultRatePercent}%).`,
        )
        return true
      } catch (err: unknown) {
        showToast(getErrorMessage(err, 'Không thể cập nhật tỷ lệ hoa hồng nền tảng.'))
        return false
      } finally {
        setIsSavingCommission(false)
      }
    },
    [showToast],
  )

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    getAdminRevenueApi(period, controller.signal)
      .then((dto) => {
        if (!active) return
        setAnalytics(mapRevenueReport(dto))
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active || controller.signal.aborted) return
        setError(getErrorMessage(err, 'Không thể tải báo cáo doanh thu từ hệ thống.'))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [period, reloadNonce])

  const handleSetPeriod = useCallback((nextPeriod: AdminPeriodKey) => {
    setPeriod(nextPeriod)
    setIsLoading(true)
    setError(null)
  }, [])

  const reload = useCallback(() => {
    setIsLoading(true)
    setError(null)
    setReloadNonce((n) => n + 1)
  }, [])

  const handleConfirmSettlement = useCallback(
    async (row: CoopSettlementRow) => {
      if (!row.cooperativeId) return
      setConfirmingCoopId(row.cooperativeId)
      try {
        await confirmAdminSettlementApi(period, row.cooperativeId)
        setAnalytics((prev) => ({
          ...prev,
          settlements: prev.settlements.map((item) =>
            item.id === row.id ? { ...item, status: 'Settled' as const } : item,
          ),
        }))
        showToast(`Đã xác nhận đối soát & chi trả cho ${row.coopName}.`)
      } catch (err: unknown) {
        showToast(getErrorMessage(err, 'Không thể xác nhận đối soát lúc này.'))
      } finally {
        setConfirmingCoopId(null)
      }
    },
    [period, showToast],
  )

  return {
    period,
    analytics,
    settlements: analytics.settlements,
    isLoading,
    error,
    confirmingCoopId,
    commissionConfig,
    isSavingCommission,
    toastMessage,
    setPeriod: handleSetPeriod,
    reload,
    handleConfirmSettlement,
    handleSaveCommissionConfig,
  }
}

export function useAdminUsers() {
  const [users, setUsers] = useState<readonly PlatformUserRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyUserId, setBusyUserId] = useState<string | null>(null)
  const [isCreatingStaff, setIsCreatingStaff] = useState(false)
  const [reloadNonce, setReloadNonce] = useState(0)

  const [roleFilter, setRoleFilter] = useState<'All' | PlatformRole>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [isCreateStaffOpen, setIsCreateStaffOpen] = useState(false)
  const [newStaffName, setNewStaffName] = useState('')
  const [newStaffEmail, setNewStaffEmail] = useState('')
  const [newStaffPhone, setNewStaffPhone] = useState('')
  const [newStaffZone, setNewStaffZone] = useState('Kiểm định viên Miền Trung')
  const { toastMessage, showToast } = useAdminToast()

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    getAdminUsersApi(controller.signal)
      .then((list) => {
        if (!active) return
        setUsers(list.map(mapAdminUser))
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active || controller.signal.aborted) return
        setError(getErrorMessage(err, 'Không thể tải danh sách tài khoản hệ thống.'))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [reloadNonce])

  const reload = useCallback(() => {
    setIsLoading(true)
    setError(null)
    setReloadNonce((n) => n + 1)
  }, [])

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return users.filter((user) => {
      const matchRole = roleFilter === 'All' || user.role === roleFilter
      const matchQuery =
        !query ||
        user.fullName.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.phone.toLowerCase().includes(query) ||
        user.organizationLabel.toLowerCase().includes(query)
      return matchRole && matchQuery
    })
  }, [roleFilter, searchQuery, users])

  const roleCounts = useMemo(() => {
    const map: Record<'All' | PlatformRole, number> = {
      All: users.length,
      Customer: 0,
      Cooperative: 0,
      Staff: 0,
      Admin: 0,
    }
    for (const user of users) {
      map[user.role] += 1
    }
    return map
  }, [users])

  const handleToggleActive = useCallback(
    async (userId: string) => {
      const target = users.find((user) => user.id === userId)
      if (!target || target.role === 'Admin') return

      setBusyUserId(userId)
      try {
        const updated = await updateAdminUserStatusApi(userId, !target.isActive)
        const mapped = mapAdminUser(updated)
        setUsers((current) => current.map((user) => (user.id === userId ? mapped : user)))
        showToast(
          mapped.isActive
            ? `Đã mở khóa tài khoản "${mapped.fullName}".`
            : `Đã khóa tài khoản "${mapped.fullName}" và thu hồi phiên đăng nhập.`,
        )
      } catch (err: unknown) {
        showToast(getErrorMessage(err, 'Không thể cập nhật trạng thái tài khoản.'))
      } finally {
        setBusyUserId(null)
      }
    },
    [showToast, users],
  )

  const handleToggleStaffRole = useCallback(
    async (userId: string) => {
      const target = users.find((user) => user.id === userId)
      if (!target || target.role === 'Admin' || target.role === 'Cooperative') return
      const nextRole: 'Staff' | 'Customer' = target.role === 'Staff' ? 'Customer' : 'Staff'

      setBusyUserId(userId)
      try {
        const updated = await updateAdminUserRoleApi(userId, nextRole)
        const mapped = mapAdminUser(updated)
        setUsers((current) => current.map((user) => (user.id === userId ? mapped : user)))
        showToast(
          nextRole === 'Staff'
            ? `Đã cấp quyền Staff cho "${mapped.fullName}".`
            : `Đã thu hồi quyền Staff của "${mapped.fullName}".`,
        )
      } catch (err: unknown) {
        showToast(getErrorMessage(err, 'Không thể thay đổi vai trò tài khoản.'))
      } finally {
        setBusyUserId(null)
      }
    },
    [showToast, users],
  )

  const handleCreateStaff = useCallback(async () => {
    if (!newStaffName.trim() || !newStaffEmail.trim()) {
      showToast('Vui lòng nhập đầy đủ Họ tên và Email cho tài khoản Staff mới.')
      return
    }

    setIsCreatingStaff(true)
    try {
      const created = await createAdminStaffUserApi({
        fullName: newStaffName.trim(),
        email: newStaffEmail.trim().toLowerCase(),
        phone: newStaffPhone.trim() || undefined,
        zoneNote: newStaffZone.trim() || undefined,
      })
      const mapped = mapAdminUser(created)
      setUsers((current) => [mapped, ...current])
      setNewStaffName('')
      setNewStaffEmail('')
      setNewStaffPhone('')
      setIsCreateStaffOpen(false)
      showToast(`Đã tạo tài khoản Staff "${mapped.fullName}" (mật khẩu mặc định: Staff@123456).`)
    } catch (err: unknown) {
      showToast(getErrorMessage(err, 'Không thể tạo tài khoản Staff mới.'))
    } finally {
      setIsCreatingStaff(false)
    }
  }, [newStaffEmail, newStaffName, newStaffPhone, newStaffZone, showToast])

  return {
    users: filteredUsers,
    isLoading,
    error,
    busyUserId,
    isCreatingStaff,
    roleFilter,
    roleCounts,
    searchQuery,
    isCreateStaffOpen,
    newStaffName,
    newStaffEmail,
    newStaffPhone,
    newStaffZone,
    toastMessage,
    reload,
    setRoleFilter,
    setSearchQuery,
    setIsCreateStaffOpen,
    setNewStaffName,
    setNewStaffEmail,
    setNewStaffPhone,
    setNewStaffZone,
    handleToggleActive,
    handleToggleStaffRole,
    handleCreateStaff,
  }
}

export function useAdminAuditLogs() {
  const [allLogs, setAllLogs] = useState<readonly AuditLogRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadNonce, setReloadNonce] = useState(0)

  const [actionFilter, setActionFilter] = useState<'All' | AuditActionType>('All')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    getAdminAuditLogsApi(controller.signal)
      .then((items) => {
        if (!active) return
        setAllLogs(items.map(mapAuditLog))
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active || controller.signal.aborted) return
        setError(getErrorMessage(err, 'Không thể tải nhật ký kiểm toán hệ thống.'))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [reloadNonce])

  const reload = useCallback(() => {
    setIsLoading(true)
    setError(null)
    setReloadNonce((n) => n + 1)
  }, [])

  const filteredLogs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return allLogs.filter((log) => {
      const matchAction = actionFilter === 'All' || log.actionType === actionFilter
      const matchQuery =
        !query ||
        log.actorName.toLowerCase().includes(query) ||
        log.actionLabel.toLowerCase().includes(query) ||
        log.targetLabel.toLowerCase().includes(query) ||
        log.note.toLowerCase().includes(query) ||
        log.oldValue.toLowerCase().includes(query) ||
        log.newValue.toLowerCase().includes(query)
      return matchAction && matchQuery
    })
  }, [actionFilter, allLogs, searchQuery])

  return {
    logs: filteredLogs,
    totalCount: allLogs.length,
    isLoading,
    error,
    actionFilter,
    searchQuery,
    reload,
    setActionFilter,
    setSearchQuery,
  }
}
