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
import { AnimatePresence, motion } from 'motion/react'
import { ORGANIC_EASE } from '../../lib/motion'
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.25, ease: ORGANIC_EASE }}
      className="space-y-6 lg:col-span-7"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-outline-variant/40 pb-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <span className="text-xs font-semibold tracking-wider text-secondary">Farming Log</span>
          <h2 className="text-2xl font-bold text-on-surface">Nhật ký canh tác</h2>
        </div>

        <button
          type="button"
          onClick={onVerifyChain}
          disabled={isVerifying}
          aria-label="Kiểm chứng lại tính toàn vẹn nhật ký"
          title="Kiểm chứng lại nhật ký"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-container-low text-on-surface transition-colors hover:bg-surface-container-lowest active:scale-95 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${isVerifying ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Connected Vertical Timeline — auto-cascades top to bottom on mount */}
      <div className="relative space-y-3.5 pl-6">
        {/* Animated Botanical Vertical Rail */}
        <motion.span
          aria-hidden="true"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.25, delay: 0.35, ease: ORGANIC_EASE }}
          className="pointer-events-none absolute bottom-6 left-2.5 top-6 w-0.5 origin-top bg-secondary-container"
        />

        {logs.map((entry, index) => {
          const isLatest = index === 0
          const isExpanded = Boolean(expandedSteps[entry.stepNumber])
          const isTooltipOpen = activeTooltipStep === entry.stepNumber
          const tooltipId = `trace-log-tooltip-${entry.stepNumber}`
          const panelId = `trace-log-hash-${entry.stepNumber}`

          return (
            <motion.article
              key={entry.sequenceLabel}
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.42 + index * 0.16,
                ease: ORGANIC_EASE,
              }}
              whileHover={{
                y: -3,
                transition: { duration: 0.28, ease: ORGANIC_EASE },
              }}
              className="group/card relative rounded-2xl border border-outline-variant/50 bg-surface-container-low transition-[border-color,box-shadow] duration-300 hover:border-outline-variant hover:shadow-[0_12px_28px_rgba(27,28,24,0.07)]"
            >
              {/* Numbered Timeline Marker */}
              <span
                aria-hidden="true"
                className={`absolute -left-6 top-6 z-10 flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ring-4 ring-surface ${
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
                <div className="absolute right-8 top-1/2 -translate-y-1/2 transition-transform duration-300 group-hover/card:scale-105 sm:right-10">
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
                title="Nhật ký đã khóa"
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

              {/* Smooth Accordion Prev -> Curr Hash Strip */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    id={panelId}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.32, ease: ORGANIC_EASE }}
                    className="relative z-10 overflow-hidden"
                  >
                    <div className="px-5 pb-4 pt-0 pr-12 sm:px-6 sm:pb-5">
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
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.article>
          )
        })}
      </div>
    </motion.div>
  )
}
