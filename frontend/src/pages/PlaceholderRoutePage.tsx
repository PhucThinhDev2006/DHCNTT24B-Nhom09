import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { EditorialFooter } from '../components/layout/EditorialFooter'
import { TopNavBar } from '../components/layout/TopNavBar'

export interface PlaceholderRoutePageProps {
  readonly title: string
  readonly routeHint: string
}

export function PlaceholderRoutePage({ title, routeHint }: PlaceholderRoutePageProps) {
  const params = useParams()
  const paramSummary = Object.entries(params)
    .map(([k, v]) => `${k}: ${v}`)
    .join(' · ')

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <TopNavBar />

      <main className="mx-auto w-full max-w-[1536px] flex-1 px-4 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-2xl space-y-5 rounded-3xl bg-secondary-container p-10 text-center">
          <span className="font-mono-tech inline-block rounded-full bg-surface-container-lowest px-4 py-1.5 text-xs font-semibold text-tertiary">
            {routeHint}
          </span>
          <h1 className="text-3xl font-extrabold text-on-primary-fixed">{title}</h1>
          {paramSummary && (
            <p className="font-mono-tech text-xs text-on-secondary-fixed-variant">
              {paramSummary}
            </p>
          )}
          <p className="text-sm text-on-secondary-fixed">
            Màn hình này đã có bản thiết kế chuẩn trong <code>.stitch/designs/</code> và sẽ được
            triển khai tiếp theo ở các commit kế tiếp.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-3 text-xs font-bold uppercase tracking-wider text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Quay lại Trang chủ</span>
            </Link>
          </div>
        </div>
      </main>

      <EditorialFooter />
    </div>
  )
}
