import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { BrandLogo } from '../components/layout/BrandLogo'
import { AUTH_MORPH_TRANSITION, ORGANIC_EASE } from '../lib/motion'

export interface ErrorPageProps {
  readonly code: '403' | '404'
}

const SLAM_ACCELERATE_EASE = [0.72, 0, 1, 1] as const
const BOUNCE_OUT_EASE = [0.2, 0.9, 0.35, 1] as const
const GRAVITY_IN_EASE = [0.55, 0.05, 0.85, 0.4] as const

/**
 * Balanced square-proportion isometric open cube crate for 404:
 * Enters cleanly, squashes slightly to wind up, then pops open bursting
 * all 5 inner elements (2 tiles, spiral spring, 2 sparkles) out like a gift box.
 */
function OpenCrateIllustration() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.08 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: ORGANIC_EASE }}
      className="relative h-44 w-44 shrink-0 sm:h-52 sm:w-52"
    >
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-full w-full overflow-visible"
      >
        {/* Balanced Square-Proportion Isometric Cube — Wind-up squash & pop */}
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

        {/* Burst Item 1: Top-Left Tilted Botanical Tile */}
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
        </g>

        {/* Burst Item 2: Right Tilted Hatched Tile */}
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
        </g>

        {/* Burst Item 3: Playful Spiral Curl (Left) */}
        <motion.path
          d="M52 68C59 67 63 74 58 80C54 85 47 83 49 77C51 72 61 77 66 85"
          stroke="#1B1C1B"
          strokeWidth="2.6"
          strokeLinecap="round"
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
        />

        {/* Burst Item 4: Four-Point Sparkle Star (Top Right) */}
        <motion.path
          d="M132 16L134.5 22.5L141 25L134.5 27.5L132 34L129.5 27.5L123 25L129.5 22.5L132 16Z"
          fill="#FFFFFF"
          stroke="#1B1C1B"
          strokeWidth="2.3"
          strokeLinejoin="round"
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
        />

        {/* Burst Item 5: Tiny Sparkle Dot (Center) */}
        <motion.path
          d="M101 68L102.6 71.8L106.4 73.4L102.6 75L101 78.8L99.4 75L95.6 73.4L99.4 71.8L101 68Z"
          fill="#1B1C1B"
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
        />
      </svg>
    </motion.div>
  )
}

/** Faint staggered brick cluster accent for 403 wall backdrop */
function BrickCluster({
  className,
  variant = 'double',
  fromX = 0,
  fromY = 0,
  tremorDelay = 0.76,
}: {
  readonly className: string
  readonly variant?: 'double' | 'triple'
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
            className="h-full w-full"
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
            className="h-full w-full"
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
 */
function RestrictedDoorIllustration() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.08 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.52, ease: ORGANIC_EASE }}
      className="relative h-44 w-40 shrink-0 sm:h-52 sm:w-48"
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
            {/* Arched Door Panel */}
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

            {/* Lever Handle */}
            <circle cx="14" cy="86" r="5.5" fill="#FFFFFF" stroke="#1B1C1B" strokeWidth="2.2" />
            <rect
              x="13"
              y="83.5"
              width="17"
              height="5"
              rx="2.5"
              fill="#FFFFFF"
              stroke="#1B1C1B"
              strokeWidth="2.2"
            />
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

export function ErrorPage({ code }: ErrorPageProps) {
  const isForbidden = code === '403'
  const leftDigit = '4'
  const rightDigit = isForbidden ? '3' : '4'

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
                fromX={-16}
                fromY={-14}
                tremorDelay={0.75}
                className="left-[23%] top-1 h-7 w-14 sm:left-[26%] sm:top-2 sm:h-8 sm:w-16"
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
                fromX={-22}
                fromY={-8}
                tremorDelay={0.75}
                className="left-[6%] top-[14%] hidden h-6 w-12 sm:block"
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
          {isForbidden ? 'Khu vực hạn chế' : 'Oops...Có gì đó không đúng!'}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.68, duration: 0.5, ease: ORGANIC_EASE }}
          className="mt-3 max-w-md text-sm leading-relaxed text-on-surface-variant"
        >
          {isForbidden
            ? 'Bạn không có quyền truy cập trang này. Nếu cho rằng đây là lỗi, vui lòng liên hệ quản trị viên.'
            : 'Đường dẫn bạn đang cố tìm kiếm hiện không tồn tại hoặc đã được thay đổi. Vui lòng thử lại hoặc quay về Trang chủ'}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.78, duration: 0.45, ease: ORGANIC_EASE }}
          className="mt-7"
        >
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl border border-on-primary-fixed bg-on-primary-fixed px-7 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed sm:text-sm"
          >
            Về Trang chủ
          </Link>
        </motion.div>
      </main>
    </div>
  )
}
