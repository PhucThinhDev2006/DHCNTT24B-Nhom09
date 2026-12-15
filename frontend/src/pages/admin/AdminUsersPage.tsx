import {
  CheckCircle2,
  Lock,
  Search,
  Shield,
  ShieldOff,
  Unlock,
  UserPlus,
  X,
} from 'lucide-react'
import { AdminPortalShell } from '../../components/admin/AdminPortalShell'
import { useAdminUsers } from '../../hooks/useAdminPortal'
import type { PlatformRole } from '../../types/admin'

const ROLE_TABS: readonly { readonly key: 'All' | PlatformRole; readonly label: string }[] = [
  { key: 'All', label: 'Tất cả' },
  { key: 'Customer', label: 'Khách hàng (Customer)' },
  { key: 'Cooperative', label: 'Hợp tác xã (Cooperative)' },
  { key: 'Staff', label: 'Kiểm định (Staff)' },
  { key: 'Admin', label: 'Quản trị (Admin)' },
]

const ROLE_BADGE: Record<PlatformRole, { readonly label: string; readonly className: string }> = {
  Admin: { label: 'Admin', className: 'bg-on-primary-fixed text-surface-container-lowest' },
  Staff: { label: 'Staff', className: 'bg-sky-100 text-sky-800' },
  Cooperative: { label: 'Cooperative', className: 'bg-tertiary-fixed text-tertiary' },
  Customer: { label: 'Customer', className: 'bg-surface-container-high text-on-surface-variant' },
}

export function AdminUsersPage() {
  const {
    users,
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
  } = useAdminUsers()

  return (
    <AdminPortalShell
      pageTitle="Quản lý Tài khoản & Quyền"
      pageSubtitle="Quản trị người dùng 4 vai trò (Customer, Cooperative, Staff, Admin), tạo/cấp/thu hồi quyền Staff và khóa/mở khóa tài khoản vi phạm."
      headerRight={
        <>
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Tìm tên, email, SĐT..."
              aria-label="Tìm kiếm tài khoản người dùng"
              className="w-full rounded-full border border-outline-variant/60 bg-surface-container-low py-2 pl-10 pr-4 text-xs text-on-surface placeholder:text-outline focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none sm:text-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => setIsCreateStaffOpen(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Tạo tài khoản Staff</span>
          </button>
        </>
      }
    >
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
                <th className="pb-3 pr-4">Trạng thái (IsActive)</th>
                <th className="pb-3 pr-4">Ngày tham gia</th>
                <th className="pb-3 text-right">Phân quyền &amp; Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {users.map((user) => {
                const roleBadge = ROLE_BADGE[user.role]
                const canChangeStaffRole = user.role === 'Customer' || user.role === 'Staff'
                const canToggleActive = user.role !== 'Admin'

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
                            onClick={() => handleToggleStaffRole(user.id)}
                            className="inline-flex items-center gap-1 rounded-full border border-outline-variant/60 bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold text-on-primary-fixed transition-colors hover:border-on-primary-fixed"
                          >
                            {user.role === 'Staff' ? (
                              <>
                                <ShieldOff className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                                <span>Thu hồi Staff</span>
                              </>
                            ) : (
                              <>
                                <Shield className="h-3.5 w-3.5 text-tertiary" aria-hidden="true" />
                                <span>Cấp quyền Staff</span>
                              </>
                            )}
                          </button>
                        )}

                        {canToggleActive ? (
                          <button
                            type="button"
                            onClick={() => handleToggleActive(user.id)}
                            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                              user.isActive
                                ? 'border-red-300 bg-red-50 text-red-700 hover:border-red-600 hover:bg-red-100'
                                : 'border-on-primary-fixed bg-on-primary-fixed text-surface-container-lowest hover:bg-surface-container-lowest hover:text-on-primary-fixed'
                            }`}
                          >
                            {user.isActive ? (
                              <>
                                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Khóa</span>
                              </>
                            ) : (
                              <>
                                <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Mở khóa</span>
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
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Create Staff Modal */}
      {isCreateStaffOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-primary-fixed/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-staff-title"
        >
          <div className="w-full max-w-md rounded-3xl border border-outline-variant/40 bg-surface-container-lowest p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold tracking-wider text-secondary">
                  Staff Provisioning
                </span>
                <h3
                  id="create-staff-title"
                  className="mt-0.5 text-lg font-bold text-on-primary-fixed"
                >
                  Tạo tài khoản Nhân viên Kiểm định
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateStaffOpen(false)}
                aria-label="Đóng cửa sổ tạo tài khoản Staff"
                className="text-on-surface-variant transition-colors hover:text-on-primary-fixed"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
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

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsCreateStaffOpen(false)}
                className="rounded-full border border-outline-variant/60 px-4 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:border-on-primary-fixed hover:text-on-primary-fixed"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleCreateStaff}
                className="rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
              >
                Tạo tài khoản Staff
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
    </AdminPortalShell>
  )
}
