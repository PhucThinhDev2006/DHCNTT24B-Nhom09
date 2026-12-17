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
import { searchCatalogProductsApi } from '../api/catalogApi'
import { ApiError } from '../api/client'
import { tracePublicApi, type PublicFarmingLogApiDto, type PublicTraceApiDto } from '../api/traceApi'
import { EditorialFooter } from '../components/layout/EditorialFooter'
import { TopNavBar } from '../components/layout/TopNavBar'
import { ImmutableLogTimeline } from '../components/trace/ImmutableLogTimeline'
import { TraceHeroCertificate } from '../components/trace/TraceHeroCertificate'
import { TraceOriginSidebar } from '../components/trace/TraceOriginSidebar'
import { TraceQuickLookupStrip } from '../components/trace/TraceQuickLookupStrip'
import { useTracePage } from '../hooks/useTracePage'
import { ORGANIC_EASE } from '../lib/motion'
import type {
  ImmutableTraceLogEntry,
  TraceBatchRecord,
  TraceCertificationItem,
  TraceLogIconKey,
} from '../types/trace'
import {
  formatApiDate,
  normalizeCertificationLabel,
  resolveCardImageSlot,
} from '../utils/productImageMapper'

const SEEDED_SAMPLE_BATCHES: readonly { readonly code: string; readonly label: string }[] = [
  { code: 'DT-XOAI-001', label: 'DT-XOAI-001' },
  { code: 'TN-CHE-001', label: 'TN-CHE-001' },
  { code: 'LD-CAFE-001', label: 'LD-CAFE-001' },
  { code: 'BG-VAI-001', label: 'BG-VAI-001' },
]

function mapActivityIcon(activityType: string): TraceLogIconKey {
  switch (activityType) {
    case 'HarvestPrep':
      return 'harvest'
    case 'Inspection':
      return 'inspection'
    case 'PesticideApplication':
      return 'pesticide'
    case 'Irrigation':
      return 'irrigation'
    case 'Fertilizing':
      return 'fertilizing'
    default:
      return 'seeding'
  }
}

function mapActivityTitle(activityType: string, description: string): string {
  switch (activityType) {
    case 'Seeding':
      return 'Xuống giống & Khởi tạo lô'
    case 'Fertilizing':
      return 'Bón phân hữu cơ / vi sinh'
    case 'PesticideApplication':
      return 'Phun chế phẩm bảo vệ thực vật'
    case 'Irrigation':
      return 'Tưới tiêu & Chăm sóc vườn'
    case 'Inspection':
      return 'Kiểm định mẫu & Xác nhận PHI'
    case 'HarvestPrep':
      return 'Thu hoạch & Đóng gói'
    default:
      return description || activityType
  }
}

function mapApiLogToEntry(log: PublicFarmingLogApiDto): ImmutableTraceLogEntry {
  const title = mapActivityTitle(log.activityType, log.description)
  const summaryParts: string[] = []
  if (log.materialName) summaryParts.push(log.materialName)
  if (log.quarantineDays > 0) summaryParts.push(`Cách ly PHI ${log.quarantineDays} ngày`)
  if (summaryParts.length === 0) summaryParts.push(log.description)

  const detailParts = [log.description]
  if (log.materialName) detailParts.push(`Vật tư/Chế phẩm: ${log.materialName}.`)
  if (log.quarantineDays > 0) {
    detailParts.push(
      `Thời gian cách ly an toàn: ${log.quarantineDays} ngày (mốc an toàn: ${formatApiDate(log.safeDate)}).`,
    )
  }
  if (log.isLocked) detailParts.push('Bản ghi đã được chốt khóa bất biến.')

  return {
    stepNumber: log.sequenceNo,
    sequenceLabel: `#${String(log.sequenceNo).padStart(2, '0')}`,
    title,
    shortSummary: summaryParts.join(' · '),
    tooltipDetail: detailParts.join(' '),
    date: formatApiDate(log.occurredAt),
    prevHash: log.previousHash,
    currHash: log.currentHash,
    iconKey: mapActivityIcon(log.activityType),
  }
}

