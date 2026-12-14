import { useEffect } from 'react'
import { AlertTriangle, ArrowLeft, CheckCircle2 } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { EditorialFooter } from '../components/layout/EditorialFooter'
import { TopNavBar } from '../components/layout/TopNavBar'
import { ImmutableLogTimeline } from '../components/trace/ImmutableLogTimeline'
import { TraceHeroCertificate } from '../components/trace/TraceHeroCertificate'
import { TraceOriginSidebar } from '../components/trace/TraceOriginSidebar'
import { TraceQuickLookupStrip } from '../components/trace/TraceQuickLookupStrip'
import { TraceStatusStrip } from '../components/trace/TraceStatusStrip'
import { getTraceBatchByToken, TRACE_BATCH_RECORDS } from '../data/traceData'
import { useTracePage } from '../hooks/useTracePage'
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
        <TraceHeroCertificate
          record={record}
          onDownloadCertificate={handleDownloadCertificate}
          onReportIssue={handleReportIssue}
        />

        <TraceStatusStrip statusLabel={record.statusLabel} />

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

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-on-primary-fixed px-5 py-3 text-sm font-medium text-surface-container-lowest shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-tertiary-fixed" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  )
}

export function TracePage() {
  const { token } = useParams<{ token: string }>()
  const record = getTraceBatchByToken(token)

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
                Không xác thực được mã lô &ldquo;{token}&rdquo;
              </h1>
              <p className="text-sm text-on-surface-variant">
                Tem QR không tồn tại trong hệ thống hoặc đã bị thu hồi. Bạn có thể thử tra cứu một
                trong các lô mẫu hợp lệ bên dưới.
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
            <div className="pt-2">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-full bg-on-primary-fixed px-6 py-3 text-xs font-bold tracking-wider text-surface-container-lowest transition-colors hover:bg-tertiary"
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
