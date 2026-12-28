import { useEffect, useId, useMemo, useState } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import heroBackgroundImg from '../../assets/background.jpg'
import { BRAND_LOGO_SLOT } from '../../data/homeData'
import { ORGANIC_EASE } from '../../lib/motion'
import { TopNavBar } from '../layout/TopNavBar'

const INTRO_SESSION_KEY = 'agritrace_home_intro_v13'

interface IntroGeometry {
  readonly cx: number
  readonly cy: number
  readonly dx: number
  readonly dy: number
  readonly maxRadius: number
}

function shouldRunIntroOnMount(): boolean {
  if (typeof window === 'undefined') return false
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== '1'
  } catch {
    return false
  }
}

function computeIntroGeometry(): IntroGeometry {
  if (typeof window === 'undefined') {
    return { cx: 70, cy: 46, dx: -520, dy: -320, maxRadius: 1800 }
  }

  const vw = window.innerWidth
  const vh = window.innerHeight
  const el = document.querySelector<HTMLElement>('[data-hero-logo-anchor="true"]')
  let cx = Math.min(82, vw * 0.1)
  let cy = 46

  if (el) {
    const rect = el.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      cx = Math.round(rect.left + rect.width / 2)
      cy = Math.round(rect.top + rect.height / 2)
    }
  }

  const farthestX = Math.max(cx, vw - cx)
  const farthestY = Math.max(cy, vh - cy)
  const maxRadius = Math.ceil(Math.hypot(farthestX, farthestY)) + 140

  return {
    cx,
    cy,
    dx: Math.round(cx - vw / 2),
    dy: Math.round(cy - vh / 2),
    maxRadius,
  }
}

/**
 * Generates a concave-up quadratic Bezier flight path (moving horizontally left first,
 * then curving smoothly upward into the top-left logo box) sampled with Ease-In timing.
 */
function buildEaseInCurveKeyframes(dx: number, dy: number, steps = 20) {
  const controlX = dx * 0.84
  const controlY = dy * 0.02
  const xs: number[] = []
  const ys: number[] = []
  const scales: number[] = []
  const times: number[] = []

  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const u = Math.pow(t, 2.1)
    const inv = 1 - u
    const x = 2 * inv * u * controlX + u * u * dx
    const y = 2 * inv * u * controlY + u * u * dy
    xs.push(Math.round(x * 10) / 10)
    ys.push(Math.round(y * 10) / 10)
    scales.push(Math.round((1 - 0.38 * u) * 1000) / 1000)
    times.push(t)
  }

  return { xs, ys, scales, times }
}

export interface HomeHeroShowcaseProps {
  readonly cartCount?: number
  readonly onExploreAbout?: () => void
}

