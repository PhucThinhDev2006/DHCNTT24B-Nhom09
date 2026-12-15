import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  QrCode,
  Search,
  ShieldAlert,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { EditorialFooter } from '../components/layout/EditorialFooter'
import { TopNavBar } from '../components/layout/TopNavBar'
import { ImmutableLogTimeline } from '../components/trace/ImmutableLogTimeline'
import { TraceHeroCertificate } from '../components/trace/TraceHeroCertificate'
import { TraceOriginSidebar } from '../components/trace/TraceOriginSidebar'
import { TraceQuickLookupStrip } from '../components/trace/TraceQuickLookupStrip'
import { getTraceBatchByToken, TRACE_BATCH_RECORDS } from '../data/traceData'
import { useTracePage } from '../hooks/useTracePage'
import { ORGANIC_EASE } from '../lib/motion'
import type { TraceBatchRecord } from '../types/trace'

interface TracePageContentProps {
  readonly record: TraceBatchRecord
}

function TracePageContent({ record }: TracePageContentProps) {
  const {
    expandedSteps,
    activeTooltipStep,
    isVerifying,
    toastMessage,
    lookupInput,
    setLookupInput,
    handleToggleStep,
    handleToggleTooltip,
    handleCloseTooltips,
    handleVerifyHashChain,
    handleDownloadCertificate,
    handleReportIssue,
    handleQuickLookupSubmit,
  } = useTracePage(record)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [record.batchCode])

  return (
    <div onClick={handleCloseTooltips} className="flex min-h-screen flex-col bg-surface">
      <TopNavBar />

      <main className="mx-auto w-full max-w-[1536px] flex-1 space-y-5 px-4 pb-16 pt-6 sm:px-8 lg:px-12">
        {/* Emergency Batch Recall Red Alert Banner */}
        {record.isRecalled && (
          <motion.section
            role="alert"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: ORGANIC_EASE }}
            className="flex flex-col gap-4 rounded-2xl border-2 border-error bg-error px-6 py-5 text-surface-container-lowest shadow-lg sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-container-lowest/15">
                <ShieldAlert className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-extrabold uppercase tracking-widest text-error-container">
                  CẢNH BÁO THU HỒI LÔ KHẨN CẤP (BATCH RECALL)
                </p>
                <h2 className="text-lg font-extrabold leading-snug sm:text-xl">
                  Lô {record.batchCode} đã ngừng lưu hành và bị vô hiệu hóa tem QR
                </h2>
                <p className="text-sm leading-relaxed text-surface-container-lowest/90">
                  {record.recallReason}
                </p>
                <p className="font-mono-tech pt-1 text-xs text-error-container">
                  Thời điểm thu hồi: {record.recalledAt} · Đơn vị xử lý: {record.recalledBy}
                </p>
              </div>
            </div>
          </motion.section>
        )}

        <TraceHeroCertificate
          record={record}
          onDownloadCertificate={handleDownloadCertificate}
          onReportIssue={handleReportIssue}
        />

        <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <ImmutableLogTimeline
            logs={record.logs}
            expandedSteps={expandedSteps}
            activeTooltipStep={activeTooltipStep}
            isVerifying={isVerifying}
            onToggleStep={handleToggleStep}
            onToggleTooltip={handleToggleTooltip}
            onVerifyChain={handleVerifyHashChain}
          />
          <TraceOriginSidebar record={record} />
        </section>

        <TraceQuickLookupStrip
          value={lookupInput}
          onChange={setLookupInput}
          onSubmit={handleQuickLookupSubmit}
        />
      </main>

      <EditorialFooter activeQuickLink="Trang chủ" />

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key={toastMessage}
            role="status"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.28, ease: ORGANIC_EASE }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-on-primary-fixed px-5 py-3 text-sm font-medium text-surface-container-lowest shadow-lg"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-tertiary-fixed" aria-hidden="true" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** State 1: Chờ nhập (/trace without token) */
