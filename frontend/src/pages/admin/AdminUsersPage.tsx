import { useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldOff,
  Unlock,
  X,
} from 'lucide-react'
import { AdminPortalShell } from '../../components/admin/AdminPortalShell'
import { useAdminUsers } from '../../hooks/useAdminPortal'
import type { PlatformRole } from '../../types/admin'

const ROLE_TABS: readonly { readonly key: 'All' | PlatformRole; readonly label: string }[] = [
  { key: 'All', label: 'Tất cả' },
  { key: 'Customer', label: 'Khách hàng' },
  { key: 'Cooperative', label: 'Hợp tác xã' },
  { key: 'Staff', label: 'Kiểm định' },
  { key: 'Admin', label: 'Quản trị' },
]

const ROLE_BADGE: Record<PlatformRole, { readonly label: string; readonly className: string }> = {
  Admin: { label: 'Quản trị', className: 'bg-on-primary-fixed text-surface-container-lowest' },
  Staff: { label: 'Kiểm định', className: 'bg-sky-100 text-sky-800' },
  Cooperative: { label: 'Hợp tác xã', className: 'bg-tertiary-fixed text-tertiary' },
  Customer: { label: 'Khách hàng', className: 'bg-surface-container-high text-on-surface-variant' },
}

export function AdminUsersPage() {
  const {
    users,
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
  } = useAdminUsers()

  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  const handleOpenSearch = () => {
    setIsSearchOpen(true)
    window.setTimeout(() => searchInputRef.current?.focus(), 60)
  }

  return (
    <AdminPortalShell
      pageTitle="Tài khoản & Quyền"
      pageSubtitle="Quản trị người dùng 4 vai trò, tạo/cấp/thu hồi quyền Nhân viên Kiểm định và khóa hoặc mở khóa tài khoản vi phạm."
      headerRight={
        <div
          className={`relative flex h-10 items-center overflow-hidden rounded-full border bg-surface-container-low transition-all duration-300 ease-out ${
            isSearchOpen || searchQuery
              ? 'w-64 border-on-primary-fixed bg-surface-container-lowest pr-2'
              : 'w-10 border-outline-variant/60 hover:border-on-primary-fixed'
          }`}
        >
          <button
            type="button"
            onClick={handleOpenSearch}
            aria-label="Mở tìm kiếm tài khoản"
            aria-expanded={isSearchOpen || Boolean(searchQuery)}
            title="Tìm tài khoản"
            className={`flex h-full shrink-0 items-center justify-center text-on-surface-variant transition-colors hover:text-on-primary-fixed focus:outline-none ${
              isSearchOpen || searchQuery ? 'w-10' : 'w-full'
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            onBlur={() => {
              if (!searchQuery.trim()) setIsSearchOpen(false)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setSearchQuery('')
                setIsSearchOpen(false)
                searchInputRef.current?.blur()
              }
            }}
            placeholder="Tìm tên, email, SĐT..."
            aria-label="Tìm kiếm tài khoản người dùng"
            tabIndex={isSearchOpen || searchQuery ? 0 : -1}
            className={`min-w-0 flex-1 bg-transparent text-xs text-on-surface placeholder:text-outline focus:outline-none sm:text-sm ${
              isSearchOpen || searchQuery ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          />

          {(isSearchOpen || searchQuery) && (
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                setSearchQuery('')
                setIsSearchOpen(false)
              }}
              aria-label="Đóng tìm kiếm"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-primary-fixed"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      }
    >
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/90 px-5 py-3.5 text-sm text-red-800"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={reload}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-white px-3.5 py-1 text-xs font-bold text-red-700 transition-colors hover:bg-red-100"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Thử lại
          </button>
        </div>
      )}

      {/* Role Filter Strip */}
      <section className="flex items-center gap-2 overflow-x-auto pb-1" aria-label="Lọc theo vai trò">
        {ROLE_TABS.map((tab) => {
          const isActive = roleFilter === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setRoleFilter(tab.key)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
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
                {roleCounts[tab.key]}
              </span>
            </button>
          )
        })}
      </section>

      {/* Users Table */}
      <section className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-outline-variant/40 text-xs font-semibold text-on-surface-variant">
                <th className="pb-3 pr-4">Người dùng</th>
                <th className="pb-3 pr-4">Vai trò</th>
                <th className="pb-3 pr-4">Đơn vị / Khu vực</th>
                <th className="pb-3 pr-4">Trạng thái</th>
                <th className="pb-3 pr-4">Ngày tham gia</th>
                <th className="pb-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-on-surface-variant">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-tertiary" aria-hidden="true" />
                      Đang tải danh sách tài khoản hệ thống...
                    </span>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-on-surface-variant">
                    Không tìm thấy tài khoản nào phù hợp với bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const roleBadge = ROLE_BADGE[user.role]
                  const canChangeStaffRole = user.role === 'Customer' || user.role === 'Staff'
                  const canToggleActive = user.role !== 'Admin'
                  const isBusy = busyUserId === user.id

                  return (
                    <tr key={user.id} className="hover:bg-surface-container-low/50">
                      <td className="py-3.5 pr-4">
                        <p className="font-bold text-on-primary-fixed">{user.fullName}</p>
                        <p className="text-xs text-on-surface-variant">
                          {user.email} · <span className="font-mono-tech">{user.phone}</span>
                        </p>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-0.5 text-xs font-bold ${roleBadge.className}`}
                        >
                          {roleBadge.label}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-on-surface-variant">
                        {user.organizationLabel}
                      </td>
                      <td className="py-3.5 pr-4">
                        {user.isActive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-tertiary-fixed px-2.5 py-0.5 text-xs font-bold text-tertiary">
                            <span className="h-1.5 w-1.5 rounded-full bg-tertiary" />
                            Hoạt động
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
                            Đã khóa
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 pr-4 font-mono-tech text-xs text-on-surface-variant">
                        {user.joinedAt}
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          {canChangeStaffRole && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleToggleStaffRole(user.id)}
                              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-on-primary-fixed transition-colors hover:bg-surface-container-low disabled:opacity-50"
                            >
                              {user.role === 'Staff' ? (
                                <>
                                  <ShieldOff
                                    className="h-3.5 w-3.5 text-amber-700"
                                    aria-hidden="true"
                                  />
                                  <span>Thu hồi Staff</span>
                                </>
                              ) : (
                                <>
                                  <Shield className="h-3.5 w-3.5 text-tertiary" aria-hidden="true" />
                                  <span>Cấp Staff</span>
                                </>
                              )}
                            </button>
                          )}

                          {canToggleActive ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleToggleActive(user.id)}
                              aria-label={user.isActive ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                              className={`group inline-flex h-8 items-center justify-center rounded-full border px-2 text-xs font-bold transition-all duration-300 hover:px-3 disabled:opacity-50 ${
                                user.isActive
                                  ? 'border-red-300 bg-red-50 text-red-700 hover:border-red-600 hover:bg-red-100'
                                  : 'border-on-primary-fixed bg-on-primary-fixed text-surface-container-lowest hover:bg-surface-container-lowest hover:text-on-primary-fixed'
                              }`}
                            >
                              {isBusy ? (
                                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
                              ) : user.isActive ? (
                                <>
                                  <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 group-hover:ml-1.5 group-hover:max-w-[48px] group-hover:opacity-100">
                                    Khóa
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Unlock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 group-hover:ml-1.5 group-hover:max-w-[64px] group-hover:opacity-100">
                                    Mở khóa
                                  </span>
                                </>
                              )}
                            </button>
                          ) : (
                            <span className="text-xs font-medium text-outline">Quản trị gốc</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Create Staff Modal */}
      {isCreateStaffOpen && (
        <div
          onClick={() => setIsCreateStaffOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-primary-fixed/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-staff-title"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-surface-container-lowest shadow-2xl"
          >
            <div className="flex shrink-0 items-start justify-between gap-4 px-6 pb-3 pt-6">
              <div>
                <span className="text-xs font-semibold tracking-wider text-secondary">
                  Staff Provisioning
                </span>
                <h3
                  id="create-staff-title"
                  className="mt-0.5 text-lg font-bold text-on-primary-fixed"
                >
                  Tạo tài khoản Kiểm định
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateStaffOpen(false)}
                aria-label="Đóng cửa sổ tạo tài khoản Staff"
                className="p-1 text-on-surface-variant transition-colors hover:text-on-primary-fixed"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-3.5 overflow-y-auto px-6 py-2">
              <div>
                <label
                  htmlFor="staff-fullname"
                  className="mb-1 block text-xs font-semibold text-on-primary-fixed"
                >
                  Họ và tên
                </label>
                <input
                  id="staff-fullname"
                  type="text"
                  value={newStaffName}
                  onChange={(event) => setNewStaffName(event.target.value)}
                  placeholder="Ví dụ: Nguyễn Hoàng Dũng"
                  className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="staff-email"
                  className="mb-1 block text-xs font-semibold text-on-primary-fixed"
                >
                  Email nội bộ
                </label>
                <input
                  id="staff-email"
                  type="email"
                  value={newStaffEmail}
                  onChange={(event) => setNewStaffEmail(event.target.value)}
                  placeholder="dung.staff@agritrace.vn"
                  className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="staff-phone"
                  className="mb-1 block text-xs font-semibold text-on-primary-fixed"
                >
                  Số điện thoại
                </label>
                <input
                  id="staff-phone"
                  type="text"
                  value={newStaffPhone}
                  onChange={(event) => setNewStaffPhone(event.target.value)}
                  placeholder="0905 112 889"
                  className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="staff-zone"
                  className="mb-1 block text-xs font-semibold text-on-primary-fixed"
                >
                  Khu vực phụ trách kiểm định
                </label>
                <input
                  id="staff-zone"
                  type="text"
                  value={newStaffZone}
                  onChange={(event) => setNewStaffZone(event.target.value)}
                  className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                />
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-outline-variant/30 px-6 py-3">
              <button
                type="button"
                onClick={() => setIsCreateStaffOpen(false)}
                className="rounded-full border border-outline-variant/60 px-4 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:border-on-primary-fixed hover:text-on-primary-fixed"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={isCreatingStaff}
                onClick={() => void handleCreateStaff()}
                className="inline-flex items-center gap-1.5 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:opacity-50"
              >
                {isCreatingStaff && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                <span>Tạo</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Circular "+" Action Button (Expands on Hover) */}
      <button
        type="button"
        onClick={() => setIsCreateStaffOpen(true)}
        aria-label="Tạo tài khoản Staff"
        className="group fixed bottom-6 right-6 z-40 flex h-14 min-w-14 items-center justify-center rounded-full border border-on-primary-fixed bg-on-primary-fixed px-4 text-surface-container-lowest shadow-lg transition-all duration-300 hover:bg-surface-container-lowest hover:px-5 hover:text-on-primary-fixed active:scale-95"
      >
        <Plus className="h-6 w-6 shrink-0" aria-hidden="true" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap text-xs font-bold tracking-wide opacity-0 transition-all duration-300 group-hover:ml-2 group-hover:max-w-[110px] group-hover:opacity-100">
          Tạo Staff
        </span>
      </button>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 right-6 z-50 flex items-center gap-2.5 rounded-full bg-on-primary-fixed px-5 py-3 text-sm font-semibold text-surface-container-lowest shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-primary-container" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </AdminPortalShell>
  )
}
