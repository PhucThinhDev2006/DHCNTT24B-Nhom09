import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Check,
  Package,
  QrCode,
  Sprout,
  Truck,
  Wallet,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { CooperativePortalShell } from '../../components/cooperative/CooperativePortalShell'
import {
  INITIAL_COOP_BATCHES,
  INITIAL_COOP_CERTIFICATIONS,
  INITIAL_COOP_ORDERS,
  INITIAL_COOP_PROFILE,
} from '../../data/cooperativeData'

export function CoopOverviewPage() {
  const activeSellingBatches = INITIAL_COOP_BATCHES.filter((b) => b.status === 'Harvested')
  const growingBatches = INITIAL_COOP_BATCHES.filter((b) => b.status === 'Growing')
  const pendingOrders = INITIAL_COOP_ORDERS.filter(
    (o) => o.status === 'Pending' || o.status === 'Confirmed',
  )
  const phiBlockingBatch = INITIAL_COOP_BATCHES.find((b) => b.phiDaysRemaining > 0)
  const expiringCert = INITIAL_COOP_CERTIFICATIONS.find((c) => c.status === 'ExpiringSoon')

  return (
    <CooperativePortalShell
      pageTitle="Tổng quan Hợp tác xã"
      pageSubtitle="Theo dõi trạng thái thẩm định, chứng nhận còn hạn, lô canh tác PHI và đơn hàng cần xử lý."
      headerRight={
        <>
          <Link
            to="/cooperative/batches"
            className="inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
          >
            <Sprout className="h-4 w-4" aria-hidden="true" />
            <span>Quản lý Lô &amp; Nhật ký</span>
          </Link>
        </>
      }
      alertBanner={
        phiBlockingBatch && (
          <section
            role="status"
            className="flex flex-col justify-between gap-3 rounded-2xl border border-error/25 bg-error-container/55 px-5 py-4 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-error/15 text-error">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-on-primary-fixed">
                    Lô {phiBlockingBatch.batchCode} còn {phiBlockingBatch.phiDaysRemaining} ngày cách
                    ly thuốc BVTV (PHI)
                  </p>
                  <span className="rounded-full bg-error px-2.5 py-0.5 text-[11px] font-bold text-surface-container-lowest">
                    Chặn thu hoạch tự động
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant">
                  Mốc thu hoạch an toàn: {phiBlockingBatch.safeHarvestDate} · Hệ thống tự động khóa
                  nút Thu hoạch cho đến khi đủ ngày cách ly.
                </p>
              </div>
            </div>

            <Link
              to="/cooperative/batches"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-on-primary-fixed hover:underline"
            >
              <span>Mở nhật ký lô</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </section>
        )
      }
    >
      {/* 4-Column KPI Row */}
      <section aria-label="Chỉ số KPI Hợp tác xã" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-secondary-container p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-on-secondary-fixed-variant">
              Trạng thái HTX
            </span>
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-tertiary text-surface-container-lowest">
              <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
            </span>
          </div>
          <div>
            <p className="text-2xl font-extrabold text-on-secondary-fixed">Đã kiểm duyệt</p>
            <p className="mt-1 text-xs text-on-secondary-fixed-variant">
              MST {INITIAL_COOP_PROFILE.taxCode} · {INITIAL_COOP_PROFILE.orchardAreaHa}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
              Lô đang mở bán
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary-container text-tertiary">
              <Package className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-2xl font-extrabold text-on-primary-fixed">
              {activeSellingBatches.length} lô
            </p>
            <span className="rounded-full bg-surface-container-low px-2.5 py-0.5 text-[11px] font-semibold text-on-surface-variant">
              +{growingBatches.length} đang canh tác
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
              Đơn chờ xử lý
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ocop-honey text-ocop-amber">
              <Truck className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-2xl font-extrabold text-on-primary-fixed">
              {pendingOrders.length} đơn
            </p>
            <Link
              to="/cooperative/orders"
              className="text-xs font-bold text-tertiary hover:underline"
            >
              Xử lý ngay →
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
              Doanh thu tháng 12
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary-container text-tertiary">
              <Wallet className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-2xl font-extrabold text-on-primary-fixed">48,6 triệu đ</p>
            <span className="rounded-full bg-tertiary-fixed/70 px-2.5 py-0.5 text-[11px] font-bold text-on-tertiary-fixed">
              ↑ 18%
            </span>
          </div>
        </div>
      </section>

      {/* Main 2-Column Operations Grid */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Certification Health & Expiry Monitor */}
        <div className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6 xl:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold tracking-wider text-secondary">
                Certifications
              </span>
              <h2 className="text-lg font-bold text-on-primary-fixed">Tình trạng chứng nhận</h2>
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

          <div className="space-y-3">
            {INITIAL_COOP_CERTIFICATIONS.map((cert) => {
              const badgeClass =
                cert.status === 'Approved'
                  ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                  : cert.status === 'ExpiringSoon'
                    ? 'bg-ocop-honey text-ocop-amber'
                    : 'bg-surface-container text-on-surface-variant'
              const statusText =
                cert.status === 'Approved'
                  ? 'Còn hạn'
                  : cert.status === 'ExpiringSoon'
                    ? `Sắp hết hạn (${cert.daysRemaining} ngày)`
                    : 'Chờ thẩm định'

              return (
                <div
                  key={cert.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-outline-variant/40 bg-surface-container-low/65 p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-container-lowest text-tertiary">
                      <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-on-primary-fixed">{cert.type}</p>
                      <p className="font-mono-tech text-xs text-on-surface-variant">
                        {cert.code} · HSD {cert.expiresAt}
                      </p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${badgeClass}`}>
                    {statusText}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right: Active Batches & QR Quick Overview */}
        <div className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6 xl:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold tracking-wider text-secondary">
                Harvest Batches
              </span>
              <h2 className="text-lg font-bold text-on-primary-fixed">
                Lô canh tác &amp; Thu hoạch gần đây
              </h2>
            </div>
            <Link
              to="/cooperative/batches"
              className="text-xs font-bold text-on-primary-fixed hover:underline"
            >
              Xem tất cả →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-outline-variant/40 text-xs font-semibold text-on-surface-variant">
                  <th className="pb-3 pr-4">Mã lô</th>
                  <th className="pb-3 pr-4">Nông sản &amp; Vùng trồng</th>
                  <th className="pb-3 pr-4">Trạng thái PHI</th>
                  <th className="pb-3 pr-4 text-right">Tồn kho</th>
                  <th className="pb-3 text-right">QR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {INITIAL_COOP_BATCHES.map((batch) => (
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
                      ) : batch.phiDaysRemaining > 0 ? (
                        <span className="inline-flex rounded-full bg-error-container px-2.5 py-0.5 text-[11px] font-bold text-error">
                          Còn {batch.phiDaysRemaining} ngày PHI
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-secondary-container px-2.5 py-0.5 text-[11px] font-bold text-on-secondary-fixed">
                          Đủ PHI · Sẵn sàng thu hoạch
                        </span>
                      )}
                    </td>
                    <td className="font-mono-tech py-3.5 pr-4 text-right text-xs font-semibold text-on-surface">
                      {batch.status === 'Harvested'
                        ? `${batch.availableQuantityKg} / ${batch.initialQuantityKg} kg`
                        : `Dự kiến ${batch.initialQuantityKg} kg`}
                    </td>
                    <td className="py-3.5 text-right">
                      {batch.status === 'Harvested' ? (
                        <Link
                          to={`/trace/${batch.batchCode}`}
                          className="inline-flex items-center gap-1 rounded-full border border-outline-variant px-3 py-1 text-xs font-semibold text-on-primary-fixed transition-colors hover:border-on-primary-fixed"
                        >
                          <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{batch.scanCount}</span>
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
        </div>
      </section>
    </CooperativePortalShell>
  )
}
