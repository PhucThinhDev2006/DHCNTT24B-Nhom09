import type { ReactNode } from 'react'
import { Home, type LucideIcon } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import logoMascotImg from '../../assets/logo.png'

export interface PortalNavItem {
  readonly label: string
  readonly to: string
  readonly icon: LucideIcon
  readonly badgeCount?: number
}

export interface PortalShellProps {
  readonly portalLabel: string
  readonly organizationName: string
  readonly pageTitle: string
  readonly pageSubtitle?: string
  readonly userName: string
  readonly userRoleLabel: string
  readonly userInitials: string
  readonly navItems: readonly PortalNavItem[]
  readonly headerRight?: ReactNode
  readonly alertBanner?: ReactNode
  readonly children: ReactNode
}

export function PortalShell({
  portalLabel,
  organizationName,
  pageTitle,
  pageSubtitle,
  userName,
  userRoleLabel,
  userInitials,
  navItems,
  headerRight,
  alertBanner,
  children,
}: PortalShellProps) {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-screen w-full flex-col bg-surface text-on-surface md:flex-row">
      {/* Far-Left Slim Icon Sidebar (64px sticky rail — matching Stitch cooperative-farming layout) */}
      <aside className="sticky top-0 z-30 flex w-full shrink-0 items-center justify-between border-b border-outline-variant/40 bg-surface-container-low px-3 py-2.5 md:h-screen md:w-16 md:flex-col md:border-b-0 md:border-r md:px-0 md:py-4">
        <div className="flex items-center gap-3 md:w-full md:flex-col md:gap-5">
          {/* Official Agritrace OCOP Mascot */}
          <Link
            to="/"
            title="Agritrace OCOP — Về Trang chủ"
            className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary-container ring-2 ring-tertiary/20 transition-transform hover:scale-105"
          >
            <img
              src={logoMascotImg}
              alt="Agritrace OCOP"
              className="h-full w-full object-cover"
            />
          </Link>

          {/* Vertical Icon Nav Stack */}
          <nav
            aria-label={`Điều hướng ${portalLabel}`}
            className="flex items-center gap-1.5 md:w-full md:flex-col md:gap-2 md:px-2"
          >
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.to
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors md:h-11 md:w-11 ${
                    isActive
                      ? 'bg-secondary-container text-tertiary'
                      : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-primary-fixed'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-on-primary-fixed px-1 text-[10px] font-bold text-surface-container-lowest">
                      {item.badgeCount}
                    </span>
                  )}
                  <span className="pointer-events-none invisible absolute left-14 z-50 hidden whitespace-nowrap rounded-lg bg-on-primary-fixed px-2.5 py-1.5 text-xs font-semibold text-surface-container-lowest opacity-0 shadow-md transition-opacity group-hover:visible group-hover:opacity-100 md:block">
                    {item.label}
                  </span>
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Bottom Storefront Return + Avatar */}
        <div className="flex items-center gap-2 md:w-full md:flex-col md:gap-3 md:px-2">
          <Link
            to="/"
            title="Quay lại sàn mua sắm"
            aria-label="Quay lại sàn mua sắm"
            className="group relative flex h-10 w-10 items-center justify-center rounded-xl text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-primary-fixed"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span className="pointer-events-none invisible absolute left-14 z-50 hidden whitespace-nowrap rounded-lg bg-on-primary-fixed px-2.5 py-1.5 text-xs font-semibold text-surface-container-lowest opacity-0 shadow-md transition-opacity group-hover:visible group-hover:opacity-100 md:block">
              Về sàn mua sắm
            </span>
          </Link>

          <div
            title={`${userName} — ${userRoleLabel}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-on-primary-fixed text-xs font-bold text-surface-container-lowest ring-2 ring-secondary-container"
          >
            {userInitials}
          </div>
        </div>
      </aside>

      {/* Main Operations Canvas */}
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="mx-auto flex w-full max-w-[1520px] flex-1 flex-col gap-5 p-4 sm:p-6">
          {/* Top Operations Header Bar */}
          <header className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest px-5 py-4 lg:flex-row lg:items-center">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-secondary">
                <span>{portalLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="text-on-surface-variant">{organizationName}</span>
              </div>
              <h1 className="text-xl font-extrabold tracking-tight text-on-primary-fixed sm:text-2xl">
                {pageTitle}
              </h1>
              {pageSubtitle && (
                <p className="text-xs text-on-surface-variant sm:text-sm">{pageSubtitle}</p>
              )}
            </div>

            {headerRight && <div className="flex flex-wrap items-center gap-2.5">{headerRight}</div>}
          </header>

          {alertBanner}

          {children}
        </main>
      </div>
    </div>
  )
}
