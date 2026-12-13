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

export function HomePage({ cartCount = 0 }: HomePageProps) {
  return (
    <div className="min-h-screen bg-surface px-3 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <TopNavBar cartCount={cartCount} />

        <main className="space-y-16 pb-16 pt-10">
          <section id="trang-chu" className="space-y-8">
            <HeroHeadline />
            <HeroCutoutBanner />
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
