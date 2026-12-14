import { CheckCircle2 } from 'lucide-react'

export interface TraceStatusStripProps {
  readonly statusLabel: string
}

export function TraceStatusStrip({ statusLabel }: TraceStatusStripProps) {
  return (
    <section className="flex flex-col justify-between gap-2 rounded-2xl bg-surface-container-low px-5 py-3.5 md:flex-row md:items-center">
      <div className="flex items-center gap-2.5">
        <CheckCircle2
          className="h-5 w-5 shrink-0 text-on-tertiary-fixed-variant"
          aria-hidden="true"
        />
        <span className="text-sm font-semibold text-on-surface sm:text-base">{statusLabel}</span>
      </div>
      <p className="text-xs text-on-surface-variant sm:text-sm">
        Lưu ý: Mọi lệnh Thu hồi Khẩn cấp (Batch Recall) sẽ lập tức kích hoạt cảnh báo đỏ và vô hiệu
        hóa tem QR này.
      </p>
    </section>
  )
}
