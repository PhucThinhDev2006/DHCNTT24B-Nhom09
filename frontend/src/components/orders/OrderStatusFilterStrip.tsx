import { ORDER_FILTER_TABS } from '../../data/ordersData'
import type { OrderFilterKey } from '../../types/orders'

export interface OrderStatusFilterStripProps {
  readonly activeFilter: OrderFilterKey
  readonly counts: Record<OrderFilterKey, number>
  readonly onSelectFilter: (filter: OrderFilterKey) => void
}

export function OrderStatusFilterStrip({
  activeFilter,
  counts,
  onSelectFilter,
}: OrderStatusFilterStripProps) {
  return (
    <section
      aria-label="Lọc đơn hàng theo trạng thái"
      className="flex items-center gap-2.5 overflow-x-auto pb-2"
    >
      {ORDER_FILTER_TABS.map((tab) => {
        const isActive = activeFilter === tab.key
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onSelectFilter(tab.key)}
            aria-pressed={isActive}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-colors ${
              isActive
                ? 'bg-on-primary-fixed text-surface-container-lowest'
                : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-lowest hover:text-on-primary-fixed'
            }`}
          >
            {tab.label} ({counts[tab.key]})
          </button>
        )
      })}
    </section>
  )
}