function parseCertificationItems(rawCerts: readonly string[]): readonly TraceCertificationItem[] {
  return rawCerts.map((raw, index) => {
    const normalized = normalizeCertificationLabel(raw)
    const match = /^(.+?)\s*\((.+)\)$/.exec(normalized)
    return {
      id: `cert-${index}`,
      name: match ? match[1].trim() : normalized,
      code: match ? match[2].trim() : `CERT-00${index + 1}`,
      validUntil: 'Còn hiệu lực',
      statusLabel: 'Hợp lệ',
    }
  })
}

function mapTraceApiToRecord(
  dto: PublicTraceApiDto,
  token: string,
  resolvedProductId: string,
  resolvedImageUrl?: string | null,
): TraceBatchRecord {
  const cleanProductName = normalizeCertificationLabel(dto.productName)
  const sortedLogs = [...dto.logs]
    .sort((a, b) => b.sequenceNo - a.sequenceNo)
    .map(mapApiLogToEntry)

  return {
    batchCode: dto.batchCode,
    productId: resolvedProductId,
    productName: cleanProductName,
    cooperativeName: dto.cooperativeName,
    cooperativeTaxCode: 'Đang xác thực',
    cooperativeAddress: `${dto.provinceName}, ${dto.regionName}`,
    cooperativeStatus: 'Đã kiểm duyệt',
    provinceName: dto.provinceName,
    regionLabel: dto.regionName,
    plantingDate: formatApiDate(dto.plantingDate),
    phiSafeDate: formatApiDate(dto.safeHarvestDate),
    harvestDate: formatApiDate(dto.harvestedAt),
    expiryDate: formatApiDate(dto.expiryDate),
    issueDate: formatApiDate(dto.harvestedAt),
    stockSummary: dto.isRecalled ? 'Đã khóa bán (Thu hồi)' : 'Đang mở bán đạt chuẩn',
    priceCtaText: 'Xem chi tiết sản phẩm',
    scanCount: dto.scanCount,
    hmacSignature: token,
    statusLabel: dto.isRecalled
      ? 'Đã thu hồi khẩn cấp'
      : dto.isExpired
        ? 'Lô hàng đã quá hạn sử dụng'
        : dto.isHashChainIntact
          ? 'Đang lưu hành hợp lệ · Toàn vẹn 100%'
          : 'Đang lưu hành hợp lệ',
    isRecalled: dto.isRecalled,
    recallReason:
      dto.recallReason ??
      'Lô hàng này đã được Ban Kiểm định kích hoạt lệnh thu hồi khẩn cấp và vô hiệu hóa tem QR.',
    recalledAt: formatApiDate(dto.harvestedAt),
    recalledBy: 'Ban Kiểm định Chất lượng Agritrace OCOP',
    productImageSlot: resolveCardImageSlot(dto.productName, dto.batchCode, resolvedImageUrl),
    orchardImageSlot: {
      key: `orchard-${dto.batchCode}`,
      label: `Vùng trồng ${dto.cooperativeName}`,
      ratioHint: '16:9',
    },
    certifications: parseCertificationItems(dto.validCertifications),
    logs: sortedLogs,
  }
}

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
                  Đơn vị xử lý: {record.recalledBy}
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

