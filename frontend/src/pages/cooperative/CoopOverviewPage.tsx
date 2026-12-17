import { useEffect } from 'react'
import { AlertCircle, BadgeCheck, Package, QrCode, RefreshCw, Sprout, Truck, Wallet } from 'lucide-react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { Link } from 'react-router-dom'
import {
  CoopDonutSummaryCard,
  CoopInventoryBarChartCard,
} from '../../components/cooperative/CoopOverviewCharts'
import { CooperativePortalShell } from '../../components/cooperative/CooperativePortalShell'
import { useCoopOverview } from '../../hooks/useCooperativePortal'

interface AnimatedCounterProps {
  readonly value: number
  readonly decimals?: number
  readonly duration?: number
}

function AnimatedCounter({ value, decimals = 0, duration = 0.95 }: AnimatedCounterProps) {
  const count = useMotionValue(0)
  const formatted = useTransform(count, (latest) =>
    decimals > 0
      ? latest.toFixed(decimals).replace('.', ',')
      : Math.round(latest).toLocaleString('vi-VN'),
  )

  useEffect(() => {
    const controls = animate(count, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
    })
    return () => controls.stop()
  }, [count, value, duration])

  return <motion.span className="tabular-nums">{formatted}</motion.span>
}

export function CoopOverviewPage() {
  const {
    isLoading,
    errorMessage,
    certifications,
    batches,
    orders,
    activeSellingBatchesCount,
    growingBatchesCount,
    pendingOrdersCount,
    totalOrdersCount,
    completedRevenueVnd,
    totalRevenueVnd,
    reload,
  } = useCoopOverview()

  const expiringCert = certifications.find((c) => c.status === 'ExpiringSoon')
  const revenueDisplayVnd = completedRevenueVnd > 0 ? completedRevenueVnd : totalRevenueVnd
  const useMillions = revenueDisplayVnd >= 1_000_000
  const revenueValue = useMillions
    ? Number((revenueDisplayVnd / 1_000_000).toFixed(1))
    : Math.round(revenueDisplayVnd)

  return (
    <CooperativePortalShell
      pageTitle="Tổng quan"
      pageSubtitle="Theo dõi trạng thái thẩm định, chứng nhận còn hạn, lô canh tác PHI và đơn hàng cần xử lý."
      headerRight={
        <Link
          to="/cooperative/batches"
          className="inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
        >
          <Sprout className="h-4 w-4" aria-hidden="true" />
          <span>Quản lý Lô &amp; Nhật ký</span>
        </Link>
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

      {/* Top Row: 3 Square KPI Cards (Left) + Real-Data Donut Chart Card (Right) */}
      <section
        aria-label="Chỉ số KPI và biểu đồ cơ cấu Hợp tác xã"
        className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-12"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 xl:col-span-7">
          <div className="flex aspect-square flex-col justify-between rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-5">
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-tertiary">
                <Package className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="rounded-full bg-surface-container-low px-2.5 py-1 text-[11px] font-semibold text-on-surface-variant">
                +<AnimatedCounter value={growingBatchesCount} duration={0.85} /> đang canh tác
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                Lô đang mở bán
              </span>
              <p className="text-2xl font-extrabold leading-tight text-on-primary-fixed">
                {isLoading ? '—' : <><AnimatedCounter value={activeSellingBatchesCount} duration={0.8} /> lô</>}
              </p>
            </div>
          </div>

          <div className="flex aspect-square flex-col justify-between rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-5">
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ocop-honey text-ocop-amber">
                <Truck className="h-4 w-4" aria-hidden="true" />
              </span>
              <Link
                to="/cooperative/orders"
                className="pt-1 text-xs font-bold text-tertiary hover:underline"
              >
                Xử lý ngay →
              </Link>
            </div>
            <div className="space-y-0.5">
              <span className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                Đơn chờ xử lý
              </span>
              <p className="text-2xl font-extrabold leading-tight text-on-primary-fixed">
                {isLoading ? '—' : <><AnimatedCounter value={pendingOrdersCount} duration={0.85} /> đơn</>}
              </p>
            </div>
          </div>

          <div className="flex aspect-square flex-col justify-between rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-5">
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-tertiary">
                <Wallet className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="rounded-full bg-tertiary-fixed/70 px-2.5 py-1 text-[11px] font-bold text-on-tertiary-fixed">
                <AnimatedCounter value={totalOrdersCount} duration={0.9} /> đơn
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                {completedRevenueVnd > 0 ? 'Doanh thu hoàn tất' : 'Tổng giá trị đơn'}
              </span>
              <p className="whitespace-nowrap text-2xl font-extrabold leading-tight text-on-primary-fixed">
                {isLoading ? (
                  '—'
                ) : useMillions ? (
                  <>
                    <AnimatedCounter value={revenueValue} decimals={1} duration={1.15} /> triệu đ
                  </>
                ) : (
                  <>
                    <AnimatedCounter value={revenueValue} decimals={0} duration={1.15} /> đ
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="xl:col-span-5">
          <CoopDonutSummaryCard batches={batches} orders={orders} isLoading={isLoading} />
        </div>
      </section>

      {/* Inventory Bar Chart */}
      <CoopInventoryBarChartCard batches={batches} isLoading={isLoading} />

      {/* Main 2-Column Operations Grid */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Certification Health & Expiry Monitor */}
        <div className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6 xl:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold tracking-wider text-secondary">
                Certifications
              </span>
              <h2 className="text-lg font-bold text-on-primary-fixed">
                Tình trạng chứng nhận ({certifications.length})
              </h2>
            </div>
            <Link
              to="/cooperative/profile"
              className="text-xs font-bold text-on-primary-fixed hover:underline"
            >
              Nộp / gia hạn →
            </Link>
          </div>

          {expiringCert && (
            <div className="rounded-xl border border-ocop-amber/35 bg-ocop-honey p-3.5 text-xs text-on-primary-fixed">
              <p className="font-bold text-ocop-amber">
                Cần gia hạn sớm: {expiringCert.type} ({expiringCert.code})
              </p>
              <p className="mt-0.5 text-on-surface-variant">
                Còn {expiringCert.daysRemaining} ngày trước khi hết hạn ({expiringCert.expiresAt}).
                Nếu hết hạn, các lô gắn chứng nhận này sẽ tạm ngưng mở bán.
              </p>
            </div>
          )}

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-16 animate-pulse rounded-xl bg-surface-container-low"
                />
              ))}
            </div>
          ) : certifications.length === 0 ? (
            <div className="rounded-xl border border-dashed border-outline-variant/60 p-6 text-center text-xs text-on-surface-variant">
              Chưa có hồ sơ chứng nhận nào. Hãy vào mục{' '}
              <Link to="/cooperative/profile" className="font-bold text-tertiary hover:underline">
                Hồ sơ HTX &amp; Chứng nhận
              </Link>{' '}
              để nộp hồ sơ thẩm định.
            </div>
          ) : (
            <div className="space-y-3">
              {certifications.slice(0, 6).map((cert) => {
                const badgeClass =
                  cert.status === 'Approved'
                    ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                    : cert.status === 'ExpiringSoon'
                      ? 'bg-ocop-honey text-ocop-amber'
                      : cert.status === 'Rejected' || cert.status === 'Expired'
                        ? 'bg-error-container text-error'
                        : 'bg-surface-container text-on-surface-variant'
                const statusText =
                  cert.status === 'Approved'
                    ? 'Còn hạn'
                    : cert.status === 'ExpiringSoon'
                      ? `Sắp hết hạn (${cert.daysRemaining} ngày)`
                      : cert.status === 'Rejected'
                        ? 'Bị từ chối'
                        : cert.status === 'Expired'
                          ? 'Hết hạn'
                          : 'Chờ thẩm định'

                return (
                  <div
                    key={cert.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-outline-variant/40 bg-surface-container-low/65 p-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-container-lowest text-tertiary">
                        <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-on-primary-fixed">
                          {cert.type}
                        </p>
                        <p className="font-mono-tech truncate text-xs text-on-surface-variant">
                          {cert.code} · HSD {cert.expiresAt}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${badgeClass}`}
                    >
                      {statusText}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Right: Active Batches & QR Quick Overview */}
        <div className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6 xl:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold tracking-wider text-secondary">
                Harvest Batches
              </span>
              <h2 className="text-lg font-bold text-on-primary-fixed">
                Lô canh tác &amp; Thu hoạch gần đây ({batches.length})
              </h2>
            </div>
            <Link
              to="/cooperative/batches"
              className="text-xs font-bold text-on-primary-fixed hover:underline"
            >
              Xem tất cả →
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-12 animate-pulse rounded-xl bg-surface-container-low"
                />
              ))}
            </div>
          ) : batches.length === 0 ? (
            <div className="rounded-xl border border-dashed border-outline-variant/60 p-8 text-center text-xs text-on-surface-variant">
              Chưa có lô canh tác nào. Hãy khởi tạo lô mới ở trang{' '}
              <Link to="/cooperative/batches" className="font-bold text-tertiary hover:underline">
                Quản lý Lô &amp; Nhật ký
              </Link>
              .
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-outline-variant/40 text-xs font-semibold text-on-surface-variant">
                    <th className="pb-3 pr-4">Mã lô</th>
                    <th className="pb-3 pr-4">Nông sản &amp; HTX</th>
                    <th className="pb-3 pr-4">PHI</th>
                    <th className="pb-3 pr-4">HSD</th>
                    <th className="pb-3 pr-4 text-right">Tồn kho</th>
                    <th className="pb-3 text-right">QR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {batches.slice(0, 8).map((batch) => (
                    <tr key={batch.id} className="hover:bg-surface-container-low/50">
                      <td className="py-3.5 pr-4">
                        <span className="font-mono-tech rounded-md bg-surface-container px-2 py-1 text-xs font-bold text-on-primary-fixed">
                          {batch.batchCode}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-on-primary-fixed">{batch.productName}</p>
                        <p className="text-xs text-on-surface-variant">{batch.parcelLabel}</p>
                      </td>
                      <td className="py-3.5 pr-4">
                        {batch.status === 'Harvested' ? (
                          <span className="inline-flex rounded-full bg-tertiary-fixed px-2.5 py-0.5 text-[11px] font-bold text-on-tertiary-fixed">
                            Đã thu hoạch · Đang bán
                          </span>
                        ) : batch.status === 'Recall' ? (
                          <span className="inline-flex rounded-full bg-error-container px-2.5 py-0.5 text-[11px] font-bold text-error">
                            Đã thu hồi
                          </span>
                        ) : batch.phiDaysRemaining > 0 ? (
                          <span className="inline-flex rounded-full bg-error-container px-2.5 py-0.5 text-[11px] font-bold text-error">
                            Còn {batch.phiDaysRemaining} ngày PHI
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-secondary-container px-2.5 py-0.5 text-[11px] font-bold text-on-secondary-fixed">
                            Đang canh tác
                          </span>
                        )}
                      </td>
                      <td className="font-mono-tech py-3.5 pr-4 text-xs text-on-surface-variant">
                        {batch.expiryDate ?? '—'}
                      </td>
                      <td className="font-mono-tech py-3.5 pr-4 text-right text-xs font-semibold text-on-surface">
                        {batch.status === 'Harvested'
                          ? `${batch.availableQuantityKg} / ${batch.initialQuantityKg}`
                          : 'Đang trồng'}
                      </td>
                      <td className="py-3.5 text-right">
                        {batch.status === 'Harvested' || batch.status === 'Recall' ? (
                          <Link
                            to={`/trace/${encodeURIComponent(batch.batchCode)}`}
                            className="inline-flex items-center gap-1 rounded-full border border-outline-variant px-3 py-1 text-xs font-semibold text-on-primary-fixed transition-colors hover:border-on-primary-fixed"
                          >
                            <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Xem QR</span>
                          </Link>
                        ) : (
                          <span className="text-xs text-on-surface-variant">Chưa in</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </CooperativePortalShell>
  )
}
