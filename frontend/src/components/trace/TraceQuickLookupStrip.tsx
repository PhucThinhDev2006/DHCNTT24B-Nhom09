import type { FormEvent } from 'react'
import { Search } from 'lucide-react'
import { motion } from 'motion/react'
import { ORGANIC_EASE, SCROLL_VIEWPORT } from '../../lib/motion'

export interface TraceQuickLookupStripProps {
  readonly value: string
  readonly onChange: (nextValue: string) => void
  readonly onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function TraceQuickLookupStrip({
  value,
  onChange,
  onSubmit,
}: TraceQuickLookupStripProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={SCROLL_VIEWPORT}
      transition={{ duration: 0.95, delay: 0.12, ease: ORGANIC_EASE }}
      className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-secondary-container p-5 sm:p-6 md:flex-row"
    >
      <div className="shrink-0">
        <h3 className="text-xl font-bold text-on-secondary-fixed">Tra cứu thêm?</h3>
      </div>

      <form
        onSubmit={onSubmit}
        className="flex w-full flex-col items-stretch gap-3 sm:flex-row sm:items-center md:max-w-xl"
      >
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Nhập mã lô hoặc token QR — VD: TN-CHE-001, LD-CAFE-001"
          aria-label="Nhập mã lô hoặc token QR để tra cứu"
          className="flex-1 rounded-full border-0 bg-surface-container-lowest px-5 py-3 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-on-primary-fixed"
        />
        <button
          type="submit"
          aria-label="Tra cứu ngay"
          className="flex shrink-0 items-center justify-center rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-3 text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed active:scale-95"
        >
          <Search className="h-5 w-5" aria-hidden="true" />
        </button>
      </form>
    </motion.section>
  )
}
