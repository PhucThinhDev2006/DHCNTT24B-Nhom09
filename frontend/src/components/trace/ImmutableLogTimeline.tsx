import {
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

function renderWatermarkIcon(iconKey: TraceLogIconKey) {
  const iconClass = 'h-24 w-24 stroke-[1.5] text-secondary/20 sm:h-28 sm:w-28'
  switch (iconKey) {
    case 'harvest':
      return <Package className={iconClass} aria-hidden="true" />
    case 'inspection':
      return <FlaskConical className={iconClass} aria-hidden="true" />
    case 'pesticide':
      return <Leaf className={iconClass} aria-hidden="true" />
    case 'irrigation':
      return <Droplets className={iconClass} aria-hidden="true" />
    case 'fertilizing':
      return <Sprout className={iconClass} aria-hidden="true" />
    case 'seeding':
      return <Flower2 className={iconClass} aria-hidden="true" />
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
      <div className="relative space-y-3.5 pl-6 before:absolute before:bottom-6 before:left-2.5 before:top-6 before:w-0.5 before:bg-secondary-container before:content-['']">
        {logs.map((entry, index) => {
          const isLatest = index === 0
          const isExpanded = Boolean(expandedSteps[entry.stepNumber])
          const isTooltipOpen = activeTooltipStep === entry.stepNumber
          const tooltipId = `trace-log-tooltip-${entry.stepNumber}`
          const panelId = `trace-log-hash-${entry.stepNumber}`

          return (
            <article
              key={entry.sequenceLabel}
              className="relative rounded-2xl border border-outline-variant/50 bg-surface-container-low transition-colors hover:border-outline-variant"
            >
              {/* Numbered Timeline Marker */}
              <span
                aria-hidden="true"
                className={`absolute -left-6 top-6 z-10 flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ring-4 ring-surface-container-lowest ${
                  isLatest
                    ? 'bg-on-primary-fixed text-surface-container-lowest'
                    : 'bg-secondary text-surface-container-lowest'
                }`}
              >
                {entry.stepNumber}
              </span>

              {/* Clipped Giant Right-Side Botanical Watermark */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
              >
                <div className="absolute right-8 top-1/2 -translate-y-1/2 sm:right-10">
                  {renderWatermarkIcon(entry.iconKey)}
                </div>
              </div>

              {/* Top-Right Info Tooltip Trigger */}
              <div
                className="group absolute right-3 top-3 z-20"
                onClick={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => onToggleTooltip(entry.stepNumber)}
                  aria-label={`Xem chi tiết bước ${entry.sequenceLabel}`}
                  aria-describedby={tooltipId}
                  aria-expanded={isTooltipOpen}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
                >
                  <Info className="h-4 w-4" />
                </button>
                <div
                  id={tooltipId}
                  role="tooltip"
                  className={`pointer-events-none absolute bottom-full right-0 z-30 mb-2 w-72 rounded-xl bg-on-primary-fixed p-3.5 text-xs leading-relaxed text-surface-container-lowest shadow-lg transition-opacity duration-200 sm:w-80 ${
                    isTooltipOpen
                      ? 'visible opacity-100'
                      : 'invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100'
                  }`}
                >
                  <p className="font-semibold text-tertiary-fixed">{entry.shortSummary}</p>
                  <p className="mt-1 text-surface-container-lowest/90">{entry.tooltipDetail}</p>
                </div>
              </div>

              {/* Bottom-Right Green Lock Badge */}
              <span
                title="Đã khóa SHA-256"
                className="pointer-events-none absolute bottom-3.5 right-3.5 z-10 inline-flex text-tertiary"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
              </span>

              {/* Clickable Card Body */}
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls={panelId}
                onClick={() => onToggleStep(entry.stepNumber)}
                className="relative z-10 block w-full cursor-pointer select-none rounded-2xl px-5 py-5 pr-28 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary sm:px-6 sm:py-6 sm:pr-36"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`font-mono-tech rounded-md px-2 py-0.5 text-xs font-semibold ${
                      isLatest
                        ? 'bg-on-primary-fixed text-surface-container-lowest'
                        : 'bg-surface-container-highest text-on-surface'
                    }`}
                  >
                    {entry.sequenceLabel}
                  </span>
                  <span className="font-mono-tech text-sm text-on-surface-variant">
                    {entry.date}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-bold leading-snug text-on-surface sm:text-lg">
                  {entry.title}
                </h3>
              </button>

              {/* Hidden-by-Default Prev -> Curr Hash Strip */}
              {isExpanded && (
                <div id={panelId} className="relative z-10 px-5 pb-4 pt-0 pr-12 sm:px-6 sm:pb-5">
                  <div className="font-mono-tech inline-flex flex-wrap items-center gap-2 rounded-lg border border-outline-variant/40 bg-surface-container-lowest/95 px-3 py-2 text-xs text-on-surface-variant">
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
                </div>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
