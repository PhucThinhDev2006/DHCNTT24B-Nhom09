import { ArrowRight } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { Link } from 'react-router-dom'
import type { CustomerOrderRecord } from '../../types/orders'

export interface OrderQrSidebarProps {
  readonly order: CustomerOrderRecord
}

export function OrderQrSidebar({ order }: OrderQrSidebarProps) {
  const primaryBatchCode = order.items[0]?.batchCode ?? 'DT-XOAI-001'
  const qrUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/trace/${primaryBatchCode}`
      : `https://agritrace.vn/trace/${primaryBatchCode}`

  return (
    <aside className="space-y-5 lg:sticky lg:top-6 lg:col-span-4">
      <div className="space-y-5 rounded-2xl bg-secondary-container p-6">
        <h2 className="text-xl font-bold text-on-primary-fixed">
          Tem QR &amp; Giao vận Đơn #{order.orderCode}
        </h2>

        {/* Compact Crisp QR Preview */}
        <div className="flex items-center gap-4 rounded-xl bg-surface-container-lowest p-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-outline-variant/50 bg-surface-container-low p-2">
            <QRCodeSVG
              value={qrUrl}
              size={64}
              fgColor="#1b1c1b"
              bgColor="transparent"
              level="M"
              title={`QR Lô ${primaryBatchCode}`}
            />
          </div>
          <div className="min-w-0 space-y-2">
            <div className="font-mono-tech text-xs font-semibold text-on-primary-fixed">
              Lô: {primaryBatchCode}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-full bg-secondary-container px-2.5 py-0.5 text-[11px] font-bold text-on-tertiary-fixed-variant">
                Đã xác thực
              </span>
              <span className="rounded-full bg-tertiary-fixed px-2.5 py-0.5 text-[11px] font-bold text-on-tertiary-fixed">
                PHI Safe
              </span>
            </div>
          </div>
        </div>

        {/* Delivery Summary */}
        <div className="space-y-2 text-sm text-on-secondary-fixed">
          <div className="flex justify-between gap-2">
            <span className="text-on-secondary-container">Người nhận:</span>
            <span className="text-right font-semibold">{order.recipientName}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-on-secondary-container">Địa chỉ:</span>
            <span className="text-right font-semibold">{order.deliveryAddress}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-on-secondary-container">Phí vận chuyển 3 miền:</span>
            <span className="text-right font-semibold">{order.shippingFeeText}</span>
          </div>
        </div>

        <Link
          to={`/trace/${primaryBatchCode}`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-3 text-xs font-bold tracking-wider text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
        >
          <span>MỞ TRANG TRUY XUẤT /trace</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </div>
    </aside>
  )
}
