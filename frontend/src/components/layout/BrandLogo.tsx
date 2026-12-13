import { Link } from 'react-router-dom'
import { BRAND_LOGO_SLOT } from '../../data/homeData'
import type { ImageSlot } from '../../types/home'
import { ImagePlaceholder } from '../common/ImagePlaceholder'

export interface BrandLogoProps {
  readonly tone?: 'dark' | 'light'
  readonly logoSlot?: ImageSlot
  readonly showAvatar?: boolean
}

export function BrandLogo({
  tone = 'dark',
  logoSlot = BRAND_LOGO_SLOT,
  showAvatar = true,
}: BrandLogoProps) {
  const prefixColor = tone === 'dark' ? 'text-surface-container-lowest' : 'text-on-primary-fixed'

  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight transition-opacity hover:opacity-90"
    >
      {showAvatar && (
        <ImagePlaceholder
          slot={logoSlot}
          compact
          className="h-9 w-9 shrink-0 rounded-full ring-1 ring-white/15"
        />
      )}
      <span className="inline-flex items-center whitespace-nowrap">
        <span className={prefixColor}>AgriTrade -&nbsp;</span>
        <span className="text-ocop-o1">O</span>
        <span className="text-ocop-c">C</span>
        <span className="text-ocop-o2">O</span>
        <span className="text-ocop-p">P</span>
      </span>
    </Link>
  )
}
