import {
  Award,
  Building2,
  CheckCircle2,
  Coins,
  MapPin,
  Receipt,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react'
import { AdminPortalShell } from '../../components/admin/AdminPortalShell'
import { formatVnd } from '../../data/checkoutData'
import { useAdminRevenue } from '../../hooks/useAdminPortal'
import type { AdminPeriodKey } from '../../types/admin'

const PERIOD_OPTIONS: readonly { readonly key: AdminPeriodKey; readonly label: string }[] = [
  { key: '2026-12', label: 'Tháng 12/2026' },
  { key: '2026-Q4', label: 'Quý IV/2026' },
  { key: '2026-ALL', label: 'Cả năm 2026' },
]

export function AdminRevenuePage() {
  const { period, analytics, settlements, toastMessage, setPeriod, handleConfirmSettlement } =
    useAdminRevenue()

  return (
    <AdminPortalShell
      pageTitle="Thống kê Doanh thu 3 miền"
      pageSubtitle="Tổng hợp GMV toàn sàn, hoa hồng nền tảng theo 3 miền · 34 tỉnh thành · chứng nhận và bảng đối soát công nợ Hợp tác xã."
      headerRight={
        <div
          role="group"
          aria-label="Chọn kỳ thống kê doanh thu"
          className="inline-flex items-center rounded-full border border-outline-variant/50 bg-surface-container-low p-1"
        >
          {PERIOD_OPTIONS.map((opt) => {
            const isActive = period === opt.key
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setPeriod(opt.key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  isActive
                    ? 'bg-on-primary-fixed text-surface-container-lowest'
                    : 'text-on-surface-variant hover:text-on-primary-fixed'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      }
    >
      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-on-surface-variant">Tổng GMV ({analytics.periodLabel})</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-tertiary-fixed text-tertiary">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-on-primary-fixed">
            {formatVnd(analytics.totalGmv)}
          </p>
          <p className="mt-1 text-xs text-tertiary">Tổng giá trị giao dịch hoàn tất 3 miền</p>
        </div>

        <div className="rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-on-surface-variant">Hoa hồng nền tảng</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-container text-on-primary-fixed">
              <Coins className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-on-primary-fixed">
            {formatVnd(analytics.totalCommission)}
          </p>
          <p className="mt-1 text-xs text-on-surface-variant">{analytics.commissionRateLabel}</p>
        </div>

        <div className="rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-on-surface-variant">Đơn hàng hoàn tất</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-container-low text-on-primary-fixed">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-on-primary-fixed">
            {analytics.completedOrders.toLocaleString('vi-VN')}
          </p>
          <p className="mt-1 text-xs text-on-surface-variant">Đơn đã giao thành công tới người mua</p>
        </div>

        <div className="rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-on-surface-variant">HTX phát sinh doanh thu</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-container-low text-secondary">
              <Building2 className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-on-primary-fixed">
            {analytics.activeCoopsCount} HTX
          </p>
          <p className="mt-1 text-xs text-on-surface-variant">Phủ sóng 3 miền · 34 tỉnh thành</p>
        </div>
      </section>

      {/* Row 1 Charts: 3 Regions + Certifications */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Revenue by 3 Regions */}
        <section className="space-y-5 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6 xl:col-span-7">
          <div>
            <span className="text-xs font-semibold tracking-wider text-secondary">3 Regions</span>
            <h2 className="text-lg font-bold text-on-primary-fixed">
              Cơ cấu Doanh thu theo 3 Miền
            </h2>
          </div>

          {/* Stacked proportional bar */}
          <div className="flex h-4 w-full overflow-hidden rounded-full bg-surface-container-low">
            {analytics.regions.map((item) => (
              <div
                key={item.region}
                style={{ width: `${item.sharePercent}%` }}
                className={`${item.barClass} h-full first:rounded-l-full last:rounded-r-full`}
                title={`${item.region}: ${item.sharePercent}%`}
              />
            ))}
          </div>

          <div className="space-y-4">
            {analytics.regions.map((item) => (
              <div key={item.region} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${item.barClass}`} />
                    <span className="font-bold text-on-primary-fixed">{item.region}</span>
                    <span className="text-xs text-on-surface-variant">
                      ({item.ordersCount.toLocaleString('vi-VN')} đơn)
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-on-primary-fixed">{formatVnd(item.gmv)}</span>
                    <span className="w-10 text-right font-mono-tech text-xs font-bold text-tertiary">
                      {item.sharePercent}%
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-low">
                  <div
                    style={{ width: `${item.sharePercent}%` }}
                    className={`h-full rounded-full ${item.barClass}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Revenue by Certification Type */}
        <section className="space-y-5 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6 xl:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold tracking-wider text-secondary">
                Certifications
              </span>
              <h2 className="text-lg font-bold text-on-primary-fixed">
                Doanh thu theo Loại Chứng nhận
              </h2>
            </div>
            <Award className="h-5 w-5 text-secondary" aria-hidden="true" />
          </div>

          <div className="space-y-4">
            {analytics.byCertification.map((cert) => (
              <div key={cert.label} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-bold text-on-primary-fixed">{cert.label}</p>
                    <p className="text-xs text-on-surface-variant">{cert.sublabel}</p>
                  </div>
                  <span className="font-bold text-on-primary-fixed">{formatVnd(cert.gmv)}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-low">
                  <div
                    style={{ width: `${Math.min(100, cert.sharePercent * 2)}%` }}
                    className="h-full rounded-full bg-tertiary"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Row 2 Charts: Top Provinces & Top Cooperatives */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold tracking-wider text-secondary">
                Top Provinces
              </span>
              <h2 className="text-lg font-bold text-on-primary-fixed">Top Tỉnh thành dẫn đầu</h2>
            </div>
            <MapPin className="h-5 w-5 text-secondary" aria-hidden="true" />
          </div>

          <div className="space-y-3.5">
            {analytics.topProvinces.map((row, idx) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-surface-container-low font-mono-tech text-xs font-bold text-on-primary-fixed">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-bold text-on-primary-fixed">{row.label}</p>
                      <p className="text-xs text-on-surface-variant">{row.sublabel}</p>
                    </div>
                  </div>
                  <span className="font-bold text-on-primary-fixed">{formatVnd(row.gmv)}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-low">
                  <div
                    style={{ width: `${row.sharePercent}%` }}
                    className="h-full rounded-full bg-secondary"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold tracking-wider text-secondary">
                Top Cooperatives
              </span>
              <h2 className="text-lg font-bold text-on-primary-fixed">Top Hợp tác xã doanh thu cao</h2>
            </div>
            <Building2 className="h-5 w-5 text-secondary" aria-hidden="true" />
          </div>

          <div className="space-y-3.5">
            {analytics.topCoops.map((row, idx) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-tertiary-fixed font-mono-tech text-xs font-bold text-tertiary">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-bold text-on-primary-fixed">{row.label}</p>
                      <p className="text-xs text-on-surface-variant">{row.sublabel}</p>
                    </div>
                  </div>
                  <span className="font-bold text-on-primary-fixed">{formatVnd(row.gmv)}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-low">
                  <div
                    style={{ width: `${row.sharePercent}%` }}
                    className="h-full rounded-full bg-on-primary-fixed"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Cooperative Settlement Ledger */}
      <section className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold tracking-wider text-secondary">
              Settlement Ledger
            </span>
            <h2 className="text-lg font-bold text-on-primary-fixed">
              Bảng đối soát công nợ thanh toán cho từng HTX ({analytics.periodLabel})
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-low px-3.5 py-1.5 text-xs font-semibold text-on-surface-variant">
            <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
            Khấu trừ cố định 8% phí nền tảng
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-outline-variant/40 text-xs font-semibold text-on-surface-variant">
                <th className="pb-3 pr-4">Hợp tác xã</th>
                <th className="pb-3 pr-4 text-right">Đơn hoàn tất</th>
                <th className="pb-3 pr-4 text-right">Tổng GMV</th>
                <th className="pb-3 pr-4 text-right">Hoa hồng (8%)</th>
                <th className="pb-3 pr-4 text-right">Thực nhận HTX</th>
                <th className="pb-3 pr-4">Trạng thái</th>
                <th className="pb-3 text-right">Đối soát</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {settlements.map((row) => (
                <tr key={row.id} className="hover:bg-surface-container-low/50">
                  <td className="py-3.5 pr-4">
                    <p className="font-bold text-on-primary-fixed">{row.coopName}</p>
                    <p className="text-xs text-on-surface-variant">
                      {row.province} · {row.region}
                    </p>
                  </td>
                  <td className="py-3.5 pr-4 text-right font-mono-tech font-semibold text-on-primary-fixed">
                    {row.completedOrders.toLocaleString('vi-VN')}
                  </td>
                  <td className="py-3.5 pr-4 text-right font-semibold text-on-primary-fixed">
                    {formatVnd(row.gmv)}
                  </td>
                  <td className="py-3.5 pr-4 text-right text-on-surface-variant">
                    −{formatVnd(row.commissionFee)}
                  </td>
                  <td className="py-3.5 pr-4 text-right font-extrabold text-tertiary">
                    {formatVnd(row.netPayout)}
                  </td>
                  <td className="py-3.5 pr-4">
                    {row.status === 'Settled' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-tertiary-fixed px-2.5 py-0.5 text-xs font-bold text-tertiary">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Đã thanh toán
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                        Chờ đối soát
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 text-right">
                    {row.status === 'PendingSettlement' ? (
                      <button
                        type="button"
                        onClick={() => handleConfirmSettlement(row)}
                        className="rounded-full border border-on-primary-fixed bg-on-primary-fixed px-3.5 py-1.5 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
                      >
                        Xác nhận chi trả
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-outline">Hoàn tất</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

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
