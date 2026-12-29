import { useEffect, useId, useState } from 'react'
import { AlertCircle, ArrowRight, ChevronDown, Lock, RefreshCw, ShieldCheck } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ORGANIC_EASE } from '../../lib/motion'
import type { ProductHarvestBatch } from '../../types/productDetail'

export interface TraceSummaryCardProps {
  readonly batch: ProductHarvestBatch
  readonly isOpen: boolean
  readonly onToggle: () => void
  readonly isRetrying?: boolean
  readonly onRetry?: () => void
}

const DEFAULT_VISIBLE_LOGS = 3

export function TraceSummaryCard({
  batch,
  isOpen,
  onToggle,
  isRetrying = false,
  onRetry,
}: TraceSummaryCardProps) {
  const helpTooltipId = useId()
  const contentId = useId()
  const [showAllLogs, setShowAllLogs] = useState(false)
  const [isHelpOpen, setIsHelpOpen] = useState(false)

  useEffect(() => {
    if (!isHelpOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsHelpOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isHelpOpen])

  if (!batch.isSellable || !batch.batchId) {
    return null
  }

  const visibleLogs = showAllLogs
    ? batch.traceLogs
    : batch.traceLogs.slice(0, DEFAULT_VISIBLE_LOGS)
  const hiddenCount = Math.max(0, batch.traceLogs.length - DEFAULT_VISIBLE_LOGS)

  return (
    <section
      id="traceability-panel"
      aria-labelledby="traceability-heading"
      className="scroll-mt-24"
    >
      {/* Minimal Frameless Accordion Row Header */}
      <h3 id="traceability-heading">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={contentId}
          className="flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-[#111C13] transition-colors hover:text-[#15803D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F7F2]"
        >
          <span className="text-base font-bold tracking-[-0.015em] sm:text-lg">
            Nhật ký canh tác
          </span>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-[#4E5A4C] transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-[#111C13]' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      </h3>

      {/* Collapsible Content Body */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={contentId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.26, ease: ORGANIC_EASE }}
            className="overflow-hidden"
          >
            <div className="space-y-5 pb-6 pt-1">
              {/* Relocated Batch Meta Strip: Batch Code + PHI Pill + Help ? Tooltip */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-sm font-bold text-[#111C13]">
                    Lô {batch.batchCode}
                  </span>
                  {batch.phiStatusLabel && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#15803D]/12 px-3 py-1 text-xs font-semibold text-[#14532D]">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Đạt cách ly PHI</span>
                    </span>
                  )}
                </div>

                {/* Help ? Tooltip */}
                <div className="group relative inline-flex">
                  <button
                    type="button"
                    onClick={() => setIsHelpOpen((prev) => !prev)}
                    aria-expanded={isHelpOpen}
                    aria-label="Giải thích nhật ký canh tác"
                    aria-describedby={helpTooltipId}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#1E2D1E]/25 bg-white text-xs font-bold text-[#1E2D1E] transition-colors duration-150 hover:border-[#1E2D1E] hover:bg-[#1E2D1E] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
                  >
                    ?
                  </button>
                  <div
                    id={helpTooltipId}
                    role="tooltip"
                    className={`pointer-events-none absolute right-0 top-full z-30 mt-2 w-72 max-w-[calc(100vw-3rem)] rounded-[12px] bg-[#1E2D1E] p-3 text-left text-xs font-medium leading-relaxed text-white shadow-lg transition-opacity duration-150 ${
                      isHelpOpen
                        ? 'visible opacity-100'
                        : 'invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100'
                    }`}
                  >
                    Lịch sử chăm sóc được hợp tác xã ghi nhận nối tiếp theo thời gian thực cho đúng
                    lô bạn đang chọn.
                  </div>
                </div>
              </div>

              {/* Connected Farming Log Timeline */}
              {batch.traceLogError ? (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-red-200 bg-red-50 p-5 text-sm text-[#912018]"
                >
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{batch.traceLogError}</span>
                  </div>
                  {onRetry && (
                    <button
                      type="button"
                      onClick={onRetry}
                      disabled={isRetrying}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-[#912018] transition-colors hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] disabled:opacity-60"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${isRetrying ? 'animate-spin' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{isRetrying ? 'Đang tải...' : 'Thử lại'}</span>
                    </button>
                  )}
                </div>
              ) : visibleLogs.length > 0 ? (
                <div className="space-y-4">
                  <ol className="relative space-y-3 before:absolute before:bottom-3 before:left-[15px] before:top-3 before:w-px before:bg-[#1E2D1E]/15">
                    {visibleLogs.map((log) => (
                      <li
                        key={`${batch.batchCode}-${log.sequenceNumber}`}
                        className="relative pl-11"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute left-2 top-5 flex h-4 w-4 items-center justify-center rounded-full bg-[#15803D]/18"
                        >
                          <span className="h-2 w-2 rounded-full bg-[#15803D]" />
                        </span>

                        <div className="flex items-center justify-between gap-3 rounded-[14px] border border-[#1E2D1E]/8 bg-white/80 p-4 sm:px-5">
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold text-[#15803D]">
                                {log.sequenceNumber}
                              </span>
                              <h4 className="text-sm font-semibold text-[#111C13] sm:text-[15px]">
                                {log.title}
                              </h4>
                            </div>
                            <p className="break-words text-xs leading-relaxed text-[#4E5A4C] sm:text-sm">
                              {log.metaText}
                            </p>
                          </div>

                          {/* Lock Icon Only — Hover/Focus Reveals "Đã ghi nhận · Không thể chỉnh sửa" */}
                          <span className="group relative inline-flex shrink-0">
                            <button
                              type="button"
                              aria-label="Đã ghi nhận · Không thể chỉnh sửa"
                              className="flex h-9 w-9 cursor-default items-center justify-center rounded-full bg-[#F6F7F2] text-[#15803D] transition-colors hover:bg-[#1E2D1E] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
                            >
                              <Lock className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <span
                              role="tooltip"
                              className="pointer-events-none invisible absolute bottom-full right-0 z-20 mb-2 whitespace-nowrap rounded-lg bg-[#1E2D1E] px-2.5 py-1.5 text-[11px] font-semibold text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
                            >
                              Đã ghi nhận · Không thể chỉnh sửa
                            </span>
                          </span>
                        </div>
                      </li>
                    ))}
                  </ol>

                  {hiddenCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAllLogs((prev) => !prev)}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-[#1E2D1E] transition-colors hover:bg-[#1E2D1E]/6 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
                    >
                      <span>
                        {showAllLogs ? 'Thu gọn nhật ký' : `Xem thêm ${hiddenCount} mốc canh tác`}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${showAllLogs ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-sm text-[#4E5A4C]">
                  Bấm Xem chi tiết bên dưới để kiểm tra đầy đủ hành trình canh tác của lô{' '}
                  <strong className="font-mono text-[#111C13]">{batch.batchCode}</strong>.
                </p>
              )}

              {/* Footer Action to Full Public Trace Page */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <p className="text-xs text-[#4E5A4C]">
                  Mỗi lô hàng gắn một tem QR định danh riêng để đối chiếu chứng nhận hợp tác xã và
                  tình trạng thu hồi.
                </p>

                <Link
                  to={`/trace/${encodeURIComponent(batch.qrSignedPayload || batch.batchCode)}`}
                  className="group inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#1E2D1E] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2C422B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2 sm:text-sm"
                >
                  <span>Xem chi tiết</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
