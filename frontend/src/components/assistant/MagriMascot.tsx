/**
 * Magri Pixel Mascot
 *
 * Mascot is fan art inspired by Mayreel from Guardian Tales (Kong Studios).
 * Non-commercial student project, not affiliated with or endorsed by the rights holders.
 */
import { motion } from 'motion/react'
import mayreelIdleGif from '../../assets/mascot/mayreel.gif'
import mayreelJumpGif from '../../assets/mascot/mayreel_jump.gif'
import mayreelSmilePng from '../../assets/mascot/mayreel_slime.png'
import mayreelWalkGif from '../../assets/mascot/mayreel_walk.gif'

export type MagriMascotVariant = 'idle' | 'jump' | 'walk' | 'smile'
export type MagriMascotSize = 'xs' | 'sm' | 'md' | 'lg'

interface MagriMascotProps {
  readonly variant?: MagriMascotVariant
  readonly size?: MagriMascotSize
  readonly layoutId?: string
  readonly className?: string
}

const VARIANT_SRC: Record<MagriMascotVariant, string> = {
  idle: mayreelIdleGif,
  jump: mayreelJumpGif,
  walk: mayreelWalkGif,
  smile: mayreelSmilePng,
}

const SIZE_CLASS: Record<MagriMascotSize, string> = {
  xs: 'h-10 w-10',
  sm: 'h-14 w-14',
  md: 'h-16 w-16',
  lg: 'h-32 w-32',
}

/**
 * Compensates for transparent canvas margins and off-center sprite pivots
 * measured directly from each GIF/PNG so Magri always sits dead-center.
 */
function resolveSpriteTransform(
  variant: MagriMascotVariant,
  size: MagriMascotSize,
): string {
  switch (variant) {
    case 'jump':
      return 'scale(2.65) translate(-4.8%, -9.8%)'
    case 'walk':
      return 'scale(2.85) translate(-6.3%, -6%)'
    case 'smile':
      return 'scale(1)'
    case 'idle':
    default:
      if (size === 'sm') return 'scale(2.45) translate(-6.4%, -8.8%)'
      if (size === 'lg') return 'scale(2.15) translate(-6.4%, -8.8%)'
      return 'scale(2.3) translate(-6.4%, -8.8%)'
  }
}

export function MagriMascot({
  variant = 'idle',
  size = 'lg',
  layoutId,
  className = '',
}: MagriMascotProps) {
  const boxClass = variant === 'walk' && size === 'xs' ? 'h-14 w-14' : SIZE_CLASS[size]

  return (
    <motion.div
      layoutId={layoutId}
      transition={{
        layout: { type: 'spring', stiffness: 260, damping: 26, mass: 0.9 },
      }}
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${boxClass} ${className}`}
    >
      {size === 'lg' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 left-1/2 h-5 w-24 -translate-x-1/2 rounded-full bg-[#15520d]/24 blur-[7px]"
        />
      )}
      <img
        src={VARIANT_SRC[variant]}
        alt="Linh vật Magri"
        draggable={false}
        className="relative z-10 h-full w-full object-contain"
        style={{
          imageRendering: 'pixelated',
          transform: resolveSpriteTransform(variant, size),
          filter:
            variant === 'walk'
              ? undefined
              : size === 'lg'
                ? 'drop-shadow(0 8px 14px rgba(21, 82, 13, 0.2))'
                : 'drop-shadow(0 3px 6px rgba(21, 82, 13, 0.16))',
        }}
      />
    </motion.div>
  )
}
