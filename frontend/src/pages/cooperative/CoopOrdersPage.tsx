import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  MapPin,
  PackageCheck,
  QrCode,
  RefreshCw,
  Truck,
  User,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { CooperativePortalShell } from '../../components/cooperative/CooperativePortalShell'
import { useCoopOrders } from '../../hooks/useCooperativePortal'
import type { CoopOrderStatus } from '../../types/cooperative'

const FILTER_TABS: readonly { readonly key: 'All' | CoopOrderStatus; readonly label: string }[] = [
  { key: 'All', label: 'Tất cả' },
  { key: 'Pending', label: 'Chờ xác nhận' },
  { key: 'Confirmed', label: 'Đã xác nhận' },
  { key: 'Packing', label: 'Đóng gói' },
  { key: 'Shipping', label: 'Đang giao' },
  { key: 'Completed', label: 'Hoàn tất' },
  { key: 'Cancelled', label: 'Đã hủy' },
]

const STATUS_META: Record<
  CoopOrderStatus,
  { readonly label: string; readonly badgeClass: string; readonly stepIndex: number }
> = {
  Pending: {
    label: 'Chờ xác nhận',
    badgeClass: 'bg-amber-100 text-amber-800',
    stepIndex: 0,
  },
  Confirmed: {
    label: 'Đã xác nhận',
    badgeClass: 'bg-primary-container text-on-primary-fixed',
    stepIndex: 1,
  },
  Packing: {
    label: 'Đang đóng gói',
    badgeClass: 'bg-secondary-container text-on-secondary-container',
    stepIndex: 2,
  },
  Shipping: {
    label: 'Đang giao hàng',
    badgeClass: 'bg-sky-100 text-sky-800',
    stepIndex: 3,
  },
  Completed: {
    label: 'Hoàn tất',
    badgeClass: 'bg-tertiary-fixed text-tertiary',
    stepIndex: 4,
  },
  Cancelled: {
    label: 'Đã hủy',
    badgeClass: 'bg-red-100 text-red-700',
    stepIndex: -1,
  },
}

const FULFILLMENT_STEPS: readonly string[] = [
  'Chờ xác nhận',
  'Đã xác nhận',
  'Đóng gói',
  'Giao hàng',
  'Hoàn tất',
]

