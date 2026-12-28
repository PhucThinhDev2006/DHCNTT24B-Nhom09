import { useId } from 'react'
import { motion } from 'motion/react'
import { ORGANIC_EASE } from '../../lib/motion'

export interface AnimatedEyeToggleIconProps {
  readonly slashed: boolean
  readonly className?: string
}

const SLASH_TRANSITION = {
  duration: 0.28,
  ease: ORGANIC_EASE,
} as const

export function AnimatedEyeToggleIcon({
  slashed,
  className = 'h-4 w-4',
}: AnimatedEyeToggleIconProps) {
  const maskId = useId()

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          {/* Transparent knockout track that slices cleanly through the eye as the slash draws down */}
          <motion.path
            d="M 3 3 L 21 21"
            stroke="black"
            strokeWidth="4.6"
            strokeLinecap="round"
            initial={false}
            animate={{
              pathLength: slashed ? 1 : 0,
              opacity: slashed ? 1 : 0,
            }}
            transition={SLASH_TRANSITION}
          />
        </mask>
      </defs>

      {/* Eye contour + pupil cleanly masked beneath the animated diagonal slash */}
      <g mask={`url(#${maskId})`}>
        <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
        <motion.circle
          cx="12"
          cy="12"
          r="3"
          initial={false}
          animate={{
            scale: slashed ? 0.84 : 1,
            opacity: slashed ? 0.65 : 1,
          }}
          transition={SLASH_TRANSITION}
          style={{ transformOrigin: '12px 12px' }}
        />
      </g>

      {/* Visible slash drawing smoothly downward from top-left to bottom-right */}
      <motion.path
        d="M 3 3 L 21 21"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        initial={false}
        animate={{
          pathLength: slashed ? 1 : 0,
          opacity: slashed ? 1 : 0,
        }}
        transition={SLASH_TRANSITION}
      />
    </svg>
  )
}
