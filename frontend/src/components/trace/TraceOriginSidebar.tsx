import { ArrowRight, Check, MapPin } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ORGANIC_EASE, SCROLL_VIEWPORT } from '../../lib/motion'
import type { TraceBatchRecord } from '../../types/trace'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface TraceOriginSidebarProps {
  readonly record: TraceBatchRecord
}

export function TraceOriginSidebar({ record }: TraceOriginSidebarProps) {
  return (
    <div className="space-y-5 lg:col-span-5">
      {/* Card 1: Thông tin Lô Thu Hoạch */}
      <motion.div
        initial={{ opacity: 0, x: 32 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={SCROLL_VIEWPORT}
        transition={{ duration: 0.9, delay: 0.14, ease: ORGANIC_EASE }}
        className="space-y-5 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6 transition-shadow duration-300 hover:shadow-[0_12px_28px_rgba(27,28,24,0.06)]"
      >
        <div className="flex items-center gap-4">
          <ImagePlaceholder
            slot={record.productImageSlot}
            compact
            className="h-20 w-20 shrink-0 rounded-xl"
          />
          <div>
            <span className="text-xs font-semibold tracking-wider text-secondary">
              Product details
            </span>
            <h3 className="mt-0.5 text-lg font-bold text-on-surface">{record.productName}</h3>
          </div>
        </div>

        <div className="space-y-2.5 border-t border-outline-variant/40 pt-4 text-sm">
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
          to={record.productId ? `/products/${record.productId}` : '/#dac-san'}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-3.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed active:scale-[0.99]"
        >
          <span>Xem chi tiết sản phẩm</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </motion.div>

      {/* Card 2: Hồ sơ Hợp tác xã */}
      <motion.div
        initial={{ opacity: 0, x: 32 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={SCROLL_VIEWPORT}
        transition={{ duration: 0.9, delay: 0.28, ease: ORGANIC_EASE }}
        className="space-y-4 rounded-2xl bg-secondary-container p-6 transition-shadow duration-300 hover:shadow-[0_12px_28px_rgba(27,28,24,0.06)]"
      >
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
              <span
                title="Đã kiểm duyệt"
                aria-label="Đã kiểm duyệt"
                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-tertiary text-surface-container-lowest"
              >
                <Check className="h-3 w-3 stroke-[3]" />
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
      </motion.div>
    </div>
  )
}
