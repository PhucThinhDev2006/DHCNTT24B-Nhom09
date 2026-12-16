import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import type { OrderApiDto } from '../../api/ordersApi'
import { ORGANIC_EASE } from '../../lib/motion'
import type { CoopBatchRecord } from '../../types/cooperative'

interface DonutSlice {
  readonly key: string
  readonly label: string
  readonly count: number
  readonly color: string
  readonly dotClass: string
}

export interface CoopDonutSummaryCardProps {
  readonly batches: readonly CoopBatchRecord[]
  readonly orders: readonly OrderApiDto[]
  readonly isLoading: boolean
}

const RADIUS = 54
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function CoopDonutSummaryCard({
  batches,
  orders,
  isLoading,
}: CoopDonutSummaryCardProps) {
  const [activeTab, setActiveTab] = useState<'batches' | 'orders'>('batches')
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)

  const slices = useMemo<readonly DonutSlice[]>(() => {
    if (activeTab === 'batches') {
      const harvested = batches.filter((b) => b.status === 'Harvested').length
      const growing = batches.filter((b) => b.status === 'Growing').length
      const soldOut = batches.filter((b) => b.status === 'SoldOut').length
      const alertCount = batches.filter(
        (b) => b.status === 'Recall' || b.status === 'Expired',
      ).length
      return [
        {
          key: 'harvested',
          label: 'Đang mở bán',
          count: harvested,
          color: '#15520D',
          dotClass: 'bg-[#15520D]',
        },
        {
          key: 'growing',
          label: 'Đang canh tác',
          count: growing,
          color: '#6B9A3A',
          dotClass: 'bg-[#6B9A3A]',
        },
        {
          key: 'soldOut',
          label: 'Đã bán hết',
          count: soldOut,
          color: '#C78A22',
          dotClass: 'bg-[#C78A22]',
        },
        {
          key: 'alert',
          label: 'Thu hồi / Hết hạn',
          count: alertCount,
          color: '#BA1A1A',
          dotClass: 'bg-[#BA1A1A]',
        },
      ]
    }

    const pending = orders.filter(
      (o) => o.status === 'Pending' || o.status === 'Confirmed',
    ).length
    const inTransit = orders.filter(
      (o) => o.status === 'Packing' || o.status === 'Shipping',
    ).length
    const completed = orders.filter((o) => o.status === 'Completed').length
    const cancelled = orders.filter((o) => o.status === 'Cancelled').length

    return [
      {
        key: 'completed',
        label: 'Hoàn tất',
        count: completed,
        color: '#15520D',
        dotClass: 'bg-[#15520D]',
      },
      {
        key: 'pending',
        label: 'Chờ xác nhận',
        count: pending,
        color: '#C78A22',
        dotClass: 'bg-[#C78A22]',
      },
      {
        key: 'inTransit',
        label: 'Đóng gói / Giao',
        count: inTransit,
        color: '#2563EB',
        dotClass: 'bg-[#2563EB]',
      },
      {
        key: 'cancelled',
        label: 'Đã hủy',
        count: cancelled,
        color: '#BA1A1A',
        dotClass: 'bg-[#BA1A1A]',
      },
    ]
  }, [activeTab, batches, orders])

  const total = slices.reduce((sum, s) => sum + s.count, 0)
  const hoveredSlice = slices.find((s) => s.key === hoveredKey) ?? null

  const segments = useMemo(() => {
    if (total === 0) return []
    const nonZero = slices.filter((s) => s.count > 0)
    const gap = nonZero.length > 1 ? 3.5 : 0
    return nonZero.reduce<
      readonly {
        readonly slice: DonutSlice
        readonly dashLength: number
        readonly dashOffset: number
      }[]
    >((acc, slice) => {
      const prevUsed = acc.reduce((sum, item) => sum + item.dashLength + gap, 0)
      const rawLength = (slice.count / total) * CIRCUMFERENCE
      const dashLength = Math.max(0, rawLength - gap)
      return [...acc, { slice, dashLength, dashOffset: -prevUsed }]
    }, [])
  }, [slices, total])

  return (
    <div className="flex h-full flex-col justify-between gap-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-semibold tracking-wider text-secondary">
            Distribution
          </span>
          <h2 className="text-sm font-bold text-on-primary-fixed">
            {activeTab === 'batches' ? 'Cơ cấu Lô canh tác' : 'Cơ cấu Đơn hàng'}
          </h2>
        </div>

        {/* Minimal Text Mode Switcher Separated by Vertical Divider */}
        <div
          role="tablist"
          aria-label="Chọn loại biểu đồ tròn"
          className="inline-flex items-center gap-2.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'batches'}
            onClick={() => {
              setActiveTab('batches')
              setHoveredKey(null)
            }}
            className={`text-xs transition-colors ${
              activeTab === 'batches'
                ? 'font-bold text-on-primary-fixed'
                : 'font-medium text-on-surface-variant hover:text-on-primary-fixed'
            }`}
          >
            Lô hàng
          </button>
          <span aria-hidden="true" className="h-3.5 w-px bg-outline-variant/80" />
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'orders'}
            onClick={() => {
              setActiveTab('orders')
              setHoveredKey(null)
            }}
            className={`text-xs transition-colors ${
              activeTab === 'orders'
                ? 'font-bold text-on-primary-fixed'
                : 'font-medium text-on-surface-variant hover:text-on-primary-fixed'
            }`}
          >
            Đơn hàng
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-1 items-center justify-center py-4">
          <div className="h-32 w-32 animate-pulse rounded-full border-[14px] border-surface-container-low" />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          {/* Animated SVG Donut Ring */}
          <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
            <svg
              viewBox="0 0 140 140"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={
                activeTab === 'batches'
                  ? `Biểu đồ tròn cơ cấu ${total} lô canh tác`
                  : `Biểu đồ tròn cơ cấu ${total} đơn hàng`
              }
            >
              {/* Background Track */}
              <circle
                cx="70"
                cy="70"
                r={RADIUS}
                fill="none"
                stroke="#EAECE6"
                strokeWidth="14"
              />

              {segments.map(({ slice, dashLength, dashOffset }) => {
                const isHovered = hoveredKey === slice.key
                const isDimmed = hoveredKey !== null && !isHovered
                return (
                  <motion.circle
                    key={`${activeTab}-${slice.key}`}
                    cx="70"
                    cy="70"
                    r={RADIUS}
                    fill="none"
                    stroke={slice.color}
                    strokeWidth={isHovered ? 17 : 14}
                    strokeLinecap="round"
                    strokeDasharray={`${dashLength} ${CIRCUMFERENCE}`}
                    initial={{ strokeDashoffset: CIRCUMFERENCE }}
                    animate={{
                      strokeDashoffset: dashOffset,
                      opacity: isDimmed ? 0.35 : 1,
                    }}
                    transition={{ duration: 0.75, ease: ORGANIC_EASE }}
                    onMouseEnter={() => setHoveredKey(slice.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    className="cursor-pointer transition-[stroke-width] duration-200"
                  />
                )
              })}
            </svg>

            {/* Center Label */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono-tech text-2xl font-extrabold leading-none text-on-primary-fixed tabular-nums">
                {hoveredSlice ? hoveredSlice.count : total}
              </span>
              <span className="mt-1 max-w-[82px] truncate text-[10px] font-semibold text-on-surface-variant">
                {hoveredSlice
                  ? `${total > 0 ? Math.round((hoveredSlice.count / total) * 100) : 0}%`
                  : activeTab === 'batches'
                    ? 'Tổng số lô'
                    : 'Tổng đơn'}
              </span>
            </div>
          </div>

          {/* Interactive Legend */}
          <div className="w-full min-w-0 flex-1 space-y-2">
            {slices.map((slice) => {
              const pct = total > 0 ? Math.round((slice.count / total) * 100) : 0
              const isHovered = hoveredKey === slice.key
              return (
                <div
                  key={slice.key}
                  onMouseEnter={() => setHoveredKey(slice.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs transition-colors ${
                    isHovered ? 'bg-surface-container-low' : ''
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${slice.dotClass}`} />
                    <span className="truncate font-medium text-on-surface">{slice.label}</span>
                  </span>
                  <span className="font-mono-tech shrink-0 text-[11px] font-bold text-on-primary-fixed tabular-nums">
                    {slice.count}{' '}
                    <span className="font-normal text-on-surface-variant">({pct}%)</span>
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export interface CoopInventoryBarChartCardProps {
  readonly batches: readonly CoopBatchRecord[]
  readonly isLoading: boolean
}

export function CoopInventoryBarChartCard({
  batches,
  isLoading,
}: CoopInventoryBarChartCardProps) {
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null)

  const rows = useMemo(() => {
    const grouped = new Map<
      string,
      { productName: string; available: number; initial: number; batchCount: number }
    >()
    for (const batch of batches) {
      if (batch.status !== 'Harvested') continue
      const existing = grouped.get(batch.productId) ?? {
        productName: batch.productName,
        available: 0,
        initial: 0,
        batchCount: 0,
      }
      grouped.set(batch.productId, {
        productName: batch.productName,
        available: existing.available + batch.availableQuantityKg,
        initial: existing.initial + Math.max(batch.initialQuantityKg, batch.availableQuantityKg),
        batchCount: existing.batchCount + 1,
      })
    }
    return [...grouped.values()]
      .sort((a, b) => b.available - a.available)
      .slice(0, 6)
  }, [batches])

  const maxAvailable = rows.reduce((max, r) => Math.max(max, r.available), 1)

  return (
    <div className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold tracking-wider text-secondary">
            Stock Analytics
          </span>
          <h2 className="text-lg font-bold text-on-primary-fixed">
            Biểu đồ tồn kho nông sản đang mở bán (Top {rows.length})
          </h2>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-medium text-on-surface-variant">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-tertiary" />
            Còn hàng
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-ocop-amber" />
            Sắp hết
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="h-9 animate-pulse rounded-xl bg-surface-container-low" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-outline-variant/60 p-6 text-center text-xs text-on-surface-variant">
          Chưa có lô nông sản nào đang mở bán để thống kê tồn kho.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-8 gap-y-3.5 md:grid-cols-2">
          {rows.map((row, idx) => {
            const fillRatio = Math.max(4, Math.round((row.available / maxAvailable) * 100))
            const stockHealthPct =
              row.initial > 0 ? Math.round((row.available / row.initial) * 100) : 100
            const barColor =
              stockHealthPct < 15
                ? 'bg-error'
                : stockHealthPct < 35
                  ? 'bg-ocop-amber'
                  : 'bg-tertiary'
            const isHovered = hoveredProduct === row.productName

            return (
              <div
                key={row.productName}
                onMouseEnter={() => setHoveredProduct(row.productName)}
                onMouseLeave={() => setHoveredProduct(null)}
                className={`space-y-1.5 rounded-xl p-2 transition-colors ${
                  isHovered ? 'bg-surface-container-low/80' : ''
                }`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <p className="truncate text-xs font-bold text-on-primary-fixed">
                    {row.productName}
                  </p>
                  <span className="font-mono-tech shrink-0 text-xs font-bold text-on-surface tabular-nums">
                    {row.available.toLocaleString('vi-VN')}/{row.initial.toLocaleString('vi-VN')}
                    <span className="mx-1.5 font-normal text-outline-variant">|</span>
                    <span className="font-semibold text-on-surface-variant">{stockHealthPct}%</span>
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container-low">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${fillRatio}%` }}
                    transition={{ duration: 0.75, delay: idx * 0.06, ease: ORGANIC_EASE }}
                    className={`h-full rounded-full ${barColor}`}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
