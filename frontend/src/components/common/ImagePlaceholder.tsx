import { useState } from 'react'
import { Image as ImageIcon } from 'lucide-react'
import type { ImageSlot } from '../../types/home'

export interface ImagePlaceholderProps {
  readonly slot: ImageSlot
  readonly className?: string
  readonly compact?: boolean
  readonly eager?: boolean
}

export function ImagePlaceholder({
  slot,
  className = '',
  compact = false,
  eager = false,
}: ImagePlaceholderProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  if (slot.src && failedSrc !== slot.src) {
    return (
      <img
        src={slot.src}
        alt={slot.label}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailedSrc(slot.src ?? null)}
        className={`object-cover ${className}`}
      />
    )
  }

  return (
    <div
      role="img"
      aria-label={`${slot.label} (${slot.ratioHint})`}
      className={`flex flex-col items-center justify-center gap-1.5 border border-dashed border-outline-variant bg-secondary-container/45 text-on-secondary-container select-none ${className}`}
    >
      <ImageIcon className={compact ? 'h-4 w-4 opacity-70' : 'h-7 w-7 opacity-70'} />
      {!compact && (
        <div className="px-3 text-center">
          <p className="text-xs font-semibold text-on-secondary-fixed-variant">{slot.label}</p>
          <p className="font-mono-tech text-[11px] text-on-secondary-container/80">{slot.ratioHint}</p>
        </div>
      )}
    </div>
  )
}
