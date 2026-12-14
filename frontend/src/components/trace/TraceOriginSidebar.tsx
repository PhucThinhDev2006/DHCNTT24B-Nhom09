import { ArrowRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { TraceBatchRecord } from '../../types/trace'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface TraceOriginSidebarProps {
  readonly record: TraceBatchRecord
}

export function TraceOriginSidebar({ record }: TraceOriginSidebarProps) {
  return (
    <div className="space-y-5 lg:col-span-5">
      {/* Card 1: Thông tin Lô Thu Hoạch */}
      <div className="space-y-5 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6">
        <div className="flex items-center gap-4">
          <ImagePlaceholder
            slot={record.productImageSlot}
            compact
            className="h-20 w-20 shrink-0 rounded-xl"
          />
          <div>
            <span className="text-xs font-semibold tracking-wider text-secondary">
              THÔNG TIN LÔ THU HOẠCH
            </span>
            <h3 className="mt-0.5 text-lg font-bold text-on-surface">{record.productName}</h3>
          </div>
        </div>

        <div className="space-y-2.5 rounded-xl bg-surface-container-low p-4 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-on-surface-variant">Mã lô</span>
            <span className="font-mono-tech text-xs font-semibold text-on-surface">
              {record.batchCode}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-on-surface-variant">Ngày gieo trồng</span>
            <span className="font-mono-tech text-xs text-on-surface">{record.plantingDate}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-on-surface-variant">Mốc an toàn PHI</span>
            <span className="font-mono-tech text-xs font-semibold text-on-tertiary-fixed-variant">
              {record.phiSafeDate}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-on-surface-variant">Ngày thu hoạch</span>
            <span className="font-mono-tech text-xs text-on-surface">{record.harvestDate}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-on-surface-variant">Hạn sử dụng</span>
            <span className="font-mono-tech text-xs text-on-surface">{record.expiryDate}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-on-surface-variant">Tồn kho</span>
            <span className="font-mono-tech text-xs font-semibold text-on-surface">
              {record.stockSummary}
            </span>
          </div>
        </div>

        <Link
          to={`/products/${record.productId}`}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-on-primary-fixed px-5 py-3.5 text-xs font-bold tracking-wider text-surface-container-lowest transition-colors hover:bg-tertiary active:scale-[0.99]"
        >
          <span>ĐẶT MUA LÔ NÀY — {record.priceCtaText}</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </div>

      {/* Card 2: Hồ sơ Hợp tác xã */}
      <div className="space-y-4 rounded-2xl bg-secondary-container p-6">
        <div className="flex items-start gap-4">
          <ImagePlaceholder
            slot={record.orchardImageSlot}
            compact
            className="h-16 w-16 shrink-0 rounded-xl"
          />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold tracking-wider text-on-secondary-fixed-variant">
                HỒ SƠ HỢP TÁC XÃ
              </span>
              <span className="rounded-full bg-tertiary-fixed px-2.5 py-0.5 text-[11px] font-bold text-on-tertiary-fixed-variant">
                {record.cooperativeStatus}
              </span>
            </div>
            <h3 className="text-lg font-bold text-on-secondary-fixed">{record.cooperativeName}</h3>
          </div>
        </div>

        <div className="space-y-1.5 rounded-xl bg-surface-container-lowest/80 p-3.5">
          <p className="font-mono-tech text-xs font-semibold text-on-surface">
            MST: {record.cooperativeTaxCode}
          </p>
          <p className="flex items-start gap-1.5 text-sm text-on-surface-variant">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
            <span>{record.cooperativeAddress}</span>
          </p>
        </div>
      </div>

      {/* Card 3: Chứng nhận Đạt chuẩn */}
      <div className="space-y-4 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6">
        <h3 className="text-lg font-bold text-on-surface">Chứng nhận Đạt chuẩn</h3>

        <div className="space-y-3">
          {record.certifications.map((cert) => (
            <div
              key={cert.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-surface-container-low p-4"
            >
              <div className="space-y-0.5">
                <p className="text-base font-bold text-on-surface">{cert.name}</p>
                <p className="font-mono-tech text-xs text-on-surface-variant">
                  Số hiệu: {cert.code}
                </p>
                <p className="text-xs text-on-surface-variant">Hiệu lực đến {cert.validUntil}</p>
              </div>
              <span className="shrink-0 rounded-full bg-tertiary-fixed px-3 py-1 text-xs font-bold text-on-tertiary-fixed-variant">
                {cert.statusLabel}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
