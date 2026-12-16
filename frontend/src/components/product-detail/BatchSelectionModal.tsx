import { useEffect } from 'react'
import { Check, Layers, Minus, Plus, ShoppingCart, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { ORGANIC_EASE } from '../../lib/motion'
import type { ProductHarvestBatch } from '../../types/productDetail'
import { formatShortUnit } from '../../utils/productImageMapper'

export interface BatchSelectionModalProps {
  readonly isOpen: boolean
  readonly batches: readonly ProductHarvestBatch[]
  readonly selectedBatch: ProductHarvestBatch
  readonly quantity: number
  readonly onSelectBatch: (batchCode: string) => void
  readonly onDecreaseQuantity: () => void
  readonly onIncreaseQuantity: () => void
  readonly onConfirm: () => void
  readonly onClose: () => void
}

export function BatchSelectionModal({
  isOpen,
  batches,
  selectedBatch,
  quantity,
  onSelectBatch,
  onDecreaseQuantity,
  onIncreaseQuantity,
  onConfirm,
  onClose,
}: BatchSelectionModalProps) {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  const formattedTotal = `${(selectedBatch.unitPrice * quantity).toLocaleString('vi-VN')}đ`

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="batch-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-primary-fixed/55 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.35, ease: ORGANIC_EASE }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-xl space-y-5 rounded-3xl bg-surface-container-lowest p-6 shadow-2xl sm:p-8"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-on-secondary-container" aria-hidden="true" />
                <h2
                  id="batch-modal-title"
                  className="text-xl font-bold text-on-primary-fixed"
                >
                  Chọn Lô Thu Hoạch Đang Mở Bán
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng chọn lô thu hoạch"
                className="p-1 text-on-surface-variant transition-colors hover:text-on-primary-fixed focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Batch Radio List */}
            <div className="space-y-3" role="radiogroup" aria-label="Chọn lô thu hoạch">
              {batches.map((batch) => {
                const isSelected = batch.batchCode === selectedBatch.batchCode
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
                        : 'border border-outline-variant/60 bg-surface-container-low/70 hover:bg-surface-container-low'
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
                      {batch.availableQuantity}
                      {formatShortUnit(batch.unitLabel) === 'kg'
                        ? 'kg'
                        : ` ${formatShortUnit(batch.unitLabel)}`}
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

            {/* Quantity & Confirm Bar */}
            <div className="space-y-4 border-t border-outline-variant/50 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center rounded-full border border-outline-variant bg-surface-container-lowest px-2 py-1">
                    <button
                      type="button"
                      onClick={onDecreaseQuantity}
                      disabled={quantity <= 1}
                      aria-label="Giảm số lượng"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-on-surface transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[84px] px-3 text-center text-sm font-bold text-on-surface">
                      {quantity} {formatShortUnit(selectedBatch.unitLabel)}
                    </span>
                    <button
                      type="button"
                      onClick={onIncreaseQuantity}
                      disabled={quantity >= selectedBatch.availableQuantity}
                      aria-label="Tăng số lượng"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-on-surface transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <span className="text-sm font-medium text-on-surface-variant">
                    Số lượng:{' '}
                    <strong className="font-bold text-tertiary">
                      {selectedBatch.availableQuantity}
                      {formatShortUnit(selectedBatch.unitLabel) === 'kg'
                        ? 'kg'
                        : ` ${formatShortUnit(selectedBatch.unitLabel)}`}
                    </strong>
                  </span>
                </div>

                <div className="text-right">
                  <p className="text-xs text-on-secondary-fixed-variant">Tạm tính</p>
                  <p className="text-lg font-extrabold text-on-primary-fixed">{formattedTotal}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onConfirm}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-3.5 text-sm font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed active:scale-[0.99]"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Thêm vào giỏ hàng</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
