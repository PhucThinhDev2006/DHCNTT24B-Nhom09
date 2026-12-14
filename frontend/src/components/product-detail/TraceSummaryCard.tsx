import { ArrowRight, BadgeCheck, Lock } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ORGANIC_EASE, SCROLL_VIEWPORT } from '../../lib/motion'
import type { ProductHarvestBatch } from '../../types/productDetail'

export interface TraceSummaryCardProps {
  readonly batch: ProductHarvestBatch
}

export function TraceSummaryCard({ batch }: TraceSummaryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 32 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={SCROLL_VIEWPORT}
      transition={{ duration: 0.9, delay: 0.16, ease: ORGANIC_EASE }}
      className="flex flex-col justify-between space-y-6 rounded-3xl bg-secondary-container p-6 sm:p-8 lg:col-span-6"
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-on-secondary-fixed">
            Nhật Ký Canh Tác Không Thể Sửa
          </h2>
          <BadgeCheck className="h-5 w-5 shrink-0 text-on-secondary-container" aria-hidden="true" />
        </div>

        <div className="space-y-3">
          {batch.traceLogs.map((log) => (
            <div
              key={`${batch.batchCode}-${log.sequenceNumber}`}
              className="flex items-start justify-between gap-3 rounded-2xl bg-surface-container-lowest p-4"
            >
              <div className="space-y-1">
                <div className="text-base font-bold text-on-surface">
                  {log.sequenceNumber} {log.title}
                </div>
                <div className="text-sm text-on-surface-variant">{log.metaText}</div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-1">
                <Lock className="h-3.5 w-3.5 text-tertiary" aria-hidden="true" />
                <span className="font-mono-tech text-xs text-on-surface-variant">
                  Hash {log.shortHash}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Link
        to={`/trace/${batch.batchCode}`}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-on-secondary-fixed transition-colors hover:text-tertiary"
      >
        <span>Xem toàn bộ hành trình &amp; xác thực QR</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </motion.div>
  )
}
