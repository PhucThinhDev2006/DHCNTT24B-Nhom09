import { Check, Layers } from 'lucide-react'
import { motion } from 'motion/react'
import { ORGANIC_EASE, SCROLL_VIEWPORT } from '../../lib/motion'
import type { ProductHarvestBatch } from '../../types/productDetail'

export interface BatchSelectorCardProps {
  readonly batches: readonly ProductHarvestBatch[]
  readonly selectedBatchCode: string
  readonly onSelectBatch: (batchCode: string) => void
}

export function BatchSelectorCard({
  batches,
  selectedBatchCode,
  onSelectBatch,
}: BatchSelectorCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -32 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={SCROLL_VIEWPORT}
      transition={{ duration: 0.9, delay: 0.1, ease: ORGANIC_EASE }}
      className="space-y-5 rounded-3xl bg-secondary-container p-6 sm:p-8 lg:col-span-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-on-secondary-fixed">
          Chọn Lô Thu Hoạch Đang Mở Bán
        </h2>
        <Layers className="h-5 w-5 shrink-0 text-on-secondary-container" aria-hidden="true" />
      </div>

      <div className="space-y-3" role="radiogroup" aria-label="Chọn lô thu hoạch">
        {batches.map((batch) => {
          const isSelected = batch.batchCode === selectedBatchCode
          return (
            <button
              key={batch.batchCode}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectBatch(batch.batchCode)}
              className={`w-full rounded-2xl p-5 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary ${
                isSelected
                  ? 'border-2 border-on-primary-fixed bg-surface-container-lowest shadow-sm'
                  : 'border border-outline-variant/50 bg-surface-container-lowest/70 hover:bg-surface-container-lowest'
              }`}
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-tech text-xs font-bold text-on-surface">
                    {batch.batchCode}
                  </span>
                  <span className="rounded-full bg-tertiary-fixed px-2.5 py-0.5 text-[11px] font-bold text-on-tertiary-fixed-variant">
                    {batch.phiStatusLabel}
                  </span>
                </div>
                {isSelected ? (
                  <span
                    aria-label="Đang chọn"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-on-primary-fixed text-surface-container-lowest"
                  >
                    <Check className="h-4 w-4 stroke-[2.5]" />
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="inline-flex h-7 w-7 shrink-0 rounded-full border-2 border-outline-variant/80"
                  />
                )}
              </div>

              <p className="text-sm text-on-surface-variant">
                Thu hoạch {batch.harvestDate} · HSD {batch.expiryDate} · Còn{' '}
                {batch.availableQuantity} {batch.unitLabel}
              </p>

              <div className="mt-2 text-xl font-bold text-on-surface">
                {batch.priceText}
                <span className="text-sm font-normal text-on-surface-variant">
                  /{batch.unitLabel}
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}