export function CoopOrdersPage() {
  const {
    isLoading,
    errorMessage,
    advancingOrderId,
    orders,
    statusFilter,
    counts,
    toastMessage,
    setStatusFilter,
    handleAdvanceStatus,
    getNextStepAction,
    reload,
  } = useCoopOrders()

  const actionNeededCount = counts.Pending + counts.Confirmed + counts.Packing

  return (
    <CooperativePortalShell
      pageTitle="Xử lý Đơn hàng"
      pageSubtitle="Theo dõi đơn hàng chứa nông sản của Hợp tác xã và chuyển tiến độ từng bước từ xác nhận đến hoàn tất."
      headerRight={
        <>
          <span className="inline-flex items-center gap-2 rounded-full border border-outline-variant/50 bg-surface-container-low px-4 py-2 text-xs font-semibold text-on-primary-fixed">
            <ClipboardList className="h-4 w-4 text-secondary" aria-hidden="true" />
            <span>{actionNeededCount} đơn cần xử lý</span>
          </span>
          <Link
            to="/cooperative/batches"
            className="inline-flex items-center gap-2 rounded-full border border-outline-variant/60 bg-surface-container-lowest px-4 py-2 text-xs font-semibold text-on-primary-fixed transition-colors hover:border-on-primary-fixed"
          >
            <PackageCheck className="h-4 w-4" aria-hidden="true" />
            <span>Kiểm tra tồn kho lô</span>
          </Link>
        </>
      }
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

      {/* Status Filter Pills */}
      <section
        aria-label="Bộ lọc trạng thái đơn hàng HTX"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {FILTER_TABS.map((tab) => {
          const isActive = statusFilter === tab.key
          const count = counts[tab.key]
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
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
                {count}
              </span>
            </button>
          )
        })}
      </section>

      {/* Orders List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-2xl border border-outline-variant/40 bg-surface-container-lowest"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <section className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant">
            <Truck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-on-primary-fixed">
              {counts.All === 0
                ? 'Hợp tác xã chưa có đơn hàng nào'
                : 'Chưa có đơn hàng ở trạng thái này'}
            </h2>
            <p className="text-sm text-on-surface-variant">
              {counts.All === 0
                ? 'Khi khách hàng đặt mua nông sản từ các lô đã thu hoạch, đơn hàng sẽ tự động xuất hiện tại đây.'
                : 'Bạn có thể chuyển sang tab khác hoặc xem toàn bộ danh sách đơn hàng của Hợp tác xã.'}
            </p>
          </div>
          {statusFilter !== 'All' && (
            <button
              type="button"
              onClick={() => setStatusFilter('All')}
              className="mt-2 inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
            >
              Xem tất cả đơn hàng
            </button>
          )}
        </section>
      ) : (
        <section className="space-y-4">
          {orders.map((order) => {
            const statusInfo = STATUS_META[order.status]
            const nextAction = getNextStepAction(order.status)
            const isAdvancing = advancingOrderId === order.id

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-2xl border border-outline-variant/40 bg-surface-container-lowest"
              >
                {/* Card Top Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/35 bg-surface-container-low/60 px-6 py-3.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono-tech text-sm font-bold text-on-primary-fixed">
                      {order.orderCode}
                    </span>
                    <span className="text-xs text-outline">·</span>
                    <span className="text-xs text-on-surface-variant">
                      Đặt lúc {order.createdAt}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${statusInfo.badgeClass}`}
                  >
                    {statusInfo.label}
                  </span>
                </div>

                {/* Main Content */}
                <div className="space-y-5 p-6">
                  {/* Step-by-step progress strip */}
                  {statusInfo.stepIndex >= 0 && (
                    <div className="grid grid-cols-5 gap-2">
                      {FULFILLMENT_STEPS.map((stepLabel, idx) => {
                        const isDone = idx <= statusInfo.stepIndex
                        const isCurrent = idx === statusInfo.stepIndex
                        return (
                          <div key={stepLabel} className="space-y-1.5">
                            <div
                              className={`h-1.5 w-full rounded-full ${
                                isDone ? 'bg-tertiary' : 'bg-surface-container-high'
                              }`}
                            />
                            <p
                              className={`truncate text-[11px] font-semibold ${
                                isCurrent
                                  ? 'text-on-primary-fixed'
                                  : isDone
                                    ? 'text-tertiary'
                                    : 'text-outline'
                              }`}
                            >
                              {idx + 1}. {stepLabel}
                            </p>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* Customer & Delivery Details */}
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl bg-surface-container-low/70 px-4 py-3 text-xs text-on-surface-variant">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-on-primary-fixed">
                      <User className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                      {order.customerName}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                      {order.destinationLabel}
                    </span>
                  </div>

                  {/* Line Items */}
                  <div className="divide-y divide-outline-variant/30 rounded-xl border border-outline-variant/35">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${order.id}-${item.batchCode}-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <p className="text-sm font-bold text-on-primary-fixed">
                            {item.productName}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                            <Link
                              to={`/trace/${encodeURIComponent(item.batchCode)}`}
                              className="inline-flex items-center gap-1 rounded-full bg-surface-container-low px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold text-tertiary transition-colors hover:bg-tertiary-fixed"
                            >
                              <QrCode className="h-3 w-3" aria-hidden="true" />
                              <span>Lô {item.batchCode}</span>
                            </Link>
                            <span>·</span>
                            <span>Số lượng: {item.quantityText}</span>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-on-primary-fixed">
                          {item.lineTotalText}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Footer Row */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-outline-variant/35 pt-4">
                    <div>
                      <span className="text-xs text-on-surface-variant">Tổng giá trị đơn</span>
                      <p className="text-lg font-extrabold text-on-primary-fixed">
                        {order.totalText}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {nextAction ? (
                        <button
                          type="button"
                          disabled={isAdvancing}
                          onClick={() => void handleAdvanceStatus(order.id)}
                          className="inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:opacity-60"
                        >
                          <span>{isAdvancing ? 'Đang cập nhật...' : nextAction.label}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      ) : order.status === 'Completed' ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-tertiary-fixed px-4 py-2 text-xs font-bold text-tertiary">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>Đơn đã hoàn tất</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-surface-container-low px-4 py-2 text-xs font-semibold text-on-surface-variant">
                          Đơn hàng đã hủy
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </section>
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
    </CooperativePortalShell>
  )
}