function TraceWaitingState() {
  const navigate = useNavigate()
  const [inputCode, setInputCode] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalized = inputCode.trim().toUpperCase()
    if (!normalized) return
    navigate(`/trace/${encodeURIComponent(normalized)}`)
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <TopNavBar />

      <main className="mx-auto flex w-full max-w-[1536px] flex-1 items-center justify-center px-4 py-14 sm:px-8 lg:px-12">
        <section className="w-full max-w-2xl space-y-6 rounded-3xl border border-outline-variant/40 bg-surface-container-lowest p-8 text-center sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary-container text-on-secondary-fixed">
            <QrCode className="h-8 w-8" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-secondary">
              Public QR Traceability
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-on-primary-fixed sm:text-3xl">
              Tra cứu nguồn gốc nông sản theo mã QR
            </h1>
            <p className="mx-auto max-w-lg text-sm leading-relaxed text-on-surface-variant">
              Nhập mã lô in trên bao bì hoặc quét tem QR để xem hành trình canh tác, mốc an toàn
              cách ly PHI và chứng nhận của Hợp tác xã.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mx-auto flex w-full max-w-lg flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={inputCode}
              onChange={(event) => setInputCode(event.target.value)}
              placeholder="Nhập mã lô — VD: DT-XOAI-001"
              aria-label="Nhập mã lô hoặc token QR"
              className="flex-1 rounded-full border border-outline-variant bg-surface-container-low px-5 py-3.5 text-sm text-on-surface placeholder:text-outline focus:border-on-primary-fixed focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-3.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Tra cứu ngay</span>
            </button>
          </form>

          <div className="space-y-2.5 pt-2">
            <p className="text-xs font-semibold text-on-surface-variant">
              Mã mẫu dùng thử (Hợp lệ / Thu hồi / Tem không hợp lệ):
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {TRACE_BATCH_RECORDS.map((sample) => (
                <Link
                  key={sample.batchCode}
                  to={`/trace/${sample.batchCode}`}
                  className={`font-mono-tech rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    sample.isRecalled
                      ? 'bg-error-container text-error hover:bg-error hover:text-surface-container-lowest'
                      : 'bg-secondary-container text-on-secondary-fixed hover:bg-on-primary-fixed hover:text-surface-container-lowest'
                  }`}
                >
                  {sample.batchCode}
                </Link>
              ))}
              <Link
                to="/trace/FAKE-QR-999"
                className="font-mono-tech rounded-full bg-surface-container px-3.5 py-1.5 text-xs font-semibold text-on-surface-variant transition-colors hover:bg-surface-container-high"
              >
                FAKE-QR-999
              </Link>
            </div>
          </div>
        </section>
      </main>

      <EditorialFooter />
    </div>
  )
}

interface TraceTokenResolverProps {
  readonly token: string
}

/** Handles State 2 (Đang kiểm tra) -> State 3 (Không tìm thấy) or State 4 (Kết quả xác thực / Thu hồi) */
function TraceTokenResolver({ token }: TraceTokenResolverProps) {
  const [isChecking, setIsChecking] = useState(true)
  const record = getTraceBatchByToken(token)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsChecking(false)
    }, 380)
    return () => window.clearTimeout(timer)
  }, [])

  if (isChecking) {
    return (
      <div className="flex min-h-screen flex-col bg-surface">
        <TopNavBar />
        <main className="mx-auto flex w-full max-w-[1536px] flex-1 items-center justify-center px-4 py-16 sm:px-8 lg:px-12">
          <div
            role="status"
            aria-live="polite"
            className="w-full max-w-md space-y-4 rounded-3xl border border-outline-variant/40 bg-surface-container-lowest p-10 text-center"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary-container text-tertiary">
              <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h1 className="text-lg font-extrabold text-on-primary-fixed">
                Đang kiểm tra tem QR...
              </h1>
              <p className="font-mono-tech text-xs text-on-surface-variant">
                Đang xác thực mã lô {token.toUpperCase()} và đối chiếu nhật ký canh tác
              </p>
            </div>
          </div>
        </main>
        <EditorialFooter />
      </div>
    )
  }

  if (!record) {
    return (
      <div className="flex min-h-screen flex-col bg-surface">
        <TopNavBar />
        <main className="mx-auto flex w-full max-w-[1536px] flex-1 items-center justify-center px-4 py-16 sm:px-8 lg:px-12">
          <div className="max-w-xl space-y-5 rounded-3xl border border-error/25 bg-error-container/40 p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error/15 text-error">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-extrabold text-on-primary-fixed">
                Không tìm thấy hoặc tem QR không hợp lệ (&ldquo;{token}&rdquo;)
              </h1>
              <p className="text-sm text-on-surface-variant">
                Mã QR không tồn tại trong hệ thống hoặc có dấu hiệu giả mạo. Bạn có thể kiểm tra lại
                mã lô hoặc thử một mã mẫu bên dưới.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {TRACE_BATCH_RECORDS.map((sample) => (
                <Link
                  key={sample.batchCode}
                  to={`/trace/${sample.batchCode}`}
                  className="font-mono-tech rounded-full bg-surface-container-lowest px-4 py-2 text-xs font-bold text-on-primary-fixed transition-colors hover:bg-secondary-container"
                >
                  {sample.batchCode}
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/trace"
                className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-5 py-3 text-xs font-bold tracking-wide text-on-primary-fixed transition-colors hover:bg-surface-container-low"
              >
                <QrCode className="h-4 w-4" aria-hidden="true" />
                <span>Nhập mã khác</span>
              </Link>
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-3 text-xs font-bold tracking-wider text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Quay lại Trang chủ</span>
              </Link>
            </div>
          </div>
        </main>
        <EditorialFooter />
      </div>
    )
  }

  return <TracePageContent key={record.batchCode} record={record} />
}

export function TracePage() {
  const { token } = useParams<{ token: string }>()

  if (!token) {
    return <TraceWaitingState />
  }

  return <TraceTokenResolver key={token} token={token} />
}
