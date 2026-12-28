import { useState, type KeyboardEvent } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { BrandLogo } from '../components/layout/BrandLogo'
import { AUTH_MORPH_TRANSITION, ORGANIC_EASE } from '../lib/motion'

export interface ErrorPageProps {
  readonly code: '403' | '404' | '500'
  readonly onRetry?: () => void
}

const SLAM_ACCELERATE_EASE = [0.72, 0, 1, 1] as const
const BOUNCE_OUT_EASE = [0.2, 0.9, 0.35, 1] as const
const GRAVITY_IN_EASE = [0.55, 0.05, 0.85, 0.4] as const

/**
 * Balanced square-proportion isometric open cube crate for 404:
 * Enters cleanly, squashes slightly to wind up, then pops open bursting
 * all 5 inner elements out like a gift box. Once settled, all 5 elements
 * gently float/twinkle continuously, and clicking the crate triggers a
 * playful squash-and-hop reaction.
 */
function OpenCrateIllustration() {
  const [pokeCount, setPokeCount] = useState(0)

  const handlePokeCrate = () => {
    setPokeCount((count) => count + 1)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handlePokeCrate()
    }
  }

  return (
    <motion.div
      role="button"
      tabIndex={0}
      onClick={handlePokeCrate}
      onKeyDown={handleKeyDown}
      aria-label="Chạm vào thùng hàng"
      initial={{ opacity: 0, scale: 1.08 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: ORGANIC_EASE }}
      className="relative h-44 w-44 shrink-0 cursor-pointer rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary sm:h-52 sm:w-52"
    >
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-full w-full overflow-visible"
      >
        {/* Balanced Square-Proportion Isometric Cube — Wind-up squash & pop + click poke */}
        <motion.g
          style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
          initial={{ scaleX: 1, scaleY: 1, y: 0 }}
          animate={{
            scaleX: [1, 1.07, 0.94, 1.02, 1],
            scaleY: [1, 0.9, 1.08, 0.98, 1],
            y: [0, 5, -5, 1, 0],
          }}
          transition={{
            delay: 0.5,
            duration: 0.44,
            times: [0, 0.3, 0.56, 0.8, 1],
            ease: ORGANIC_EASE,
          }}
        >
          <motion.g
            key={`crate-poke-${pokeCount}`}
            style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
            animate={
              pokeCount > 0
                ? {
                    scaleX: [1, 1.06, 0.96, 1.02, 1],
                    scaleY: [1, 0.92, 1.06, 0.99, 1],
                    y: [0, 3.5, -3, 0.5, 0],
                  }
                : undefined
            }
            transition={{ duration: 0.38, times: [0, 0.28, 0.58, 0.82, 1], ease: ORGANIC_EASE }}
          >
            <polygon
              points="100,90 146,116 100,142 54,116"
              fill="#1B1C1B"
              stroke="#1B1C1B"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <polygon
              points="54,116 100,142 100,194 54,168"
              fill="#FFFFFF"
              stroke="#1B1C1B"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <polygon
              points="146,116 100,142 100,194 146,168"
              fill="#FFFFFF"
              stroke="#1B1C1B"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </motion.g>
        </motion.g>

        {/* Burst Item 1: Top-Left Tilted Botanical Tile (+ gentle hover float & click hop) */}
        <g transform="translate(56 14)">
          <motion.g
            style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
            initial={{ opacity: 0, x: 26, y: 80, scale: 0.2, rotate: 24 }}
            animate={{
              opacity: [0, 1, 1],
              x: [26, -3, 0],
              y: [80, -10, 0],
              scale: [0.2, 1.08, 1],
              rotate: [24, -11, -7],
            }}
            transition={{
              delay: 0.63,
              duration: 0.52,
              times: [0, 0.62, 1],
              ease: BOUNCE_OUT_EASE,
            }}
          >
            <motion.g
              style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
              animate={{ y: [0, -5, 0], rotate: [0, -2.5, 0] }}
              transition={{
                delay: 1.2,
                duration: 3.4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <motion.g
                key={`tile1-poke-${pokeCount}`}
                animate={pokeCount > 0 ? { y: [0, -9, 1, 0], rotate: [0, -6, 1, 0] } : undefined}
                transition={{ duration: 0.42, ease: BOUNCE_OUT_EASE }}
              >
                <rect
                  x="0"
                  y="0"
                  width="40"
                  height="40"
                  rx="6"
                  fill="#FFFFFF"
                  stroke="#1B1C1B"
                  strokeWidth="3"
                />
                <path
                  d="M13 2C13 13 7 21 2 21"
                  stroke="#1B1C1B"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M30 2C22 12 22 23 38 29"
                  stroke="#1B1C1B"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M6 37C13 29 23 29 29 38"
                  stroke="#1B1C1B"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </motion.g>
            </motion.g>
          </motion.g>
        </g>

        {/* Burst Item 2: Right Tilted Hatched Tile (+ gentle float & click hop) */}
        <g transform="translate(116 44)">
          <motion.g
            style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
            initial={{ opacity: 0, x: -30, y: 56, scale: 0.2, rotate: -26 }}
            animate={{
              opacity: [0, 1, 1],
              x: [-30, 5, 0],
              y: [56, -12, 0],
              scale: [0.2, 1.08, 1],
              rotate: [-26, 15, 10],
            }}
            transition={{
              delay: 0.67,
              duration: 0.52,
              times: [0, 0.62, 1],
              ease: BOUNCE_OUT_EASE,
            }}
          >
            <motion.g
              style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
              animate={{ y: [0, -6, 0], rotate: [0, 3, 0] }}
              transition={{
                delay: 1.35,
                duration: 3.9,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <motion.g
                key={`tile2-poke-${pokeCount}`}
                animate={pokeCount > 0 ? { y: [0, -10, 1, 0], rotate: [0, 7, -1, 0] } : undefined}
                transition={{ delay: 0.04, duration: 0.42, ease: BOUNCE_OUT_EASE }}
              >
                <rect
                  x="0"
                  y="0"
                  width="40"
                  height="40"
                  rx="6"
                  fill="#FFFFFF"
                  stroke="#1B1C1B"
                  strokeWidth="3"
                />
                <path
                  d="M4 15L17 4M4 26L28 4M7 36L36 9M19 36L36 21"
                  stroke="#1B1C1B"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              </motion.g>
            </motion.g>
          </motion.g>
        </g>

        {/* Burst Item 3: Playful Spiral Curl (+ gentle sway & click hop) */}
        <motion.g
          style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
          initial={{ opacity: 0, x: 38, y: 36, scale: 0.2, rotate: -55 }}
          animate={{
            opacity: [0, 1, 1],
            x: [38, -4, 0],
            y: [36, -8, 0],
            scale: [0.2, 1.12, 1],
            rotate: [-55, 8, 0],
          }}
          transition={{
            delay: 0.65,
            duration: 0.48,
            times: [0, 0.64, 1],
            ease: BOUNCE_OUT_EASE,
          }}
        >
          <motion.g
            style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
            animate={{ y: [0, -4, 0], rotate: [0, -6, 0] }}
            transition={{
              delay: 1.28,
              duration: 3.1,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <motion.path
              key={`spiral-poke-${pokeCount}`}
              d="M52 68C59 67 63 74 58 80C54 85 47 83 49 77C51 72 61 77 66 85"
              stroke="#1B1C1B"
              strokeWidth="2.6"
              strokeLinecap="round"
              style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
              animate={pokeCount > 0 ? { y: [0, -8, 0], rotate: [0, -10, 0] } : undefined}
              transition={{ delay: 0.02, duration: 0.4, ease: BOUNCE_OUT_EASE }}
            />
          </motion.g>
        </motion.g>

        {/* Burst Item 4: Four-Point Sparkle Star (Top Right — gentle twinkle & spin) */}
        <motion.g
          style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
          initial={{ opacity: 0, x: -28, y: 84, scale: 0, rotate: -90 }}
          animate={{
            opacity: [0, 1, 1],
            x: [-28, 4, 0],
            y: [84, -9, 0],
            scale: [0, 1.24, 1],
            rotate: [-90, 12, 0],
          }}
          transition={{
            delay: 0.71,
            duration: 0.5,
            times: [0, 0.65, 1],
            ease: BOUNCE_OUT_EASE,
          }}
        >
          <motion.g
            style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
            animate={{
              scale: [1, 1.15, 0.94, 1],
              rotate: [0, 12, -8, 0],
              y: [0, -3.5, 0],
            }}
            transition={{
              delay: 1.3,
              duration: 2.9,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <motion.path
              key={`star1-poke-${pokeCount}`}
              d="M132 16L134.5 22.5L141 25L134.5 27.5L132 34L129.5 27.5L123 25L129.5 22.5L132 16Z"
              fill="#FFFFFF"
              stroke="#1B1C1B"
              strokeWidth="2.3"
              strokeLinejoin="round"
              style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
              animate={pokeCount > 0 ? { y: [0, -8, 0], scale: [1, 1.25, 1] } : undefined}
              transition={{ delay: 0.05, duration: 0.4, ease: BOUNCE_OUT_EASE }}
            />
          </motion.g>
        </motion.g>

        {/* Burst Item 5: Tiny Sparkle Dot (Center — gentle twinkle) */}
        <motion.g
          style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
          initial={{ opacity: 0, y: 42, scale: 0, rotate: 60 }}
          animate={{
            opacity: [0, 1, 1],
            y: [42, -7, 0],
            scale: [0, 1.35, 1],
            rotate: [60, -10, 0],
          }}
          transition={{
            delay: 0.69,
            duration: 0.44,
            times: [0, 0.65, 1],
            ease: BOUNCE_OUT_EASE,
          }}
        >
          <motion.g
            style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
            animate={{
              scale: [1, 1.24, 0.86, 1],
              y: [0, -3.5, 0],
            }}
            transition={{
              delay: 1.4,
              duration: 2.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <motion.path
              key={`star2-poke-${pokeCount}`}
              d="M101 68L102.6 71.8L106.4 73.4L102.6 75L101 78.8L99.4 75L95.6 73.4L99.4 71.8L101 68Z"
              fill="#1B1C1B"
              style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
              animate={pokeCount > 0 ? { y: [0, -7, 0], scale: [1, 1.35, 1] } : undefined}
              transition={{ delay: 0.03, duration: 0.36, ease: BOUNCE_OUT_EASE }}
            />
          </motion.g>
        </motion.g>
      </svg>
    </motion.div>
  )
}

/** Faint staggered brick cluster accent for 403 wall backdrop */
function BrickCluster({
  className,
  variant = 'double',
  flipped = false,
  fromX = 0,
  fromY = 0,
  tremorDelay = 0.76,
}: {
  readonly className: string
  readonly variant?: 'double' | 'triple'
  readonly flipped?: boolean
  readonly fromX?: number
  readonly fromY?: number
  readonly tremorDelay?: number
}) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, x: fromX, y: fromY }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.54, ease: ORGANIC_EASE }}
      className={`pointer-events-none absolute ${className}`}
    >
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: [0, -4, 1, 0] }}
        transition={{
          delay: tremorDelay,
          duration: 0.28,
          times: [0, 0.35, 0.72, 1],
          ease: ORGANIC_EASE,
        }}
        className="h-full w-full"
      >
        {variant === 'triple' ? (
          <svg
            viewBox="0 0 64 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`h-full w-full ${flipped ? '-scale-x-100' : ''}`}
          >
            <rect
              x="2"
              y="2"
              width="28"
              height="12"
              rx="2"
              stroke="#1B1C1B"
              strokeOpacity="0.12"
              strokeWidth="1.5"
            />
            <rect
              x="18"
              y="14"
              width="30"
              height="12"
              rx="2"
              stroke="#1B1C1B"
              strokeOpacity="0.12"
              strokeWidth="1.5"
            />
            <rect
              x="32"
              y="26"
              width="28"
              height="12"
              rx="2"
              stroke="#1B1C1B"
              strokeOpacity="0.1"
              strokeWidth="1.5"
            />
          </svg>
        ) : (
          <svg
            viewBox="0 0 58 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`h-full w-full ${flipped ? '-scale-x-100' : ''}`}
          >
            <rect
              x="16"
              y="2"
              width="28"
              height="12"
              rx="2"
              stroke="#1B1C1B"
              strokeOpacity="0.12"
              strokeWidth="1.5"
            />
            <rect
              x="2"
              y="14"
              width="30"
              height="12"
              rx="2"
              stroke="#1B1C1B"
              strokeOpacity="0.12"
              strokeWidth="1.5"
            />
          </svg>
        )}
      </motion.div>
    </motion.div>
  )
}

/**
 * Arched door inside the "0" arch for 403:
 * Starts open around its right hinge, then slams shut at t = 0.74s
 * triggering impact bursts + wall shake + staggered bounce of 4 (first) then 3.
 * Clicking the door afterwards jiggles the lever handle twice against a locked
 * deadbolt with subtle rattle feedback so it feels firmly locked.
 */
function RestrictedDoorIllustration() {
  const [jiggleCount, setJiggleCount] = useState(0)

  const handleTryOpenDoor = () => {
    setJiggleCount((count) => count + 1)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handleTryOpenDoor()
    }
  }

  return (
    <motion.div
      role="button"
      tabIndex={0}
      onClick={handleTryOpenDoor}
      onKeyDown={handleKeyDown}
      aria-label="Thử mở cánh cửa đã khóa"
      initial={{ opacity: 0, scale: 1.08 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.52, ease: ORGANIC_EASE }}
      className="relative h-44 w-40 shrink-0 cursor-pointer rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary sm:h-52 sm:w-48"
    >
      {/* Frame micro-shake on door slam impact */}
      <motion.div
        initial={{ x: 0 }}
        animate={{ x: [0, -3, 2, -1, 0] }}
        transition={{
          delay: 0.74,
          duration: 0.24,
          times: [0, 0.28, 0.58, 0.82, 1],
          ease: ORGANIC_EASE,
        }}
        className="relative h-full w-full"
      >
        {/* Base SVG: Outer Pale "0" Arch + Dark Open Interior + Ground Line */}
        <svg
          viewBox="0 0 180 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-full w-full"
        >
          {/* Outer Pale Thick Arch Forming the "0" */}
          <path
            d="M22 188V96C22 57 52 28 90 28C128 28 158 57 158 96V188H126V100C126 78 110 62 90 62C70 62 54 78 54 100V188H22Z"
            fill="#1B1C1B"
            fillOpacity="0.06"
          />

          {/* Shaded Dark Interior Visible While Door Is Open */}
          <path
            d="M54 188V100C54 78 70 62 90 62C110 62 126 78 126 100V188H54Z"
            fill="#1B1C1B"
            fillOpacity="0.16"
          />
          {/* Subtle Inner Doorframe Outline */}
          <path
            d="M54 188V100C54 78 70 62 90 62C110 62 126 78 126 100V188"
            stroke="#1B1C1B"
            strokeOpacity="0.32"
            strokeWidth="2.2"
          />

          {/* Thin Ground Baseline */}
          <line
            x1="4"
            y1="188"
            x2="176"
            y2="188"
            stroke="#1B1C1B"
            strokeOpacity="0.14"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        {/* 3D Swinging Arched Door Leaf Pivoting on Right Hinge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[30%] top-[31%] h-[63%] w-[40%]"
          style={{ perspective: 900 }}
        >
          <motion.svg
            viewBox="0 0 72 126"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ transformOrigin: '100% 50%' }}
            initial={{ rotateY: -68 }}
            animate={{ rotateY: [-68, -68, 0, -4, 0] }}
            transition={{
              duration: 0.92,
              times: [0, 0.56, 0.8, 0.9, 1],
              ease: ['linear', SLAM_ACCELERATE_EASE, BOUNCE_OUT_EASE, GRAVITY_IN_EASE],
            }}
            className="h-full w-full overflow-visible"
          >
            {/* Arched Door Panel (Completely Stationary After Slam) */}
            <path
              d="M0 126V38C0 16 16 0 36 0C56 0 72 16 72 38V126H0Z"
              fill="#FFFFFF"
              stroke="#1B1C1B"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />

            {/* Circular Porthole Window */}
            <circle
              cx="36"
              cy="36"
              r="16"
              fill="#F5F4EC"
              stroke="#1B1C1B"
              strokeOpacity="0.28"
              strokeWidth="2"
            />
            <circle
              cx="36"
              cy="36"
              r="11.5"
              fill="#FFFFFF"
              stroke="#1B1C1B"
              strokeOpacity="0.18"
              strokeWidth="1.6"
            />

            {/* Keyhole Above Lever */}
            <circle cx="14" cy="72" r="4" fill="#FFFFFF" stroke="#1B1C1B" strokeWidth="2" />
            <path d="M14 71V73.5" stroke="#1B1C1B" strokeWidth="1.6" strokeLinecap="round" />

            {/* Stationary Circular Handle Hub */}
            <circle cx="14" cy="86" r="5.5" fill="#FFFFFF" stroke="#1B1C1B" strokeWidth="2.2" />

            {/* ONLY the Long Lever Bar Pivoting Around Hub Center (14, 86) on Click */}
            <g transform="translate(14 86)">
              <motion.g
                key={`handle-${jiggleCount}`}
                style={{ transformBox: 'fill-box', transformOrigin: '6% 50%' }}
                animate={
                  jiggleCount > 0 ? { rotate: [0, 26, 6, 22, -2, 0] } : undefined
                }
                transition={{
                  duration: 0.48,
                  times: [0, 0.24, 0.45, 0.68, 0.86, 1],
                  ease: 'easeInOut',
                }}
              >
                <rect
                  x="-1"
                  y="-2.5"
                  width="17"
                  height="5"
                  rx="2.5"
                  fill="#FFFFFF"
                  stroke="#1B1C1B"
                  strokeWidth="2.2"
                />
              </motion.g>
            </g>
          </motion.svg>
        </div>

        {/* Door Hinges Mounted Along Right Pivot Edge */}
        <svg
          viewBox="0 0 180 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          <rect x="123" y="109" width="5.5" height="12" rx="1.5" fill="#1B1C1B" fillOpacity="0.65" />
          <rect x="123" y="160" width="5.5" height="12" rx="1.5" fill="#1B1C1B" fillOpacity="0.65" />
        </svg>

        {/* Subtle Slam Impact Shock Lines at Left Latch Edge */}
        <motion.svg
          viewBox="0 0 28 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.6, x: 4 }}
          animate={{ opacity: [0, 1, 0], scale: [0.6, 1.05, 1.2], x: [4, -4, -8] }}
          transition={{
            delay: 0.73,
            duration: 0.28,
            times: [0, 0.3, 1],
            ease: ORGANIC_EASE,
          }}
          className="pointer-events-none absolute left-[17%] top-[61%] z-20 h-9 w-7"
        >
          <path d="M22 10L8 5" stroke="#1B1C1B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M21 18H4" stroke="#1B1C1B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M22 26L8 31" stroke="#1B1C1B" strokeWidth="2.2" strokeLinecap="round" />
        </motion.svg>
      </motion.div>
    </motion.div>
  )
}

const METEOR_SPEED_LINES = [
  { id: 'sl-1', x1: 92, y1: 58, x2: 122, y2: 28, delay: 0, duration: 0.68, width: 2.2 },
  { id: 'sl-2', x1: 124, y1: 88, x2: 162, y2: 50, delay: 0.22, duration: 0.72, width: 2.6 },
  { id: 'sl-3', x1: 138, y1: 120, x2: 170, y2: 88, delay: 0.42, duration: 0.66, width: 2.0 },
  { id: 'sl-4', x1: 68, y1: 66, x2: 96, y2: 38, delay: 0.14, duration: 0.78, width: 1.8 },
  { id: 'sl-5', x1: 112, y1: 132, x2: 140, y2: 104, delay: 0.36, duration: 0.74, width: 1.8 },
] as const

const METEOR_EMBERS = [
  { id: 'emb-1', cx: 122, cy: 70, r: 3.2, delay: 0.05, duration: 0.92, filled: true },
  { id: 'emb-2', cx: 142, cy: 96, r: 2.5, delay: 0.34, duration: 0.86, filled: false },
  { id: 'emb-3', cx: 102, cy: 58, r: 2.4, delay: 0.58, duration: 0.98, filled: true },
  { id: 'emb-4', cx: 132, cy: 114, r: 2.8, delay: 0.75, duration: 0.9, filled: false },
] as const

/**
 * Monochrome falling meteor illustration replacing the middle "0" of 500:
 * Streaks diagonally from top-right into the center between "5" and "0",
 * locks completely stationary in place, while continuous wind speed-lines,
 * flickering atmospheric flame tail, and trailing embers keep streaming
 * up-right to preserve the perpetual falling sensation.
 */
function FallingMeteorIllustration() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 240, y: -190, scale: 0.74 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
      className="relative h-44 w-44 shrink-0 sm:h-52 sm:w-52"
    >
      <svg
        viewBox="0 0 210 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-full w-full overflow-visible"
      >
        {/* Continuous Streaming Speed Lines (Perpetual Falling Motion) */}
        {METEOR_SPEED_LINES.map((line) => (
          <motion.line
            key={line.id}
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            stroke="#1B1C1B"
            strokeWidth={line.width}
            strokeLinecap="round"
            initial={{ opacity: 0, x: -16, y: 16 }}
            animate={{
              opacity: [0, 0.85, 0],
              x: [-16, 46],
              y: [16, -46],
            }}
            transition={{
              delay: line.delay,
              duration: line.duration,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}

        {/* Continuous Trailing Sparks / Embers Streaming Up-Right */}
        {METEOR_EMBERS.map((ember) => (
          <motion.circle
            key={ember.id}
            cx={ember.cx}
            cy={ember.cy}
            r={ember.r}
            fill={ember.filled ? '#1B1C1B' : '#FFFFFF'}
            stroke="#1B1C1B"
            strokeWidth="1.8"
            initial={{ opacity: 0, x: -8, y: 8, scale: 0.5 }}
            animate={{
              opacity: [0, 1, 0],
              x: [-8, 52],
              y: [8, -52],
              scale: [0.5, 1.05, 0.25],
            }}
            transition={{
              delay: ember.delay,
              duration: ember.duration,
              repeat: Infinity,
              ease: 'easeOut',
            }}
          />
        ))}

        {/* Continuous Four-Point Sparkle Star Drifting Up-Right (Matches 404 Motif) */}
        <motion.path
          d="M148 36L150.2 41.8L156 44L150.2 46.2L148 52L145.8 46.2L140 44L145.8 41.8L148 36Z"
          fill="#FFFFFF"
          stroke="#1B1C1B"
          strokeWidth="2"
          strokeLinejoin="round"
          style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
          initial={{ opacity: 0, x: -24, y: 24, scale: 0.4, rotate: 0 }}
          animate={{
            opacity: [0, 1, 0],
            x: [-24, 30],
            y: [24, -30],
            scale: [0.4, 1.1, 0.3],
            rotate: [0, 45, 90],
          }}
          transition={{
            delay: 0.15,
            duration: 1.05,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />

        {/* Continuous Flickering Atmospheric Flame Tail (Anchored Behind Meteor) */}
        <motion.g
          style={{ transformBox: 'fill-box', transformOrigin: '20% 80%' }}
          animate={{
            scaleX: [1, 1.09, 0.94, 1.06, 1],
            scaleY: [1, 1.06, 0.95, 1.08, 1],
          }}
          transition={{
            duration: 0.56,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {/* Outer White-Filled Flame Tail Wrapping Meteor */}
          <path
            d="M52 102C50 80 65 61 88 58C106 55 129 44 152 24C144 43 139 54 147 56C158 58 172 48 186 34C172 60 156 76 146 84C158 84 168 78 178 68C164 96 145 117 128 134C116 146 99 156 80 154C61 152 53 128 52 102Z"
            fill="#FFFFFF"
            stroke="#1B1C1B"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />

          {/* Inner Dark Flame Accent Tongue */}
          <motion.path
            d="M84 74C103 68 122 57 140 42C133 58 130 68 138 71C146 73 156 67 166 57C154 78 140 93 128 103C135 103 142 100 148 95C137 112 124 123 112 132"
            fill="#1B1C1B"
            fillOpacity="0.1"
            stroke="#1B1C1B"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transformBox: 'fill-box', transformOrigin: '15% 85%' }}
            animate={{
              scale: [1, 1.08, 0.92, 1.04, 1],
              opacity: [0.85, 1, 0.72, 1, 0.85],
            }}
            transition={{
              duration: 0.42,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </motion.g>

        {/* Stationary Meteor Rock Body (One-Time Landing Settle Squash, Then Completely Still) */}
        <motion.g
          style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
          initial={{ scaleX: 1, scaleY: 1 }}
          animate={{
            scaleX: [1, 1.07, 0.96, 1.02, 1],
            scaleY: [1, 0.93, 1.04, 0.99, 1],
          }}
          transition={{
            delay: 0.56,
            duration: 0.3,
            times: [0, 0.3, 0.6, 0.85, 1],
            ease: ORGANIC_EASE,
          }}
        >
          {/* Faceted Organic Meteor Core Forming the Middle "0" */}
          <path
            d="M52 106C53 84 68 68 89 66C106 64 122 72 131 85C140 98 140 118 130 133C120 148 102 157 83 155C64 153 51 131 52 106Z"
            fill="#FFFFFF"
            stroke="#1B1C1B"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Leading-Edge Atmospheric Heat Rim (Bottom-Left Crescent) */}
          <path
            d="M58 118C61 134 73 146 90 148"
            stroke="#1B1C1B"
            strokeWidth="2.6"
            strokeLinecap="round"
          />

          {/* Subtle Diagonal Hatch Shading on Back-Right Rim (Echoes 404 Hatched Tile) */}
          <path
            d="M114 75L124 85M119 88L133 102M121 104L133 116"
            stroke="#1B1C1B"
            strokeOpacity="0.22"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Crater 1 (Large Main Crater) */}
          <ellipse
            cx="84"
            cy="102"
            rx="12"
            ry="10"
            transform="rotate(-14 84 102)"
            fill="#F5F4EC"
            stroke="#1B1C1B"
            strokeWidth="2.4"
          />
          <path
            d="M76 105C79 109 87 109 92 104"
            stroke="#1B1C1B"
            strokeOpacity="0.35"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Crater 2 (Lower Right Crater) */}
          <circle
            cx="109"
            cy="124"
            r="7.5"
            fill="#F5F4EC"
            stroke="#1B1C1B"
            strokeWidth="2.2"
          />

          {/* Crater 3 (Small Upper Crater) */}
          <circle
            cx="108"
            cy="88"
            r="4.5"
            fill="#FFFFFF"
            stroke="#1B1C1B"
            strokeWidth="2"
          />

          {/* Tiny Surface Speck */}
          <circle cx="71" cy="126" r="2.2" fill="#1B1C1B" />
        </motion.g>

        {/* One-Shot Landing Shock Lines at Bottom-Left Edge When Meteor Locks In Place */}
        <motion.g
          initial={{ opacity: 0, scale: 0.6, x: 6, y: -6 }}
          animate={{ opacity: [0, 1, 0], scale: [0.6, 1.08, 1.25], x: [6, -6, -12], y: [-6, 6, 12] }}
          transition={{
            delay: 0.56,
            duration: 0.34,
            times: [0, 0.35, 1],
            ease: ORGANIC_EASE,
          }}
        >
          <path d="M44 134L30 144" stroke="#1B1C1B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M56 148L44 162" stroke="#1B1C1B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M72 158L66 172" stroke="#1B1C1B" strokeWidth="2.2" strokeLinecap="round" />
        </motion.g>
      </svg>
    </motion.div>
  )
}

export function ErrorPage({ code, onRetry }: ErrorPageProps) {
  const isForbidden = code === '403'
  const isServerError = code === '500'
  const leftDigit = isServerError ? '5' : '4'
  const rightDigit = isServerError ? '0' : isForbidden ? '3' : '4'

  const heading = isForbidden
    ? 'Khu vực hạn chế'
    : isServerError
      ? 'Hệ thống gặp sự cố!'
      : 'Oops...Có gì đó không đúng!'

  const description = isForbidden
    ? 'Bạn không có quyền truy cập trang này. Nếu cho rằng đây là lỗi, vui lòng liên hệ quản trị viên.'
    : isServerError
      ? 'Máy chủ đang gặp lỗi ngoài dự kiến trong quá trình xử lý yêu cầu. Vui lòng thử tải lại trang hoặc quay về Trang chủ.'
      : 'Đường dẫn bạn đang cố tìm kiếm hiện không tồn tại hoặc đã được thay đổi. Vui lòng thử lại hoặc quay về Trang chủ'

  const handleReload = () => {
    if (onRetry) {
      onRetry()
      return
    }
    window.location.reload()
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface-container-lowest text-on-primary-fixed">
      {/* Minimalist Top Bar: Logo + Home-style Pill Login Button */}
      <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-6 py-6 sm:px-10">
        <BrandLogo tone="light" />

        <nav aria-label="Điều hướng nhanh" className="flex items-center">
          <Link
            to="/auth"
            state={{ fromNav: true }}
            className="group relative inline-flex items-center justify-center rounded-full px-5 py-2.5 text-xs font-bold text-surface-container-lowest active:scale-95 sm:text-sm"
          >
            <motion.span
              layoutId="auth-portal-surface"
              transition={{ layout: AUTH_MORPH_TRANSITION }}
              style={{ borderRadius: 9999 }}
              aria-hidden="true"
              className="absolute inset-0 border border-on-primary-fixed bg-on-primary-fixed transition-colors duration-200 group-hover:bg-surface-container-lowest"
            />
            <span className="relative z-10 transition-colors duration-200 group-hover:text-on-primary-fixed">
              Đăng nhập
            </span>
          </Link>
        </nav>
      </header>

      {/* Centered Minimalist Illustration + Code Backdrop */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 pb-20 pt-4 text-center">
        <div
          className={`relative flex items-end justify-center select-none ${
            isForbidden ? 'border-b border-on-primary-fixed/10 px-6 pb-0 sm:px-14' : ''
          }`}
        >
          {isForbidden && (
            <>
              <BrickCluster
                variant="triple"
                fromX={-30}
                tremorDelay={0.74}
                className="-left-4 top-[42%] h-10 w-16 sm:-left-6 sm:h-11 sm:w-20"
              />
              <BrickCluster
                variant="double"
                flipped
                fromX={-16}
                fromY={-14}
                tremorDelay={0.75}
                className="left-[22%] -top-4 h-7 w-14 sm:left-[25%] sm:-top-5 sm:h-8 sm:w-16"
              />
              <BrickCluster
                variant="double"
                fromX={16}
                fromY={-14}
                tremorDelay={0.82}
                className="right-[18%] -top-2 h-7 w-14 sm:right-[20%] sm:-top-1 sm:h-8 sm:w-16"
              />
              <BrickCluster
                variant="triple"
                fromX={30}
                tremorDelay={0.83}
                className="-right-4 top-[48%] h-10 w-16 sm:-right-6 sm:h-11 sm:w-20"
              />
              <BrickCluster
                variant="double"
                flipped
                fromX={-22}
                fromY={-8}
                tremorDelay={0.75}
                className="left-[6%] -top-1 hidden h-6 w-12 sm:left-[7%] sm:-top-2 sm:block"
              />
            </>
          )}

          {isForbidden ? (
            <>
              {/* Left Digit "4": outside-in reveal, then bounces FIRST on door slam (t=0.74s) */}
              <motion.div
                initial={{ opacity: 0, x: -48 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.52, ease: ORGANIC_EASE }}
                className="-mr-3 sm:-mr-4"
              >
                <motion.span
                  aria-hidden="true"
                  initial={{ y: 0, rotate: 0 }}
                  animate={{ y: [0, -18, 0, -6, 0], rotate: [0, -4.5, 0.8, -1, 0] }}
                  transition={{
                    delay: 0.74,
                    duration: 0.44,
                    times: [0, 0.34, 0.64, 0.82, 1],
                    ease: [BOUNCE_OUT_EASE, GRAVITY_IN_EASE, BOUNCE_OUT_EASE, GRAVITY_IN_EASE],
                  }}
                  className="pointer-events-none inline-block origin-bottom font-black text-[130px] leading-none tracking-tighter text-on-primary-fixed/[0.06] sm:text-[188px]"
                >
                  {leftDigit}
                </motion.span>
              </motion.div>

              <div className="relative z-10">
                <RestrictedDoorIllustration />
              </div>

              {/* Right Digit "3": outside-in reveal, then bounces slightly AFTER "4" (t=0.82s) */}
              <motion.div
                initial={{ opacity: 0, x: 48 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.52, ease: ORGANIC_EASE }}
                className="-ml-3 sm:-ml-4"
              >
                <motion.span
                  aria-hidden="true"
                  initial={{ y: 0, rotate: 0 }}
                  animate={{ y: [0, -14, 0, -4.5, 0], rotate: [0, 3.8, -0.8, 0.8, 0] }}
                  transition={{
                    delay: 0.82,
                    duration: 0.42,
                    times: [0, 0.34, 0.64, 0.82, 1],
                    ease: [BOUNCE_OUT_EASE, GRAVITY_IN_EASE, BOUNCE_OUT_EASE, GRAVITY_IN_EASE],
                  }}
                  className="pointer-events-none inline-block origin-bottom font-black text-[130px] leading-none tracking-tighter text-on-primary-fixed/[0.06] sm:text-[188px]"
                >
                  {rightDigit}
                </motion.span>
              </motion.div>
            </>
          ) : isServerError ? (
            <>
              {/* Left Digit "5": outside-in reveal, then bounces on meteor stop (t=0.56s) */}
              <motion.div
                initial={{ opacity: 0, x: -48 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease: ORGANIC_EASE }}
                className="-mr-4 self-center sm:-mr-6"
              >
                <motion.span
                  aria-hidden="true"
                  initial={{ y: 0, rotate: 0 }}
                  animate={{ y: [0, -16, 0, -5, 0], rotate: [0, -4.5, 0.8, -1, 0] }}
                  transition={{
                    delay: 0.56,
                    duration: 0.44,
                    times: [0, 0.34, 0.64, 0.82, 1],
                    ease: [BOUNCE_OUT_EASE, GRAVITY_IN_EASE, BOUNCE_OUT_EASE, GRAVITY_IN_EASE],
                  }}
                  className="pointer-events-none inline-block origin-bottom font-black text-[124px] leading-none tracking-tighter text-on-primary-fixed/[0.06] sm:text-[184px]"
                >
                  {leftDigit}
                </motion.span>
              </motion.div>

              <div className="relative z-10">
                <FallingMeteorIllustration />
              </div>

              {/* Right Digit "0": outside-in reveal, then bounces slightly after "5" (t=0.62s) */}
              <motion.div
                initial={{ opacity: 0, x: 48 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease: ORGANIC_EASE }}
                className="-ml-4 self-center sm:-ml-6"
              >
                <motion.span
                  aria-hidden="true"
                  initial={{ y: 0, rotate: 0 }}
                  animate={{ y: [0, -14, 0, -4.5, 0], rotate: [0, 3.8, -0.8, 0.8, 0] }}
                  transition={{
                    delay: 0.62,
                    duration: 0.42,
                    times: [0, 0.34, 0.64, 0.82, 1],
                    ease: [BOUNCE_OUT_EASE, GRAVITY_IN_EASE, BOUNCE_OUT_EASE, GRAVITY_IN_EASE],
                  }}
                  className="pointer-events-none inline-block origin-bottom font-black text-[124px] leading-none tracking-tighter text-on-primary-fixed/[0.06] sm:text-[184px]"
                >
                  {rightDigit}
                </motion.span>
              </motion.div>
            </>
          ) : (
            <>
              {/* Left Digit "4": outside-in reveal, then bounces on gift-box pop */}
              <motion.div
                initial={{ opacity: 0, x: -48 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease: ORGANIC_EASE }}
                className="-mr-4 self-center sm:-mr-6"
              >
                <motion.span
                  aria-hidden="true"
                  initial={{ y: 0, rotate: 0 }}
                  animate={{ y: [0, -16, 0, -5, 0], rotate: [0, -4, 0.8, -1, 0] }}
                  transition={{
                    delay: 0.64,
                    duration: 0.44,
                    times: [0, 0.34, 0.64, 0.82, 1],
                    ease: [BOUNCE_OUT_EASE, GRAVITY_IN_EASE, BOUNCE_OUT_EASE, GRAVITY_IN_EASE],
                  }}
                  className="pointer-events-none inline-block origin-bottom font-black text-[120px] leading-none tracking-tighter text-on-primary-fixed/[0.06] sm:text-[180px]"
                >
                  {leftDigit}
                </motion.span>
              </motion.div>

              <div className="relative z-10">
                <OpenCrateIllustration />
              </div>

              {/* Right Digit "4": outside-in reveal, then bounces slightly after left "4" */}
              <motion.div
                initial={{ opacity: 0, x: 48 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease: ORGANIC_EASE }}
                className="-ml-4 self-center sm:-ml-6"
              >
                <motion.span
                  aria-hidden="true"
                  initial={{ y: 0, rotate: 0 }}
                  animate={{ y: [0, -15, 0, -4.5, 0], rotate: [0, 4, -0.8, 1, 0] }}
                  transition={{
                    delay: 0.7,
                    duration: 0.42,
                    times: [0, 0.34, 0.64, 0.82, 1],
                    ease: [BOUNCE_OUT_EASE, GRAVITY_IN_EASE, BOUNCE_OUT_EASE, GRAVITY_IN_EASE],
                  }}
                  className="pointer-events-none inline-block origin-bottom font-black text-[120px] leading-none tracking-tighter text-on-primary-fixed/[0.06] sm:text-[180px]"
                >
                  {rightDigit}
                </motion.span>
              </motion.div>
            </>
          )}
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.58, duration: 0.5, ease: ORGANIC_EASE }}
          className="mt-6 text-2xl font-extrabold tracking-tight text-on-primary-fixed sm:text-3xl"
        >
          {heading}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.68, duration: 0.5, ease: ORGANIC_EASE }}
          className="mt-3 max-w-md text-sm leading-relaxed text-on-surface-variant"
        >
          {description}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.78, duration: 0.45, ease: ORGANIC_EASE }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          {isServerError && (
            <button
              type="button"
              onClick={handleReload}
              className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-on-primary-fixed bg-on-primary-fixed px-7 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed sm:text-sm"
            >
              Tải lại trang
            </button>
          )}
          <Link
            to="/"
            className={
              isServerError
                ? 'inline-flex cursor-pointer items-center justify-center rounded-xl border border-outline-variant bg-surface-container-lowest px-7 py-2.5 text-xs font-bold tracking-wide text-on-primary-fixed transition-colors hover:border-on-primary-fixed sm:text-sm'
                : 'inline-flex cursor-pointer items-center justify-center rounded-xl border border-on-primary-fixed bg-on-primary-fixed px-7 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed sm:text-sm'
            }
          >
            Về Trang chủ
          </Link>
          {!isServerError && (
            <button
              type="button"
              onClick={handleReload}
              className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-on-primary-fixed bg-transparent px-7 py-2.5 text-xs font-bold tracking-wide text-on-primary-fixed transition-colors hover:bg-on-primary-fixed hover:text-surface-container-lowest sm:text-sm"
            >
              Tải lại trang
            </button>
          )}
        </motion.div>
      </main>
    </div>
  )
}
