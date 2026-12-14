import {
  ChevronDown,
  Droplets,
  FlaskConical,
  Flower2,
  Info,
  Leaf,
  Lock,
  Package,
  RefreshCw,
  Sprout,
} from 'lucide-react'
import type { ImmutableTraceLogEntry, TraceLogIconKey } from '../../types/trace'

export interface ImmutableLogTimelineProps {
  readonly logs: readonly ImmutableTraceLogEntry[]
  readonly expandedSteps: Record<number, boolean>
  readonly activeTooltipStep: number | null
  readonly isVerifying: boolean
  readonly onToggleStep: (stepNumber: number) => void
  readonly onToggleTooltip: (stepNumber: number) => void
  readonly onVerifyChain: () => void
}

function renderLogIcon(iconKey: TraceLogIconKey) {
  switch (iconKey) {
    case 'harvest':
      return <Package className="h-5 w-5" aria-hidden="true" />
    case 'inspection':
      return <FlaskConical className="h-5 w-5" aria-hidden="true" />
    case 'pesticide':
      return <Leaf className="h-5 w-5" aria-hidden="true" />
    case 'irrigation':
      return <Droplets className="h-5 w-5" aria-hidden="true" />
    case 'fertilizing':
      return <Sprout className="h-5 w-5" aria-hidden="true" />
    case 'seeding':
      return <Flower2 className="h-5 w-5" aria-hidden="true" />
  }
}

export function ImmutableLogTimeline({
  logs,
  expandedSteps,
  activeTooltipStep,
  isVerifying,
  onToggleStep,
  onToggleTooltip,
  onVerifyChain,
}: ImmutableLogTimelineProps) {
  return (
    <div className="space-y-6 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6 sm:p-7 lg:col-span-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-surface-variant pb-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <span className="text-xs font-semibold tracking-wider text-secondary">
            NHẬT KÝ CANH TÁC BẤT BIẾN — SHA-256
          </span>
          <h2 className="text-2xl font-bold text-on-surface">Nhật ký Canh tác Bất biến</h2>
        </div>

        <button
          type="button"
          onClick={onVerifyChain}
          disabled={isVerifying}
          aria-label="Kiểm chứng lại chuỗi băm SHA-256"
          title="Kiểm chứng lại chuỗi băm"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-container-low text-on-surface transition-colors hover:bg-secondary-container active:scale-95 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${isVerifying ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Connected Vertical Timeline */}
      <div className="relative space-y-3 pl-6 before:absolute before:bottom-4 before:left-2.5 before:top-4 before:w-0.5 before:bg-secondary-container before:content-['']">
        {logs.map((entry, index) => {
          const isLatest = index === 0
          const isExpanded = Boolean(expandedSteps[entry.stepNumber])
          const isTooltipOpen = activeTooltipStep === entry.stepNumber
          const tooltipId = `trace-log-tooltip-${entry.stepNumber}`
          const panelId = `trace-log-hash-${entry.stepNumber}`

          return (
            <div
              key={entry.sequenceLabel}
              className="relative rounded-xl border border-outline-variant/40 bg-surface-container-low transition-colors hover:border-outline-variant"
            >
              {/* Numbered Timeline Marker */}
              <span
                aria-hidden="true"
                className={`absolute -left-6 top-5 flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ring-4 ring-surface-container-lowest ${
                  isLatest
                    ? 'bg-on-primary-fixed text-surface-container-lowest'
                    : 'bg-secondary text-surface-container-lowest'
                }`}
              >
                {entry.stepNumber}
              </span>

              {/* Clickable Card Header */}
              <div
                onClick={() => onToggleStep(entry.stepNumber)}
                className="flex cursor-pointer select-none items-center justify-between gap-3 p-3.5 sm:p-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {/* Top-Left Rounded Icon Box */}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary-container/60 text-on-primary-fixed">
                    {renderLogIcon(entry.iconKey)}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`font-mono-tech rounded px-1.5 py-0.5 text-xs font-semibold ${
                          isLatest
                            ? 'bg-on-primary-fixed text-surface-container-lowest'
                            : 'bg-surface-container-highest text-on-surface'
                        }`}
                      >
                        {entry.sequenceLabel}
                      </span>

                      <h3 className="text-sm font-bold text-on-surface sm:text-base">
                        {entry.title}
                      </h3>

                      {/* Info Tooltip Trigger beside Title */}
                      <div
                        className="group relative inline-flex items-center"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => onToggleTooltip(entry.stepNumber)}
                          aria-label={`Xem mô tả bước ${entry.sequenceLabel}`}
                          aria-describedby={tooltipId}
                          aria-expanded={isTooltipOpen}
                          className="flex h-5 w-5 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
                        >
                          <Info className="h-3.5 w-3.5" />
                        </button>
                        <div
                          id={tooltipId}
                          role="tooltip"
                          className={`pointer-events-none absolute bottom-full left-0 z-30 mb-2 w-64 rounded-xl bg-on-primary-fixed p-3 text-xs leading-relaxed text-surface-container-lowest shadow-lg transition-opacity duration-200 sm:left-1/2 sm:w-72 sm:-translate-x-1/2 ${
                            isTooltipOpen
                              ? 'visible opacity-100'
                              : 'invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100'
                          }`}
                        >
                          {entry.tooltipDetail}
                        </div>
                      </div>
                    </div>

                    <p className="mt-0.5 truncate text-xs text-on-surface-variant sm:text-sm">
                      {entry.shortSummary}
                    </p>
                  </div>
                </div>

                {/* Right Date, Lock & Accordion Toggle */}
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono-tech hidden text-xs text-on-surface-variant sm:inline">
                    {entry.date}
                  </span>
                  <span
                    title="Đã khóa SHA-256"
                    className="inline-flex text-on-tertiary-fixed-variant"
                  >
                    <Lock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    aria-label={isExpanded ? 'Thu gọn chuỗi băm' : 'Mở rộng chuỗi băm'}
                    onClick={(event) => {
                      event.stopPropagation()
                      onToggleStep(entry.stepNumber)
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-outline-variant/60 bg-surface-container-lowest text-on-surface-variant transition-colors hover:text-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Hidden-by-Default Prev -> Curr Hash Accordion Panel */}
              {isExpanded && (
                <div id={panelId} className="px-3.5 pb-3.5 pt-0 sm:px-4 sm:pb-4">
                  <div className="font-mono-tech flex flex-wrap items-center justify-between gap-2 rounded-lg border border-outline-variant/30 bg-surface-container-lowest px-3 py-2 text-xs text-on-surface-variant">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={
                          entry.prevHash === 'GENESIS' ? 'font-semibold text-on-surface' : ''
                        }
                      >
                        Prev: {entry.prevHash}
                      </span>
                      <span className="text-on-tertiary-fixed-variant" aria-hidden="true">
                        →
                      </span>
                      <span className="font-semibold text-on-surface">Curr: {entry.currHash}</span>
                    </div>
                    <span className="text-xs text-on-surface-variant sm:hidden">{entry.date}</span>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
