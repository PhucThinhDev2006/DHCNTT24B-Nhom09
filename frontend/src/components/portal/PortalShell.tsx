import { useState, type ReactNode } from 'react'
import { Home, LogOut, PanelLeft, Search, X, type LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/authContextStore'
import { ORGANIC_EASE } from '../../lib/motion'

const SIDEBAR_EXPANDED_KEY = 'agritrace.portal.sidebar.expanded'

const PILL_SPRING = {
  type: 'spring',
  stiffness: 420,
  damping: 30,
  mass: 0.85,
} as const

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
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [topSearch, setTopSearch] = useState('')
  const [reclickBurst, setReclickBurst] = useState(0)
  const [isExpanded, setIsExpanded] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(SIDEBAR_EXPANDED_KEY) === '1'
    } catch {
      return false
    }
  })

  const handleToggleSidebar = () => {
    setIsExpanded((prev) => {
      const next = !prev
      try {
        window.sessionStorage.setItem(SIDEBAR_EXPANDED_KEY, next ? '1' : '0')
      } catch {
        // Ignore storage errors
      }
      return next
    })
  }

  const handleLogout = async () => {
    await logout()
    navigate('/auth', { replace: true })
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-surface-container-low text-on-surface md:flex-row">
      {/* Far-Left Collapsible Sidebar Frame (Distinct from Floating Workspace Card) */}
      <aside
        className={`sticky top-0 z-30 flex w-full shrink-0 items-center justify-between bg-surface-container-low px-3 py-2.5 transition-[width] duration-300 ease-out md:h-screen md:flex-col md:py-4 ${
          isExpanded ? 'md:w-64 md:px-3.5' : 'md:w-[72px] md:px-2'
        }`}
      >
        <div
          className={`flex items-center gap-3 md:w-full md:flex-col md:gap-3.5 ${
            isExpanded ? 'md:items-stretch' : 'md:items-center'
          }`}
        >
          {/* Sidebar Header Row: Brand Left + Toggle Icon on the Right */}
          <div
            className={`flex shrink-0 items-center md:w-full ${
              isExpanded ? 'justify-between gap-2 px-1' : 'justify-center'
            }`}
          >
            {isExpanded && (
              <span className="hidden min-w-0 truncate text-sm font-extrabold tracking-tight text-on-primary-fixed md:block">
                Agritrace OCOP
              </span>
            )}
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={handleToggleSidebar}
              aria-expanded={isExpanded}
              aria-label={isExpanded ? 'Thu gọn thanh điều hướng' : 'Mở rộng thanh điều hướng'}
              title={isExpanded ? 'Thu gọn thanh điều hướng' : 'Mở rộng thanh điều hướng'}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-primary-fixed focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
            >
              <PanelLeft className="h-5 w-5" aria-hidden="true" />
            </motion.button>
          </div>

          {/* Horizontal Divider Separating Toggle Header from Nav Features */}
          <div aria-hidden="true" className="hidden h-px w-full bg-outline-variant/55 md:block" />

          {/* Vertical Interactive Icon Nav Stack */}
          <nav
            aria-label={`Điều hướng ${portalLabel}`}
            className="flex items-center gap-1.5 md:w-full md:flex-col md:gap-1.5"
          >
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.to
              return (
                <motion.div
                  key={item.to}
                  whileHover={{ x: isExpanded ? 2 : 0, scale: isExpanded ? 1 : 1.06 }}
                  whileTap={{ scale: 0.93 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                  className={isExpanded ? 'md:w-full' : undefined}
                >
                  <Link
                    to={item.to}
                    onClick={() => {
                      if (isActive) setReclickBurst((count) => count + 1)
                    }}
                    aria-label={item.label}
                    aria-current={isActive ? 'page' : undefined}
                    className={`group relative flex h-10 items-center rounded-xl transition-colors md:h-11 ${
                      isExpanded
                        ? 'w-10 justify-center md:w-full md:justify-start md:gap-3 md:px-3'
                        : 'w-10 justify-center md:w-11'
                    } ${
                      isActive
                        ? 'text-tertiary'
                        : 'text-on-surface-variant hover:bg-surface-container-high/80 hover:text-on-primary-fixed'
                    }`}
                  >
                    {/* Shared-Element Spring Sliding Active Background Pill */}
                    {isActive && (
                      <motion.span
                        layoutId="portal-sidebar-active-pill"
                        transition={PILL_SPRING}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-xl bg-secondary-container shadow-[0_2px_10px_rgba(21,82,13,0.12)]"
                      />
                    )}

                    {/* Icon wrapper with click-burst ripple & spring pop */}
                    <span className="relative z-10 inline-flex shrink-0 items-center justify-center">
                      {isActive && (
                        <motion.span
                          key={`ripple-${item.to}-${reclickBurst}`}
                          aria-hidden="true"
                          initial={{ scale: 0.55, opacity: 0.55 }}
                          animate={{ scale: 1.75, opacity: 0 }}
                          transition={{ duration: 0.5, ease: ORGANIC_EASE }}
                          className="pointer-events-none absolute inset-0 rounded-full border-2 border-tertiary"
                        />
                      )}

                      <motion.span
                        key={isActive ? `icon-active-${item.to}-${reclickBurst}` : `icon-idle-${item.to}`}
                        initial={isActive ? { scale: 0.8, rotate: -12 } : false}
                        animate={
                          isActive
                            ? { scale: [0.8, 1.18, 0.96, 1], rotate: [-12, 8, -3, 0] }
                            : { scale: 1, rotate: 0 }
                        }
                        transition={{ duration: 0.44, ease: ORGANIC_EASE }}
                        className="inline-flex"
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </motion.span>

                      {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                        <motion.span
                          animate={isActive ? { scale: [1, 1.22, 1] } : undefined}
                          transition={{ duration: 0.35, ease: ORGANIC_EASE }}
                          className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-on-primary-fixed px-1 text-[10px] font-bold leading-none text-surface-container-lowest ring-2 ring-surface-container-low"
                        >
                          {item.badgeCount}
                        </motion.span>
                      )}
                    </span>

                    {isExpanded && (
                      <span className="relative z-10 hidden min-w-0 flex-1 truncate text-xs font-bold md:block">
                        {item.label}
                      </span>
                    )}

                    {!isExpanded && (
                      <span className="pointer-events-none invisible absolute left-14 z-50 hidden whitespace-nowrap rounded-lg bg-on-primary-fixed px-2.5 py-1.5 text-xs font-semibold text-surface-container-lowest opacity-0 shadow-md transition-opacity group-hover:visible group-hover:opacity-100 md:block">
                        {item.label}
                      </span>
                    )}
                  </Link>
                </motion.div>
              )
            })}
          </nav>
        </div>

        {/* Bottom Actions: Về trang chủ + Đăng xuất */}
        <div
          className={`flex items-center gap-1.5 md:w-full md:flex-col md:gap-1.5 ${
            isExpanded ? 'md:items-stretch' : 'md:items-center'
          }`}
        >
          <div aria-hidden="true" className="mb-1.5 hidden h-px w-full bg-outline-variant/45 md:block" />

          <motion.div
            whileHover={{ x: isExpanded ? 2 : 0, scale: isExpanded ? 1 : 1.06 }}
            whileTap={{ scale: 0.93 }}
            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
            className={isExpanded ? 'md:w-full' : undefined}
          >
            <Link
              to="/"
              title="Về trang chủ"
              aria-label="Về trang chủ"
              className={`group relative flex h-10 items-center rounded-xl text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-primary-fixed md:h-11 ${
                isExpanded
                  ? 'w-10 justify-center md:w-full md:justify-start md:gap-3 md:px-3'
                  : 'w-10 justify-center md:w-11'
              }`}
            >
              <Home className="h-5 w-5 shrink-0" aria-hidden="true" />
              {isExpanded ? (
                <span className="hidden truncate text-xs font-bold md:block">Về trang chủ</span>
              ) : (
                <span className="pointer-events-none invisible absolute left-14 z-50 hidden whitespace-nowrap rounded-lg bg-on-primary-fixed px-2.5 py-1.5 text-xs font-semibold text-surface-container-lowest opacity-0 shadow-md transition-opacity group-hover:visible group-hover:opacity-100 md:block">
                  Về trang chủ
                </span>
              )}
            </Link>
          </motion.div>

          <motion.div
            whileHover={{ x: isExpanded ? 2 : 0, scale: isExpanded ? 1 : 1.06 }}
            whileTap={{ scale: 0.93 }}
            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
            className={isExpanded ? 'md:w-full' : undefined}
          >
            <button
              type="button"
              onClick={() => {
                void handleLogout()
              }}
              title="Đăng xuất"
              aria-label="Đăng xuất"
              className={`group relative flex h-10 items-center rounded-xl text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-error md:h-11 ${
                isExpanded
                  ? 'w-10 justify-center md:w-full md:justify-start md:gap-3 md:px-3'
                  : 'w-10 justify-center md:w-11'
              }`}
            >
              <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
              {isExpanded ? (
                <span className="hidden truncate text-xs font-bold md:block">Đăng xuất</span>
              ) : (
                <span className="pointer-events-none invisible absolute left-14 z-50 hidden whitespace-nowrap rounded-lg bg-on-primary-fixed px-2.5 py-1.5 text-xs font-semibold text-surface-container-lowest opacity-0 shadow-md transition-opacity group-hover:visible group-hover:opacity-100 md:block">
                  Đăng xuất
                </span>
              )}
            </button>
          </motion.div>
        </div>
      </aside>

      {/* Right Detached Rounded Workspace Frame (Top Bar + Main Content) */}
      <div className="flex min-w-0 flex-1 flex-col p-2.5 sm:p-3 md:py-3 md:pl-1 md:pr-3">
        <div className="flex min-h-[calc(100vh-1.5rem)] flex-1 flex-col rounded-[24px] border border-outline-variant/45 bg-surface shadow-[0_8px_28px_rgba(27,28,24,0.04)]">
          {/* Rounded Sticky Top Bar: Search + Cooperative/Organization Info */}
          <div className="sticky top-0 z-20 rounded-t-[24px] border-b border-outline-variant/40 bg-surface-container-lowest/90 backdrop-blur-md">
            <div className="mx-auto flex w-full max-w-[1520px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
              {/* Search Input */}
              <div className="relative max-w-md flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={topSearch}
                  onChange={(event) => setTopSearch(event.target.value)}
                  placeholder="Tìm mã lô, nông sản, đơn hàng..."
                  aria-label="Tìm kiếm trong cổng quản trị"
                  className="w-full rounded-full border border-outline-variant/50 bg-surface-container-low py-2 pl-10 pr-9 text-xs font-medium text-on-surface placeholder:text-outline focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none sm:text-sm"
                />
                {topSearch && (
                  <button
                    type="button"
                    onClick={() => setTopSearch('')}
                    aria-label="Xóa tìm kiếm"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-primary-fixed"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Cooperative / Organization Identity */}
              <div className="flex shrink-0 items-center gap-3">
                <div className="hidden text-right sm:block">
                  <p className="max-w-[260px] truncate text-xs font-bold text-on-primary-fixed md:max-w-[340px]">
                    {organizationName}
                  </p>
                  <p className="text-[11px] text-on-surface-variant">
                    {userName} · {userRoleLabel}
                  </p>
                </div>
                <div
                  title={`${organizationName} — ${userName} (${userRoleLabel})`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-on-primary-fixed text-xs font-bold text-surface-container-lowest ring-2 ring-secondary-container"
                >
                  {userInitials}
                </div>
              </div>
            </div>
          </div>

          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: ORGANIC_EASE }}
            className="mx-auto flex w-full max-w-[1520px] flex-1 flex-col gap-5 rounded-b-[24px] p-4 sm:p-6"
          >
            {/* Clean Frameless Page Header (Subtitle Converted to Right Hover Tooltip Centered with Title) */}
            <header className="flex flex-col justify-between gap-4 px-1 pb-1 pt-1 lg:flex-row lg:items-center">
              <div className="flex min-w-0 items-center gap-2.5">
                <h1 className="truncate text-2xl font-extrabold tracking-tight text-on-primary-fixed sm:text-3xl">
                  {pageTitle}
                </h1>
                {pageSubtitle && (
                  <span className="group relative inline-flex shrink-0 items-center">
                    <button
                      type="button"
                      aria-label={`Thông tin chi tiết về ${pageTitle}`}
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-outline-variant/70 bg-surface-container-lowest text-[11px] font-bold text-on-surface-variant transition-colors hover:border-on-primary-fixed hover:text-on-primary-fixed focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
                    >
                      ?
                    </button>
                    <span
                      role="tooltip"
                      className="pointer-events-none invisible absolute left-1/2 top-full z-40 mt-2 w-72 -translate-x-1/2 rounded-xl bg-on-primary-fixed px-3.5 py-2.5 text-left text-xs font-normal leading-relaxed text-surface-container-lowest opacity-0 shadow-lg transition-opacity duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 sm:left-0 sm:w-80 sm:translate-x-0"
                    >
                      {pageSubtitle}
                    </span>
                  </span>
                )}
              </div>

              {headerRight && (
                <div className="flex flex-wrap items-center gap-2.5">{headerRight}</div>
              )}
            </header>

            {alertBanner}

            {children}
          </motion.main>
        </div>
      </div>
    </div>
  )
}
