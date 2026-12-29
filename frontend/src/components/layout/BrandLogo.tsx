import { Link } from 'react-router-dom'
import { BRAND_LOGO_SLOT } from '../../data/homeData'
import type { ImageSlot } from '../../types/home'

export interface BrandLogoProps {
  readonly tone?: 'dark' | 'light'
  readonly logoSlot?: ImageSlot
  readonly showAvatar?: boolean
  readonly showWordmark?: boolean
}

export function BrandLogo({
  tone = 'dark',
  logoSlot = BRAND_LOGO_SLOT,
  showAvatar = true,
  showWordmark = true,
}: BrandLogoProps) {
  const prefixColor = tone === 'dark' ? 'text-surface-container-lowest' : 'text-on-primary-fixed'
  const logoFilterClass = tone === 'dark' ? 'brightness-0 invert' : ''

  return (
    <Link
      to="/"
      aria-label="Agritrace OCOP - Trang chủ"
      className="inline-flex items-end gap-2 text-xl leading-none font-extrabold tracking-tight transition-opacity hover:opacity-85"
    >
      {showAvatar && logoSlot.src && (
        <img
          src={logoSlot.src}
          alt={logoSlot.label || 'Logo AgriTrace'}
          className={`h-9 w-auto shrink-0 object-contain ${logoFilterClass}`}
        />
      )}
      {showWordmark && (
        <span className="inline-flex items-baseline whitespace-nowrap pb-[1px]">
          <span className={prefixColor}>Agritrace&nbsp;</span>
          <span className="text-ocop-o1">O</span>
          <span className="text-ocop-c">C</span>
          <span className="text-ocop-o2">O</span>
          <span className="text-ocop-p">P</span>
        </span>
      )}
    </Link>
  )
}
