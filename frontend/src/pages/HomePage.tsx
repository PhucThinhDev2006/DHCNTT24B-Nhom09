import { useCallback, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { AboutAgriTraceSection } from '../components/home/AboutAgriTraceSection'
import { AllProductsBridgeSection } from '../components/home/AllProductsBridgeSection'
import { HomeHeroShowcase } from '../components/home/HomeHeroShowcase'
import { QuickLookupSection } from '../components/home/QuickLookupSection'
import { RegionalSpecialtiesSection } from '../components/home/RegionalSpecialtiesSection'
import { EditorialFooter } from '../components/layout/EditorialFooter'

export interface HomePageProps {
  readonly cartCount?: number
}

export function HomePage({ cartCount }: HomePageProps) {
  const { hash } = useLocation()
  const stackRootRef = useRef<HTMLDivElement | null>(null)

  const handleExploreAbout = useCallback(() => {
    document.getElementById('ve-he-thong')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  useEffect(() => {
    if (!hash) return
    const targetId = hash.slice(1)
    if (targetId !== 've-he-thong' && targetId !== 'dac-san' && targetId !== 'tra-cuu') return
    const timer = window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }, 80)
    return () => window.clearTimeout(timer)
  }, [hash])

  // Sticky Stacking Cards scroll controller (60fps rAF, handles tall expanded cards + reduced motion)
  useEffect(() => {
    const root = stackRootRef.current
    if (!root) return

    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

    let ticking = false

    const updateStackCards = () => {
      const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-stack-card="true"]'))
      const vh = window.innerHeight || 1

      cards.forEach((card, index) => {
        const nextCard = cards[index + 1]
        const dimOverlay = card.querySelector<HTMLElement>('[data-stack-dim="true"]')

        if (!nextCard) {
          card.style.top = ''
          card.style.transform = 'scale(1)'
          if (dimOverlay) dimOverlay.style.opacity = '0'
          return
        }

        // Keep tall sticky cards (e.g. expanded search/filter panel) fully scrollable before sticking
        const overflowHeight = Math.max(0, card.offsetHeight - vh)
        card.style.top = overflowHeight > 0 ? `${-overflowHeight}px` : '0px'

        if (prefersReducedMotion) {
          card.style.transform = 'scale(1)'
          if (dimOverlay) dimOverlay.style.opacity = '0'
          return
        }

        const nextTop = nextCard.getBoundingClientRect().top
        const progress = Math.min(1, Math.max(0, 1 - nextTop / vh))
        const scale = 1 - progress * 0.055
        const dimOpacity = progress * 0.28

        card.style.transform = `scale(${scale.toFixed(4)})`
        if (dimOverlay) {
          dimOverlay.style.opacity = dimOpacity.toFixed(3)
        }
      })

      ticking = false
    }

    const scheduleUpdate = () => {
      if (ticking) return
      ticking = true
      window.requestAnimationFrame(updateStackCards)
    }

    updateStackCards()

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleUpdate) : null
    if (resizeObserver) {
      root.querySelectorAll<HTMLElement>('[data-stack-card="true"]').forEach((el) => {
        resizeObserver.observe(el)
      })
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate, { passive: true })

    return () => {
      resizeObserver?.disconnect()
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [])

  // Enable gentle native CSS proximity snap only while HomePage is mounted
  useEffect(() => {
    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    if (prefersReducedMotion) return

    const html = document.documentElement
    const prevSnapType = html.style.scrollSnapType
    html.style.scrollSnapType = 'y proximity'

    return () => {
      html.style.scrollSnapType = prevSnapType
    }
  }, [])

  return (
    <div ref={stackRootRef} className="relative min-h-screen overflow-x-clip bg-[#0B1410]">
      {/* Card 1 (z-[1]): Full-Bleed Hero + Root-Level Fixed Glass Navbar & Intro Overlay */}
      <span aria-hidden="true" className="block h-0 snap-start" />
      <HomeHeroShowcase cartCount={cartCount} onExploreAbout={handleExploreAbout} />
      {/* Hold Zone: Keeps Hero locked full-screen during initial scroll before Card 2 enters */}
      <div aria-hidden="true" className="pointer-events-none h-[16svh] w-full md:h-[34svh]" />

      {/* Card 2 (z-[2]): About AgriTrace OCOP Accordion Showcase */}
      <span id="ve-he-thong" aria-hidden="true" className="block h-0 snap-start" />
      <div
        data-stack-card="true"
        className="sticky top-0 z-[2] flex min-h-[100svh] w-full origin-top flex-col justify-center rounded-t-[32px] bg-white px-4 py-14 shadow-[0_-20px_50px_rgba(11,20,16,0.24)] will-change-transform sm:rounded-t-[40px] sm:px-6 sm:py-16 lg:px-8"
      >
        <div
          data-stack-dim="true"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] bg-black opacity-0 transition-opacity duration-75"
        />
        <div className="relative z-10 w-full">
          <AboutAgriTraceSection sectionId="" />
        </div>
      </div>
      {/* Hold Zone for Card 2 */}
      <div aria-hidden="true" className="pointer-events-none h-[16svh] w-full md:h-[34svh]" />

      {/* Card 3 (z-[3]): Regional Specialties Spotlight Carousel & Catalog */}
      <span id="dac-san" aria-hidden="true" className="block h-0 snap-start" />
      <div
        data-stack-card="true"
        className="sticky top-0 z-[3] flex min-h-[100svh] w-full origin-top flex-col justify-center rounded-t-[32px] bg-[#F6F7F2] px-4 py-14 shadow-[0_-20px_50px_rgba(11,20,16,0.16)] will-change-transform sm:rounded-t-[40px] sm:px-6 sm:py-16 lg:px-8"
      >
        <div
          data-stack-dim="true"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] bg-black opacity-0 transition-opacity duration-75"
        />
        <div className="relative z-10 w-full">
          <RegionalSpecialtiesSection sectionId="" />
        </div>
      </div>
      {/* Hold Zone for Card 3 */}
      <div aria-hidden="true" className="pointer-events-none h-[16svh] w-full md:h-[34svh]" />

      {/* Card 4 (z-[4]): Bridge Section to Full Products Catalog (/products) */}
      <span aria-hidden="true" className="block h-0 snap-start" />
      <div
        data-stack-card="true"
        className="sticky top-0 z-[4] flex min-h-[100svh] w-full origin-top flex-col justify-center overflow-hidden rounded-t-[32px] bg-white shadow-[0_-20px_50px_rgba(11,20,16,0.16)] will-change-transform sm:rounded-t-[40px]"
      >
        <div
          data-stack-dim="true"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] bg-black opacity-0 transition-opacity duration-75"
        />
        <div className="relative z-10 w-full">
          <AllProductsBridgeSection />
        </div>
      </div>
      {/* Hold Zone for Card 4 */}
      <div aria-hidden="true" className="pointer-events-none h-[16svh] w-full md:h-[34svh]" />

      {/* Card 5 + Footer Combined (Normal Flow — Quick Lookup Seamlessly Connected to Editorial Footer) */}
      <span id="tra-cuu" aria-hidden="true" className="block h-0 snap-start" />
      <div
        data-stack-card="true"
        className="relative z-[5] w-full rounded-t-[32px] bg-[#F6F7F2] shadow-[0_-20px_50px_rgba(11,20,16,0.16)] sm:rounded-t-[40px]"
      >
        <div className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <QuickLookupSection sectionId="" />
        </div>
        <EditorialFooter activeQuickLink="Trang chủ" />
      </div>
    </div>
  )
}