export function HomeHeroShowcase({ cartCount }: HomeHeroShowcaseProps) {
  const maskId = useId()
  const gradId = useId()
  const [introActive, setIntroActive] = useState<boolean>(() => shouldRunIntroOnMount())
  const [isFlying, setIsFlying] = useState(false)
  const [isRevealing, setIsRevealing] = useState(false)
  const [geom, setGeom] = useState<IntroGeometry>(() => computeIntroGeometry())

  const flightKeyframes = useMemo(
    () => buildEaseInCurveKeyframes(geom.dx, geom.dy),
    [geom.dx, geom.dy],
  )

  useEffect(() => {
    if (!introActive) return

    const syncGeometry = () => {
      setGeom(computeIntroGeometry())
    }

    // 0.55s hold -> 0.68s Ease-In curve flight (0.55s..1.23s)
    // Overlap radial mask bloom at 1.10s for 1.40s easeInOut (1.10s..2.50s)
    const flyTimer = window.setTimeout(() => {
      syncGeometry()
      setIsFlying(true)
    }, 550)

    const revealTimer = window.setTimeout(() => {
      syncGeometry()
      setIsRevealing(true)
    }, 1100)

    const doneTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(INTRO_SESSION_KEY, '1')
      } catch {
        // Ignore private browsing quota errors
      }
      setIntroActive(false)
    }, 2020)

    return () => {
      window.clearTimeout(flyTimer)
      window.clearTimeout(revealTimer)
      window.clearTimeout(doneTimer)
    }
    // Schedule intro sequence once per mount when active
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const isContentVisible = !introActive || isRevealing

  const handleExploreProducts = () => {
    document.getElementById('dac-san')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      {/* Zero-Jitter SVG Mask Overlay: Punches an Expanding Circle Through Splash Without Touching Hero Compositing */}
      {introActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center overflow-hidden"
        >
          <svg className="fixed inset-0 h-full w-full" preserveAspectRatio="none">
            <defs>
              <radialGradient id={gradId} cx="50%" cy="48%" r="72%">
                <stop offset="0%" stopColor="#153B27" />
                <stop offset="52%" stopColor="#0A1E14" />
                <stop offset="100%" stopColor="#050F0A" />
              </radialGradient>
              <mask id={maskId}>
                <rect width="100%" height="100%" fill="white" />
                <motion.circle
                  cx={geom.cx}
                  cy={geom.cy}
                  initial={{ r: 0 }}
                  animate={{ r: isRevealing ? geom.maxRadius : 0 }}
                  transition={
                    isRevealing
                      ? { duration: 0.95, ease: 'easeOut' }
                      : { duration: 0 }
                  }
                  fill="black"
                />
              </mask>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${gradId})`} mask={`url(#${maskId})`} />
          </svg>

          {/* Subtle Bright Pulse at Logo Anchor Right as Mask Hole Begins Blooming */}
          {isRevealing && (
            <motion.span
              initial={{ opacity: 0.85, scale: 0.35 }}
              animate={{ opacity: 0, scale: 3.2 }}
              transition={{ duration: 0.48, ease: ORGANIC_EASE }}
              style={{ left: geom.cx, top: geom.cy }}
              className="fixed h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E9F6EE] shadow-[0_0_24px_rgba(233,246,238,0.5)]"
            />
          )}

          {/* Outer: Uninterrupted 0.68s Ease-In Bezier Curve Flight; Inner: Smooth Handoff Fade */}
          <motion.div
            initial={{ x: 0, y: 0, scale: 1 }}
            animate={
              isFlying
                ? {
                    x: flightKeyframes.xs,
                    y: flightKeyframes.ys,
                    scale: flightKeyframes.scales,
                  }
                : { x: 0, y: 0, scale: 1 }
            }
            transition={
              isFlying
                ? {
                    duration: 0.68,
                    ease: 'linear',
                    times: flightKeyframes.times,
                  }
                : { duration: 0 }
            }
            className="relative flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 1 }}
              animate={{ opacity: isRevealing ? 0 : 1 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="relative flex items-center justify-center"
            >
              {BRAND_LOGO_SLOT.src && (
                <motion.div
                  initial={{ opacity: 1, filter: 'blur(0px)' }}
                  animate={
                    isFlying
                      ? {
                          opacity: [1, 0.4, 0.4, 1],
                          filter: ['blur(0px)', 'blur(3.5px)', 'blur(3.5px)', 'blur(0px)'],
                        }
                      : { opacity: 1, filter: 'blur(0px)' }
                  }
                  transition={
                    isFlying
                      ? {
                          duration: 0.68,
                          times: [0, 0.42, 0.65, 1],
                          ease: 'easeInOut',
                        }
                      : { duration: 0 }
                  }
                >
                  <img
                    src={BRAND_LOGO_SLOT.src}
                    alt=""
                    className="h-14 w-auto object-contain brightness-0 invert drop-shadow-[0_0_24px_rgba(206,242,68,0.22)]"
                  />
                </motion.div>
              )}
              <motion.span
                initial={{ opacity: 0.85, y: 0 }}
                animate={isFlying ? { opacity: 0, y: 8 } : { opacity: 0.85, y: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="absolute top-full mt-3 whitespace-nowrap text-xs font-semibold tracking-[0.22em] text-white/75 uppercase"
              >
                AgriTrace OCOP
              </motion.span>
            </motion.div>
          </motion.div>
        </div>
      )}

      {/* Floating Scroll-Aware Collapsing Navbar (Sibling of Hero so z-40 Never Gets Trapped Underneath Cards) */}
      <TopNavBar
        cartCount={cartCount}
        variant="hero-glass"
        introRevealState={isContentVisible ? 'visible' : 'hidden'}
      />

      {/* Main Full-Bleed Hero (Stacking Card 1 — Scales & Dims as Next Section Slides Over) */}
      <section
        id="trang-chu"
        data-stack-card="true"
        className="sticky top-0 z-[1] flex min-h-[100svh] w-full origin-top flex-col justify-between overflow-hidden bg-[#162C1B] will-change-transform md:h-[100svh]"
      >
        {/* Subtle Scroll Dim Overlay Driven by HomePage Stacking Controller */}
        <div
          data-stack-dim="true"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 bg-black opacity-0 transition-opacity duration-75"
        />
        {/* Full-Bleed Background Photograph */}
        <img
          src={heroBackgroundImg}
          alt="Cánh đồng lúa xanh tươi dưới bầu trời trong xanh"
          fetchPriority="high"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center"
        />

        {/* Calibrated Contrast Scrims (Preserves Bright Sky While Guaranteeing WCAG AA >= 4.5:1) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0C1D11]/72 via-[#0F2315]/32 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1A0F]/72 via-transparent to-[#0B1A0F]/22"
        />

        {/* Center-Left Editorial Headline & Dual Pill CTAs */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 items-end px-5 pb-12 pt-28 sm:px-8 sm:pb-16 lg:px-12 lg:pb-20">
          <div className="max-w-[740px] space-y-5 sm:space-y-6">
            <h1 className="text-balance text-[clamp(2.35rem,4.7vw,4.35rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.22)]">
              <span className="flex flex-wrap gap-x-[0.28em]">
                {(['Welcome', 'to'] as const).map((word, idx) => (
                  <span
                    key={word}
                    className="-my-[0.08em] inline-block overflow-hidden py-[0.08em]"
                  >
                    <motion.span
                      initial={{ y: '110%', opacity: 0, filter: 'blur(4px)' }}
                      animate={
                        isContentVisible
                          ? { y: '0%', opacity: 1, filter: 'blur(0px)' }
                          : { y: '110%', opacity: 0, filter: 'blur(4px)' }
                      }
                      transition={{
                        duration: 0.56,
                        delay: (introActive && isRevealing ? 0.18 : 0.05) + idx * 0.11,
                        ease: ORGANIC_EASE,
                      }}
                      className="inline-block"
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </span>
              <span className="mt-1 flex flex-wrap gap-x-[0.28em]">
                {(['AgriTrace', 'OCOP'] as const).map((word, idx) => (
                  <span
                    key={word}
                    className="-my-[0.08em] inline-block overflow-hidden py-[0.08em]"
                  >
                    <motion.span
                      initial={{ y: '110%', opacity: 0, filter: 'blur(4px)' }}
                      animate={
                        isContentVisible
                          ? { y: '0%', opacity: 1, filter: 'blur(0px)' }
                          : { y: '110%', opacity: 0, filter: 'blur(4px)' }
                      }
                      transition={{
                        duration: 0.58,
                        delay: (introActive && isRevealing ? 0.18 : 0.05) + (idx + 2) * 0.11,
                        ease: ORGANIC_EASE,
                      }}
                      className="inline-block"
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </span>
            </h1>

            <motion.p
              initial={false}
              animate={isContentVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{
                duration: 0.48,
                delay: introActive && isRevealing ? 0.5 : 0,
                ease: ORGANIC_EASE,
              }}
              className="max-w-[740px] text-pretty text-[12px] font-normal leading-relaxed text-white/92 drop-shadow-[0_1px_10px_rgba(0,0,0,0.28)] sm:text-[13px]"
            >
              Mỗi trái ngọt, mỗi búp trà là bao công sức chắt chiu của bà con ba miền. AgriTrace
              OCOP gìn giữ sự tử tế ấy bằng hành trình truy xuất minh bạch, để hương vị nguyên bản
              của đất Việt trọn vẹn đến tay bạn.
            </motion.p>

            <motion.div
              initial={false}
              animate={isContentVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{
                duration: 0.48,
                delay: introActive && isRevealing ? 0.62 : 0,
                ease: ORGANIC_EASE,
              }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <button
                type="button"
                onClick={handleExploreProducts}
                className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#CEF244] px-6 py-2.5 text-[13px] font-bold text-[#142614] shadow-[0_8px_24px_rgba(12,29,17,0.28)] transition-colors duration-200 hover:bg-[#DCF86A] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#142614]"
              >
                <span>Khám phá đặc sản</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <Link
                to="/trace"
                className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full border border-white/60 bg-black/15 px-6 py-2.5 text-[13px] font-semibold text-white backdrop-blur-md transition-colors duration-200 hover:border-white hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Tra cứu mã QR</span>
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Bottom Hairline Scroll Cue */}
        <motion.div
          initial={false}
          animate={isContentVisible ? { opacity: 1 } : { opacity: 0 }}
          transition={{
            duration: 0.44,
            delay: introActive && isRevealing ? 0.74 : 0,
            ease: ORGANIC_EASE,
          }}
          className="relative z-10 w-full border-t border-white/25"
        >
          <div className="mx-auto flex w-full max-w-[1380px] items-center px-5 py-4 sm:px-8 lg:px-12">
            <button
              type="button"
              onClick={handleExploreProducts}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full px-1 text-xs font-semibold uppercase tracking-[0.16em] text-white/90 transition-colors duration-200 hover:text-[#CEF244] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>SCROLL</span>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      </section>
    </>
  )
}
