import { AlertTriangle, Download, Lock, QrCode, ShieldCheck } from 'lucide-react'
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
          {/* Top-Left Certification Badges (matching ProductDetail style) */}
          <div className="flex flex-wrap items-center gap-2">
            {record.certifications.map((cert, index) => {
              const isPrimary = index === 0
              return (
                <div key={cert.id} className="group relative inline-flex">
                  <button
                    type="button"
                    aria-label={`${cert.name} — Số hiệu ${cert.code}`}
                    className={`inline-flex h-9 items-center rounded-full px-4 text-xs font-extrabold tracking-wide shadow-sm transition-opacity hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary ${
                      isPrimary
                        ? 'bg-tertiary-container text-on-tertiary-container'
                        : 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                    }`}
                  >
                    <span>{cert.name}</span>
                  </button>
                  <div
                    role="tooltip"
                    className="pointer-events-none invisible absolute bottom-full left-0 z-30 mb-2 w-60 rounded-xl bg-on-primary-fixed p-2.5 text-xs text-surface-container-lowest opacity-0 shadow-lg transition-opacity duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
                  >
                    <p className="font-mono-tech font-semibold text-tertiary-fixed">
                      Số hiệu: {cert.code}
                    </p>
                    <p className="mt-0.5 text-surface-container-lowest/90">
                      Hiệu lực đến {cert.validUntil} · {cert.statusLabel}
                    </p>
                  </div>
                </div>
              )
            })}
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
      <div className="relative flex flex-col justify-between gap-5 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6 lg:col-span-4">
        {/* Top-Right Warning Report Icon with Hover/Focus Tooltip */}
        <div className="group absolute right-4 top-4 z-20">
          <button
            type="button"
            onClick={onReportIssue}
            aria-label="Báo cáo bất thường lô hàng"
            className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-error-container/40 hover:text-error focus:outline-none focus-visible:ring-2 focus-visible:ring-error"
          >
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </button>
          <div
            role="tooltip"
            className="pointer-events-none invisible absolute bottom-full right-0 z-30 mb-2 whitespace-nowrap rounded-lg bg-on-primary-fixed px-2.5 py-1.5 text-xs font-semibold text-surface-container-lowest opacity-0 shadow-lg transition-opacity duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
          >
            Báo cáo
          </div>
        </div>

        <div className="flex flex-col items-center pt-2 text-center">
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

        <button
          type="button"
          onClick={onDownloadCertificate}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-on-primary-fixed px-4 py-3 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-tertiary active:scale-[0.99]"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Tải QR Code</span>
        </button>
      </div>
    </section>
  )
}
