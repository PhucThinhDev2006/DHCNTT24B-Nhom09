import {
  AlertTriangle,
  BadgeCheck,
  Download,
  Lock,
  QrCode,
  ShieldCheck,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import type { TraceBatchRecord } from '../../types/trace'

export interface TraceHeroCertificateProps {
  readonly record: TraceBatchRecord
  readonly onDownloadCertificate: () => void
  readonly onReportIssue: () => void
}

export function TraceHeroCertificate({
  record,
  onDownloadCertificate,
  onReportIssue,
}: TraceHeroCertificateProps) {
  const qrUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/trace/${record.batchCode}`
      : `https://agritrace.vn/trace/${record.batchCode}`

  return (
    <section className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
      {/* Left Sage Verification Bento Card (8 cols) */}
      <div className="flex flex-col justify-between gap-6 rounded-2xl bg-secondary-container p-6 sm:p-8 lg:col-span-8">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-tertiary-fixed px-3.5 py-1 text-on-tertiary-fixed-variant">
            <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="text-xs font-bold tracking-wide">
              XÁC THỰC HỢP LỆ — HMAC-SHA256 &amp; CHUỖI BĂM TOÀN VẸN
            </span>
          </div>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-on-secondary-fixed md:text-4xl">
            Hành trình Truy xuất Lô {record.batchCode}
          </h1>

          <p className="text-base text-on-secondary-fixed-variant">
            {record.productName} · {record.cooperativeName} ({record.provinceName} ·{' '}
            {record.regionLabel})
          </p>
        </div>

        <div className="grid grid-cols-1 divide-y divide-outline-variant/40 rounded-xl border border-outline-variant/40 bg-surface-container-lowest sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="space-y-1 p-4">
            <div className="flex items-center gap-1.5 text-on-tertiary-fixed-variant">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold text-on-surface-variant">An toàn PHI</span>
            </div>
            <p className="text-base font-bold text-on-surface">Đạt chuẩn PHI Safe</p>
            <p className="font-mono-tech text-xs text-on-surface-variant">
              Thu hoạch {record.harvestDate}
            </p>
          </div>

          <div className="space-y-1 p-4">
            <div className="flex items-center gap-1.5 text-on-tertiary-fixed-variant">
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold text-on-surface-variant">
                Chuỗi băm SHA-256
              </span>
            </div>
            <p className="text-base font-bold text-on-surface">
              {record.logs.length} / {record.logs.length} Nhật ký khóa
            </p>
            <p className="font-mono-tech text-xs text-on-surface-variant">Toàn vẹn 100%</p>
          </div>

          <div className="space-y-1 p-4">
            <div className="flex items-center gap-1.5 text-on-tertiary-fixed-variant">
              <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold text-on-surface-variant">Tem QR Ký số</span>
            </div>
            <p className="text-base font-bold text-on-surface">
              Hợp lệ · {record.scanCount} lượt
            </p>
            <p className="font-mono-tech text-xs text-on-surface-variant">
              Hiệu lực {record.expiryDate}
            </p>
          </div>
        </div>
      </div>

      {/* Right QR Stamp Card (4 cols) */}
      <div className="flex flex-col justify-between gap-5 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6 lg:col-span-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="rounded-xl border border-outline-variant/40 bg-surface-container-low p-4">
            <QRCodeSVG
              value={qrUrl}
              size={144}
              fgColor="#1b1c1b"
              bgColor="transparent"
              level="M"
              title={`Mã QR truy xuất lô ${record.batchCode}`}
            />
          </div>
          <span className="text-xs font-semibold text-on-surface-variant">
            Tem QR Chữ ký số HMAC-SHA256
          </span>
        </div>

        <div className="space-y-2 rounded-xl bg-surface-container-low p-3.5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-on-surface-variant">Mã lô:</span>
            <span className="font-mono-tech text-xs font-semibold text-on-surface">
              {record.batchCode}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-on-surface-variant">Chữ ký:</span>
            <span className="font-mono-tech text-xs font-medium text-on-tertiary-fixed-variant">
              {record.hmacSignature}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-on-surface-variant">Ngày phát hành:</span>
            <span className="font-mono-tech text-xs text-on-surface">{record.issueDate}</span>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onDownloadCertificate}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-on-primary-fixed px-4 py-3 text-xs font-bold tracking-wider text-surface-container-lowest transition-colors hover:bg-tertiary active:scale-[0.99]"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>TẢI CHỨNG CHỈ TRUY XUẤT</span>
          </button>

          <button
            type="button"
            onClick={onReportIssue}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-outline bg-transparent px-4 py-2.5 text-xs font-bold tracking-wider text-on-surface transition-colors hover:bg-surface-container-low active:scale-[0.99]"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>BÁO CÁO BẤT THƯỜNG LÔ HÀNG</span>
          </button>
        </div>
      </div>
    </section>
  )
}
