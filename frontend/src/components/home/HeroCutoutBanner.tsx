import { useEffect, useId, useRef, useState } from 'react'
import { ArrowDownRight, ChevronRight, QrCode } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { HERO_CONTENT } from '../../data/homeData'
import type { ImageSlot } from '../../types/home'

const ORGANIC_EASE = [0.22, 1, 0.36, 1] as const

export interface HeroCutoutBannerProps {
  readonly introText?: string
  readonly orchardSlot?: ImageSlot
  readonly onExploreAbout?: () => void
}

export function HeroCutoutBanner({
  introText = HERO_CONTENT.introText,
  orchardSlot = HERO_CONTENT.orchardBannerSlot,
  onExploreAbout,
}: HeroCutoutBannerProps) {
  const clipId = useId()
  const [isExiting, setIsExiting] = useState(false)
  const scrollTimerRef = useRef<number | null>(null)
  const resetTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current)
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current)
    }
  }, [])

  const handleAboutClick = () => {
    if (isExiting) return
    setIsExiting(true)

    if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current)
    if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current)

    scrollTimerRef.current = window.setTimeout(() => {
      onExploreAbout?.()
    }, 220)

    resetTimerRef.current = window.setTimeout(() => {
      setIsExiting(false)
    }, 850)
  }

  const handleExploreProducts = () => {
    document.getElementById('dac-san')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2, ease: ORGANIC_EASE }}
      className="w-full"
    >
      {/* Mobile-Safe Stacked Layout (< md) — Prevents Vertical Overflow & Clipping */}
      <div className="space-y-4 md:hidden">
        <div className="space-y-4 rounded-[26px] bg-sage-olive p-5">
          <p className="text-pretty text-sm font-medium leading-relaxed text-on-primary-fixed">
            {introText}
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExploreProducts}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-on-primary-fixed px-4 py-2.5 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-tertiary focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary focus-visible:ring-offset-2"
            >
              <span>Khám phá đặc sản</span>
              <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <Link
              to="/trace"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-on-primary-fixed/35 bg-surface-container-lowest/85 px-4 py-2.5 text-xs font-bold text-on-primary-fixed transition-colors hover:border-on-primary-fixed hover:bg-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary focus-visible:ring-offset-2"
            >
              <QrCode className="h-3.5 w-3.5 text-tertiary" aria-hidden="true" />
              <span>Tra cứu mã QR</span>
            </Link>

            <button
              type="button"
              onClick={handleAboutClick}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-full px-2 text-xs font-bold text-on-primary-fixed transition-colors hover:text-tertiary focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
            >
              <span>Về Agritrace OCOP</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-[26px] bg-secondary-container/55">
          {orchardSlot.src ? (
            <img
              src={orchardSlot.src}
              alt={`${orchardSlot.label} (${orchardSlot.ratioHint})`}
              className="aspect-[16/10] w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[16/10] flex-col items-center justify-center text-center">
              <p className="text-sm font-semibold text-on-secondary-fixed-variant">
                {orchardSlot.label}
              </p>
              <p className="font-mono-tech text-xs text-on-secondary-container/80">
                {orchardSlot.ratioHint}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Architectural S-Cutout Layout (md+) */}
      <div className="relative hidden aspect-[535/344] w-full min-h-[540px] md:block lg:min-h-[620px] xl:aspect-[16/9]">
        {/* Layer 1: Unified Soft Olive Sage Background */}
        <div className="absolute left-0 top-0 h-[64.2%] w-full rounded-[28px] bg-sage-olive" />

        {/* Layer 2: Upper-Left Mission Intro Text + Primary Action CTAs */}
        <div className="absolute left-[4.2%] right-[4.2%] top-0 z-20 flex h-[21.2%] flex-col justify-between pt-3.5 pb-2 lg:pt-5 lg:pb-2.5">
          <div className="relative max-w-[66ch] overflow-hidden">
            <motion.p
              key={introText}
              initial={{ clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.25, filter: 'blur(3px)' }}
              animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.9, delay: 0.35, ease: ORGANIC_EASE }}
              className="text-pretty text-sm font-medium leading-snug text-on-primary-fixed lg:text-base"
            >
              {introText}
            </motion.p>

            {/* Soft Blurred Light Streak Sweeping Left -> Right */}
            <motion.span
              key={`light-sweep-${introText}`}
              aria-hidden="true"
              initial={{ left: '-18%', opacity: 0 }}
              animate={{
                left: ['-18%', '46%', '108%'],
                opacity: [0, 0.85, 0],
              }}
              transition={{
                duration: 1.0,
                delay: 0.32,
                times: [0, 0.45, 1],
                ease: ORGANIC_EASE,
              }}
              className="pointer-events-none absolute -inset-y-2 w-40 -skew-x-12 bg-gradient-to-r from-transparent via-white/80 to-transparent blur-md sm:w-56"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExploreProducts}
              className="inline-flex items-center gap-1.5 rounded-full bg-on-primary-fixed px-4 py-1.5 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-tertiary focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary focus-visible:ring-offset-2 lg:px-5 lg:py-2 lg:text-sm"
            >
              <span>Khám phá đặc sản</span>
              <ArrowDownRight className="h-3.5 w-3.5 lg:h-4 lg:w-4" aria-hidden="true" />
            </button>

            <Link
              to="/trace"
              className="inline-flex items-center gap-1.5 rounded-full border border-on-primary-fixed/30 bg-surface-container-lowest/80 px-4 py-1.5 text-xs font-bold text-on-primary-fixed transition-colors hover:border-on-primary-fixed hover:bg-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary focus-visible:ring-offset-2 lg:px-5 lg:py-2 lg:text-sm"
            >
              <QrCode className="h-3.5 w-3.5 text-tertiary lg:h-4 lg:w-4" aria-hidden="true" />
              <span>Tra cứu mã QR</span>
            </Link>

            <motion.button
              type="button"
              onClick={handleAboutClick}
              animate={isExiting ? { x: 24, opacity: 0 } : { x: 0, opacity: 1 }}
              transition={{ duration: 0.3, ease: ORGANIC_EASE }}
              className="group relative inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2 py-1.5 text-xs font-bold tracking-wide text-on-primary-fixed transition-colors hover:text-tertiary focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary focus-visible:ring-offset-2 lg:text-sm"
            >
              <span className="relative">
                Về Agritrace OCOP
                <span className="absolute -bottom-0.5 left-0 h-[1.5px] w-0 bg-tertiary transition-all duration-300 group-hover:w-full" />
              </span>
              <ChevronRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 lg:h-4 lg:w-4"
                aria-hidden="true"
              />
            </motion.button>
          </div>
        </div>

        {/* Layer 3 & 4: Cream S-Cutout Border + Clipped Orchard Image Slot */}
        <div className="absolute left-0 top-[21.2%] z-10 h-[78.8%] w-full">
          <svg
            className="h-full w-full"
            preserveAspectRatio="none"
            viewBox="0 0 535 271"
            role="img"
            aria-label={`${orchardSlot.label} (${orchardSlot.ratioHint})`}
          >
            <defs>
              <clipPath id={clipId}>
                <path d="M 10,34 A 24,24 0 0 1 34,10 L 398,10 A 32,32 0 0 1 430,42 L 430,102 A 26,26 0 0 0 456,128 L 499,128 A 26,26 0 0 1 525,154 L 525,237 A 24,24 0 0 1 501,261 L 34,261 A 24,24 0 0 1 10,237 Z" />
              </clipPath>
            </defs>

            {/* Cream cutout border silhouette using semantic --color-surface token */}
            <path
              d="M 0,24 A 24,24 0 0 1 24,0 L 408,0 A 32,32 0 0 1 440,32 L 440,92 A 26,26 0 0 0 466,118 L 509,118 A 26,26 0 0 1 535,144 L 535,247 A 24,24 0 0 1 511,271 L 24,271 A 24,24 0 0 1 0,247 Z"
              fill="var(--color-surface)"
            />

            {orchardSlot.src ? (
              <image
                clipPath={`url(#${clipId})`}
                height="271"
                href={orchardSlot.src}
                preserveAspectRatio="xMidYMid slice"
                width="535"
                x="0"
                y="0"
              />
            ) : (
              <g clipPath={`url(#${clipId})`}>
                <rect width="535" height="271" x="0" y="0" className="fill-secondary-container/55" />
                <path
                  d="M 18,38 A 18,18 0 0 1 36,18 L 394,18 A 24,24 0 0 1 422,44 L 422,104 A 30,30 0 0 0 452,136 L 496,136 A 20,20 0 0 1 517,156 L 517,235 A 18,18 0 0 1 499,253 L 36,253 A 18,18 0 0 1 18,235 Z"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray="6 6"
                  strokeWidth="1.2"
                  className="text-outline-variant"
                />
              </g>
            )}
          </svg>

          {!orchardSlot.src && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pr-12 text-center select-none">
              <p className="text-sm font-semibold text-on-secondary-fixed-variant">
                {orchardSlot.label}
              </p>
              <p className="font-mono-tech text-xs text-on-secondary-container/80">
                {orchardSlot.ratioHint}
              </p>
            </div>
          )}
        </div>

        {/* Layer 5: Minimalist Double-Ring Botanical Leaf Emblem */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.45, ease: ORGANIC_EASE }}
          className="absolute left-[86.7%] top-[21.2%] z-20 flex aspect-square w-[11.4%] items-center justify-center"
        >
          <svg
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-full text-on-secondary-fixed"
            aria-hidden="true"
          >
            <circle cx="100" cy="100" r="92" stroke="currentColor" strokeWidth="2" />
            <circle cx="100" cy="100" r="87" stroke="currentColor" strokeWidth="1.4" />
            <path
              d="M128 175C108 152 96 124 96 86C96 68 99 54 102 44"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M115 156C122 138 128 118 130 98"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M100 48C92 36 93 22 100 14C107 22 108 36 100 48Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M100 44L100 20" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path
              d="M98 62C80 56 70 42 73 27C85 33 94 46 98 62Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M96 59C86 48 80 39 76 31" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path
              d="M100 66C116 58 124 44 121 28C109 34 102 48 100 66Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M102 62C110 50 115 41 118 33" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path
              d="M96 84C76 82 60 72 52 57C68 57 84 67 96 84Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M93 81C79 75 67 68 58 61" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path
              d="M98 80C114 76 126 65 130 50C115 53 104 64 98 80Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M101 77C112 70 120 62 126 54" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path
              d="M96 106C82 108 70 103 65 93C74 87 86 92 96 106Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M102 102C108 92 117 87 125 92C123 102 114 108 102 102Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M98 128C78 130 62 121 56 106C72 106 87 114 98 128Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M94 125C81 120 70 115 62 109" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path
              d="M105 144C89 148 75 144 68 134C81 130 94 134 105 144Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M102 142C91 140 82 138 74 135" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path
              d="M129 102C133 88 142 80 151 82C151 94 143 104 129 102Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M130 120C144 118 156 111 163 100C150 99 138 106 130 120Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M133 118C143 113 151 108 158 103" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path
              d="M126 138C138 139 148 134 153 124C142 122 132 127 126 138Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
      </div>
    </motion.div>
  )
}