/** State 1: Chờ nhập (/trace without token) — Minimal Top Search Bar + Subtle Muted Prompt */
function TraceWaitingState() {
  const navigate = useNavigate()
  const [inputCode, setInputCode] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalized = inputCode.trim()
    if (!normalized) return
    navigate(`/trace/${encodeURIComponent(normalized)}`)
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <TopNavBar />

      <main className="mx-auto flex w-full max-w-[1536px] flex-1 flex-col px-4 pb-16 pt-8 sm:px-8 sm:pt-10 lg:px-12">
        {/* Top Minimalist Search Bar */}
        <section className="mx-auto w-full max-w-2xl">
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 rounded-full border border-outline-variant/70 bg-surface-container-lowest p-1.5 pl-5 shadow-sm transition-all focus-within:border-on-primary-fixed focus-within:shadow-md"
          >
            <Search
              className="h-4 w-4 shrink-0 text-on-surface-variant/70"
              aria-hidden="true"
            />
            <input
              type="text"
              value={inputCode}
              onChange={(event) => setInputCode(event.target.value)}
              placeholder="Nhập mã lô hoặc mã tem QR (VD: DT-XOAI-001)..."
              aria-label="Nhập mã lô hoặc token QR"
              className="min-w-0 flex-1 bg-transparent py-2 text-sm text-on-surface placeholder:text-outline focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
            >
              <span>Tra cứu</span>
            </button>
          </form>

          {/* Subtle Muted Helper Line Below Search */}
          <p className="mt-3 text-center text-xs text-on-surface-variant/65">
            Gợi ý nhanh:{' '}
            {SEEDED_SAMPLE_BATCHES.map((sample, idx) => (
              <span key={sample.code}>
                {idx > 0 && <span className="mx-1.5 opacity-50">·</span>}
                <Link
                  to={`/trace/${sample.code}`}
                  className="font-mono-tech transition-colors hover:text-tertiary hover:underline"
                >
                  {sample.label}
                </Link>
              </span>
            ))}
          </p>
        </section>

        {/* Airy Muted Empty Canvas Below */}
        <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
          <QrCode
            className="mb-3 h-10 w-10 text-on-surface-variant/25"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <p className="max-w-md text-sm text-on-surface-variant/55">
            Nhập mã lô in trên bao bì hoặc quét tem QR để xem hành trình canh tác, mốc an toàn cách
            ly PHI và chứng nhận vùng trồng.
          </p>
        </div>
      </main>

      <EditorialFooter activeQuickLink="Trang chủ" />
    </div>
  )
}

interface TraceTokenResolverProps {
  readonly token: string
}

/** Handles State 2 (Đang kiểm tra) -> State 3 (Không tìm thấy / Tem giả) or State 4 (Kết quả xác thực / Thu hồi) */
function TraceTokenResolver({ token }: TraceTokenResolverProps) {
  const [isChecking, setIsChecking] = useState(true)
  const [record, setRecord] = useState<TraceBatchRecord | null>(null)
  const [errorReason, setErrorReason] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    tracePublicApi(token, controller.signal)
      .then(async (dto) => {
        let resolvedProductId = ''
        let resolvedImageUrl: string | null = null
        try {
          const catalogMatch = await searchCatalogProductsApi(
            { search: dto.productName, pageSize: 1 },
            controller.signal,
          )
          resolvedProductId = catalogMatch.items[0]?.productId ?? ''
          resolvedImageUrl = catalogMatch.items[0]?.primaryImageUrl ?? null
        } catch {
          // Product link fallback is optional
        }

        if (!controller.signal.aborted) {
          setRecord(mapTraceApiToRecord(dto, token, resolvedProductId, resolvedImageUrl))
        }
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        if (err instanceof ApiError) {
          if (err.errorCode === 'QR_INVALID_SIGNATURE' || err.status === 422 || err.status === 404) {
            setErrorReason(
              'Mã QR không tồn tại trong hệ thống hoặc chữ ký số không hợp lệ (có dấu hiệu giả mạo).',
            )
          } else {
            setErrorReason(err.message)
          }
        } else {
          setErrorReason('Không thể kết nối máy chủ kiểm định QR.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsChecking(false)
        }
      })

    return () => controller.abort()
  }, [token])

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
              <p className="font-mono-tech break-all text-xs text-on-surface-variant">
                Đang xác thực mã {token.length > 24 ? `${token.slice(0, 24)}...` : token} và đối chiếu nhật ký canh tác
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
                Không tìm thấy hoặc tem QR không hợp lệ
              </h1>
              <p className="font-mono-tech break-all text-xs font-semibold text-on-primary-fixed/80">
                Mã vừa tra cứu: {token}
              </p>
              <p className="text-sm text-on-surface-variant">
                {errorReason ??
                  'Mã QR không tồn tại trong hệ thống hoặc có dấu hiệu giả mạo. Bạn có thể kiểm tra lại mã lô hoặc thử một mã mẫu bên dưới.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {SEEDED_SAMPLE_BATCHES.map((sample) => (
                <Link
                  key={sample.code}
                  to={`/trace/${sample.code}`}
                  className="font-mono-tech rounded-full bg-surface-container-lowest px-4 py-2 text-xs font-bold text-on-primary-fixed transition-colors hover:bg-secondary-container"
                >
                  {sample.label}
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
