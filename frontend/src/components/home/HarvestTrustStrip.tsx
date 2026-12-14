import { useId } from 'react'
import { MapPin, QrCode, ShieldCheck } from 'lucide-react'
import { HERO_CONTENT, TRUST_CHIPS } from '../../data/homeData'
import type { ImageSlot, TrustChip } from '../../types/home'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface HarvestTrustStripProps {
  readonly harvestSlot?: ImageSlot
  readonly chips?: readonly TrustChip[]
}

export function HarvestTrustStrip({
  harvestSlot = HERO_CONTENT.harvestStripSlot,
  chips = TRUST_CHIPS,
}: HarvestTrustStripProps) {
  const tooltipId = useId()
  const renderChipIcon = (id: string) => {
    if (id === 'phi') return <ShieldCheck className="h-4 w-4" />
    if (id === 'qr') return <QrCode className="h-4 w-4 text-tertiary" />
    return <MapPin className="h-4 w-4 text-tertiary" />
  }

  return (
    <div className="relative overflow-hidden rounded-3xl bg-surface-container-low">
      <div className="h-64 w-full sm:h-80">
        <ImagePlaceholder slot={harvestSlot} className="h-full w-full rounded-t-3xl" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 bg-surface-container-low p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          {chips.map((chip) => {
            const isEmerald = chip.tone === 'emerald'
            const isMono = chip.id === 'qr'
            return (
              <span
                key={chip.id}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${
                  isEmerald
                    ? 'bg-tertiary-fixed/60 text-on-tertiary-fixed'
                    : 'bg-surface-container-lowest text-on-primary-fixed'
                } ${isMono ? 'font-mono-tech' : ''}`}
              >
                {renderChipIcon(chip.id)}
                {chip.label}
              </span>
            )
          })}
        </div>

        <div className="group relative">
          <button
            type="button"
            aria-label="Giải thích đồng bộ dữ liệu"
            aria-describedby={tooltipId}
            className="flex h-5 w-5 cursor-help items-center justify-center rounded-full border border-outline-variant text-xs font-semibold text-on-surface-variant transition-colors hover:bg-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
          >
            ?
          </button>
          <div
            id={tooltipId}
            role="tooltip"
            className="pointer-events-none invisible absolute bottom-full right-0 z-30 mb-2 w-64 rounded-xl bg-on-primary-fixed p-2.5 text-xs font-medium text-surface-container-lowest opacity-0 shadow-lg transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
          >
            Đồng bộ dữ liệu thời gian thực từ Hợp tác xã đến người tiêu dùng
          </div>
        </div>
      </div>
    </div>
  )
}
