import { ArrowRight, BadgeCheck, ChevronDown, Lock } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ORGANIC_EASE } from '../../lib/motion'
import type { ProductHarvestBatch } from '../../types/productDetail'

export interface TraceSummaryCardProps {
  readonly batch: ProductHarvestBatch
  readonly isOpen: boolean
  readonly onToggle: () => void
}

export function TraceSummaryCard({ batch, isOpen, onToggle }: TraceSummaryCardProps) {
  return (
    <section id="traceability-panel" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-outline-variant/50 bg-surface-container-low px-6 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <BadgeCheck className="h-5 w-5 text-tertiary" aria-hidden="true" />
          <span className="text-sm font-semibold text-on-surface">
            Minh bạch nguồn gốc lô{' '}
            <strong className="font-mono-tech text-xs font-bold text-on-primary-fixed">
              {batch.batchCode}
            </strong>
          </span>
        </div>

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls="farming-log-frame"
          className="inline-flex items-center gap-2 rounded-full bg-secondary-container px-5 py-2.5 text-sm font-bold text-on-secondary-fixed transition-colors hover:bg-on-primary-fixed hover:text-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
        >
          <span>{isOpen ? 'Ẩn nhật ký canh tác' : 'Xem nhật ký canh tác'}</span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id="farming-log-frame"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.45, ease: ORGANIC_EASE }}
            className="overflow-hidden"
          >
            <div className="space-y-6 rounded-3xl bg-secondary-container p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-on-secondary-fixed">Nhật ký Canh tác</h2>
                <span className="font-mono-tech rounded-full bg-surface-container-lowest px-3 py-1 text-xs font-bold text-on-surface">
                  Lô {batch.batchCode}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {batch.traceLogs.map((log) => (
                  <div
                    key={`${batch.batchCode}-${log.sequenceNumber}`}
                    className="flex flex-col justify-between gap-4 rounded-2xl bg-surface-container-lowest p-5"
                  >
                    <div className="space-y-1.5">
                      <div className="text-base font-bold text-on-surface">
                        {log.sequenceNumber} {log.title}
                      </div>
                      <div className="text-sm text-on-surface-variant">{log.metaText}</div>
                    </div>
                    <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-surface-container px-3 py-1">
                      <Lock className="h-3.5 w-3.5 text-tertiary" aria-hidden="true" />
                      <span className="font-mono-tech text-xs text-on-surface-variant">
                        Hash {log.shortHash}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-1">
                <Link
                  to={`/trace/${batch.batchCode}`}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-on-secondary-fixed transition-colors hover:text-tertiary"
                >
                  <span>Xem toàn bộ hành trình &amp; xác thực QR</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
