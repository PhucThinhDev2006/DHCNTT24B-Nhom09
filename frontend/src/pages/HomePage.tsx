import { useCallback } from 'react'
import { InteractiveOrganicBg } from '../components/common/InteractiveOrganicBg'
import { AboutAgriTraceSection } from '../components/home/AboutAgriTraceSection'
import { BrandDividerStrip } from '../components/home/BrandDividerStrip'
import { HarvestTrustStrip } from '../components/home/HarvestTrustStrip'
import { HeroCutoutBanner } from '../components/home/HeroCutoutBanner'
import { HeroHeadline } from '../components/home/HeroHeadline'
import { QuickLookupSection } from '../components/home/QuickLookupSection'
import { RegionalSpecialtiesSection } from '../components/home/RegionalSpecialtiesSection'
import { EditorialFooter } from '../components/layout/EditorialFooter'
import { TopNavBar } from '../components/layout/TopNavBar'

export interface HomePageProps {
  readonly cartCount?: number
}

export function HomePage({ cartCount }: HomePageProps) {
  const handleExploreAbout = useCallback(() => {
    document.getElementById('ve-he-thong')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [])

  return (
    <div className="relative min-h-screen bg-surface">
      <InteractiveOrganicBg />

      <div className="relative z-10 flex min-h-screen flex-col">
        <TopNavBar cartCount={cartCount} />

        <main className="mx-auto w-full max-w-[1536px] flex-1 space-y-16 px-4 pb-16 pt-10 sm:px-8 lg:px-12">
          <section id="trang-chu" className="space-y-8">
            <HeroHeadline />
            <HeroCutoutBanner onExploreAbout={handleExploreAbout} />
            <HarvestTrustStrip />
          </section>

          <AboutAgriTraceSection />
          <BrandDividerStrip />
          <RegionalSpecialtiesSection />
          <QuickLookupSection />
        </main>

        <EditorialFooter activeQuickLink="Trang chủ" />
      </div>
    </div>
  )
}
