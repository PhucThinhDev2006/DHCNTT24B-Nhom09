import { EditorialFooter } from '../components/layout/EditorialFooter'
import { TopNavBar } from '../components/layout/TopNavBar'

export interface ComingSoonPageProps {
  readonly activeQuickLink?: string
}

export function ComingSoonPage({ activeQuickLink }: ComingSoonPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <TopNavBar />

      <main className="mx-auto flex w-full max-w-[1536px] flex-1 items-center justify-center px-4 py-20 sm:px-8 lg:px-12">
        <p className="text-center text-lg font-medium tracking-tight text-on-surface-variant sm:text-xl">
          Tính năng đang được phát triển
        </p>
      </main>

      <EditorialFooter activeQuickLink={activeQuickLink} />
    </div>
  )
}
