import { useRef, useState } from 'react'
import { AlertCircle, ArrowRight, History, Loader2, RefreshCw, Search, X } from 'lucide-react'
import { AdminPortalShell } from '../../components/admin/AdminPortalShell'
import { useAdminAuditLogs } from '../../hooks/useAdminPortal'
import type { AuditActionType } from '../../types/admin'

const ACTION_FILTERS: readonly { readonly key: 'All' | AuditActionType; readonly label: string }[] =
  [
    { key: 'All', label: 'Tất cả thao tác' },
    { key: 'ApproveCertification', label: 'Duyệt chứng nhận' },
    { key: 'TriggerBatchRecall', label: 'Thu hồi lô' },
    { key: 'ToggleUserActive', label: 'Khóa/Mở tài khoản' },
    { key: 'UpdateUserRole', label: 'Phân quyền Staff' },
    { key: 'ResolveViolation', label: 'Xử lý vi phạm' },
  ]

const ACTION_CHIP_CLASS: Record<AuditActionType, string> = {
  ApproveCertification: 'bg-tertiary-fixed text-tertiary',
  TriggerBatchRecall: 'bg-red-100 text-red-700',
  ToggleUserActive: 'bg-amber-100 text-amber-800',
  UpdateUserRole: 'bg-sky-100 text-sky-800',
  ResolveViolation: 'bg-primary-container text-on-primary-fixed',
}

export function AdminAuditLogsPage() {
  const {
    logs,
    totalCount,
    isLoading,
    error,
    actionFilter,
    searchQuery,
    reload,
    setActionFilter,
    setSearchQuery,
  } = useAdminAuditLogs()
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  const handleOpenSearch = () => {
    setIsSearchOpen(true)
    window.setTimeout(() => searchInputRef.current?.focus(), 60)
  }

  return (
    <AdminPortalShell
      pageTitle="Nhật ký Kiểm toán"
      pageSubtitle="Tra cứu toàn bộ lịch sử thao tác nhạy cảm trên hệ thống: ai duyệt chứng nhận, ai thu hồi lô, ai khóa tài khoản kèm đối chiếu giá trị cũ → mới."
      headerRight={
        <div
          className={`relative flex h-10 items-center overflow-hidden rounded-full border bg-surface-container-low transition-all duration-300 ease-out ${
            isSearchOpen || searchQuery
              ? 'w-72 border-on-primary-fixed bg-surface-container-lowest pr-2'
              : 'w-10 border-outline-variant/60 hover:border-on-primary-fixed'
          }`}
        >
          <button
            type="button"
            onClick={handleOpenSearch}
            aria-label="Mở tìm kiếm nhật ký kiểm toán"
            aria-expanded={isSearchOpen || Boolean(searchQuery)}
            title="Tìm nhật ký"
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
            placeholder="Tìm người thực hiện, mã lô, lý do..."
            aria-label="Tìm kiếm nhật ký kiểm toán"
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

      {/* Filter Pills */}
      <section className="flex items-center gap-2 overflow-x-auto pb-1" aria-label="Lọc loại thao tác">
        {ACTION_FILTERS.map((tab) => {
          const isActive = actionFilter === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActionFilter(tab.key)}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? 'border-on-primary-fixed bg-on-primary-fixed text-surface-container-lowest'
                  : 'border-outline-variant/50 bg-surface-container-lowest text-on-surface-variant hover:border-on-primary-fixed hover:text-on-primary-fixed'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </section>

      {/* Audit Ledger Table */}
      <section className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold tracking-wider text-secondary">
              Immutable Audit Trail
            </span>
            <h2 className="text-lg font-bold text-on-primary-fixed">
              Bản ghi kiểm toán ({logs.length} / {totalCount})
            </h2>
          </div>
          <History className="h-5 w-5 text-secondary" aria-hidden="true" />
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-xs text-on-surface-variant">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-tertiary" aria-hidden="true" />
              Đang tải nhật ký kiểm toán từ hệ thống...
            </span>
          </div>
        ) : logs.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-bold text-on-primary-fixed">
              Không tìm thấy bản ghi kiểm toán nào phù hợp
            </p>
            <p className="mt-1 text-xs text-on-surface-variant">
              Thử đổi bộ lọc thao tác hoặc xóa từ khóa tìm kiếm để xem đầy đủ lịch sử.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-outline-variant/40 text-xs font-semibold text-on-surface-variant">
                  <th className="pb-3 pr-4">Thời gian</th>
                  <th className="pb-3 pr-4">Người thực hiện</th>
                  <th className="pb-3 pr-4">Hành động &amp; Đối tượng</th>
                  <th className="pb-3 pr-4">Thay đổi (Giá trị cũ → Mới)</th>
                  <th className="pb-3">Ghi chú / Lý do</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {logs.map((log) => (
                  <tr key={log.id} className="align-top hover:bg-surface-container-low/50">
                    <td className="whitespace-nowrap py-4 pr-4 font-mono-tech text-xs text-on-surface-variant">
                      {log.occurredAt}
                    </td>
                    <td className="whitespace-nowrap py-4 pr-4">
                      <p className="font-bold text-on-primary-fixed">{log.actorName}</p>
                      <span
                        className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          log.actorRole === 'Admin'
                            ? 'bg-on-primary-fixed text-surface-container-lowest'
                            : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {log.actorRole}
                      </span>
                    </td>
                    <td className="py-4 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${ACTION_CHIP_CLASS[log.actionType]}`}
                      >
                        {log.actionLabel}
                      </span>
                      <p className="mt-1.5 text-xs font-semibold text-on-primary-fixed">
                        {log.targetLabel}
                      </p>
                    </td>
                    <td className="py-4 pr-4">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono-tech text-[11px]">
                        <span className="rounded-md bg-red-50 px-2 py-1 text-red-700 ring-1 ring-red-200/70">
                          {log.oldValue}
                        </span>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0 text-on-surface-variant"
                          aria-hidden="true"
                        />
                        <span className="rounded-md bg-tertiary-fixed/70 px-2 py-1 font-semibold text-tertiary ring-1 ring-tertiary/20">
                          {log.newValue}
                        </span>
                      </div>
                    </td>
                    <td className="max-w-xs py-4 text-xs leading-relaxed text-on-surface-variant">
                      {log.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AdminPortalShell>
  )
}
