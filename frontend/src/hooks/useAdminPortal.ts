import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ADMIN_ANALYTICS_BY_PERIOD,
  INITIAL_AUDIT_LOGS,
  INITIAL_PLATFORM_USERS,
} from '../data/adminData'
import type {
  AdminPeriodKey,
  AuditActionType,
  CoopSettlementRow,
  PlatformRole,
  PlatformUserRecord,
} from '../types/admin'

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
  const [settledIds, setSettledIds] = useState<readonly string[]>([])
  const { toastMessage, showToast } = useAdminToast()

  const analytics = ADMIN_ANALYTICS_BY_PERIOD[period]

  const settlements: readonly CoopSettlementRow[] = useMemo(
    () =>
      analytics.settlements.map((row) =>
        settledIds.includes(row.id) ? { ...row, status: 'Settled' as const } : row,
      ),
    [analytics.settlements, settledIds],
  )

  const handleConfirmSettlement = useCallback(
    (row: CoopSettlementRow) => {
      setSettledIds((current) => (current.includes(row.id) ? current : [...current, row.id]))
      showToast(`Đã xác nhận đối soát & chuyển khoản cho ${row.coopName}.`)
    },
    [showToast],
  )

  return {
    period,
    analytics,
    settlements,
    toastMessage,
    setPeriod,
    handleConfirmSettlement,
  }
}

export function useAdminUsers() {
  const [users, setUsers] = useState<readonly PlatformUserRecord[]>(INITIAL_PLATFORM_USERS)
  const [roleFilter, setRoleFilter] = useState<'All' | PlatformRole>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [isCreateStaffOpen, setIsCreateStaffOpen] = useState(false)
  const [newStaffName, setNewStaffName] = useState('')
  const [newStaffEmail, setNewStaffEmail] = useState('')
  const [newStaffPhone, setNewStaffPhone] = useState('')
  const [newStaffZone, setNewStaffZone] = useState('Kiểm định viên Miền Trung')
  const { toastMessage, showToast } = useAdminToast()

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
    (userId: string) => {
      const target = users.find((user) => user.id === userId)
      if (!target || target.role === 'Admin') return
      setUsers((current) =>
        current.map((user) => (user.id === userId ? { ...user, isActive: !user.isActive } : user)),
      )
      showToast(
        target.isActive
          ? `Đã khóa tài khoản "${target.fullName}" (IsActive → false).`
          : `Đã mở khóa tài khoản "${target.fullName}" (IsActive → true).`,
      )
    },
    [showToast, users],
  )

  const handleToggleStaffRole = useCallback(
    (userId: string) => {
      const target = users.find((user) => user.id === userId)
      if (!target || target.role === 'Admin' || target.role === 'Cooperative') return
      const nextRole: PlatformRole = target.role === 'Staff' ? 'Customer' : 'Staff'
      setUsers((current) =>
        current.map((user) =>
          user.id === userId
            ? {
                ...user,
                role: nextRole,
                organizationLabel:
                  nextRole === 'Staff' ? 'Nhân viên Kiểm định (Mới cấp)' : 'Khách hàng',
              }
            : user,
        ),
      )
      showToast(
        nextRole === 'Staff'
          ? `Đã cấp quyền Staff cho "${target.fullName}".`
          : `Đã thu hồi quyền Staff của "${target.fullName}".`,
      )
    },
    [showToast, users],
  )

  const handleCreateStaff = useCallback(() => {
    if (!newStaffName.trim() || !newStaffEmail.trim()) {
      showToast('Vui lòng nhập đầy đủ Họ tên và Email cho tài khoản Staff mới.')
      return
    }
    const created: PlatformUserRecord = {
      id: `usr-${Date.now()}`,
      fullName: newStaffName.trim(),
      email: newStaffEmail.trim().toLowerCase(),
      phone: newStaffPhone.trim() || '0900 123 456',
      role: 'Staff',
      organizationLabel: newStaffZone.trim() || 'Nhân viên Kiểm định',
      isActive: true,
      joinedAt: '15/12/2026',
    }
    setUsers((current) => [created, ...current])
    setNewStaffName('')
    setNewStaffEmail('')
    setNewStaffPhone('')
    setIsCreateStaffOpen(false)
    showToast(`Đã tạo tài khoản Staff cho "${created.fullName}"!`)
  }, [newStaffEmail, newStaffName, newStaffPhone, newStaffZone, showToast])

  return {
    users: filteredUsers,
    roleFilter,
    roleCounts,
    searchQuery,
    isCreateStaffOpen,
    newStaffName,
    newStaffEmail,
    newStaffPhone,
    newStaffZone,
    toastMessage,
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
  const [actionFilter, setActionFilter] = useState<'All' | AuditActionType>('All')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredLogs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return INITIAL_AUDIT_LOGS.filter((log) => {
      const matchAction = actionFilter === 'All' || log.actionType === actionFilter
      const matchQuery =
        !query ||
        log.actorName.toLowerCase().includes(query) ||
        log.targetLabel.toLowerCase().includes(query) ||
        log.note.toLowerCase().includes(query) ||
        log.oldValue.toLowerCase().includes(query) ||
        log.newValue.toLowerCase().includes(query)
      return matchAction && matchQuery
    })
  }, [actionFilter, searchQuery])

  return {
    logs: filteredLogs,
    totalCount: INITIAL_AUDIT_LOGS.length,
    actionFilter,
    searchQuery,
    setActionFilter,
    setSearchQuery,
  }
}
