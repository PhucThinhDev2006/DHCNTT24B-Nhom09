import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { LayoutDashboard, LogOut, Menu, ShoppingBag, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  getDashboardRouteForRole,
  getRoleDisplayLabel,
  useAuth,
} from '../../context/authContextStore'
import { useCart } from '../../context/cartContextStore'
import { HEADER_NAV_LINKS } from '../../data/homeData'
import { ORGANIC_EASE } from '../../lib/motion'
import { BrandLogo } from './BrandLogo'

export interface TopNavBarProps {
  readonly cartCount?: number
}

function MicroDotGridIcon({ className }: { readonly className?: string }) {
  return (
    <svg
      viewBox="0 0 14 14"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <circle cx="2" cy="2" r="1.2" />
      <circle cx="7" cy="2" r="1.2" />
      <circle cx="12" cy="2" r="1.2" />
      <circle cx="2" cy="7" r="1.2" />
      <circle cx="7" cy="7" r="1.2" />
      <circle cx="12" cy="7" r="1.2" />
      <circle cx="2" cy="12" r="1.2" />
      <circle cx="7" cy="12" r="1.2" />
      <circle cx="12" cy="12" r="1.2" />
    </svg>
  )
}

export function TopNavBar({ cartCount }: TopNavBarProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
  const { itemCount: contextCartCount } = useCart()
  const displayedCartCount = cartCount ?? contextCartCount
  const [isOpeningAuth, setIsOpeningAuth] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const navTimerRef = useRef<number | null>(null)

  const canUseCart = !isAuthenticated || user?.role.toLowerCase() === 'customer'

  useEffect(() => {
    return () => {
      if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!isMobileMenuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMobileMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isMobileMenuOpen])

  const handleLoginClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return
    }
    event.preventDefault()
    if (isOpeningAuth) return

    setIsMobileMenuOpen(false)
    setIsOpeningAuth(true)
    if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current)
    navTimerRef.current = window.setTimeout(() => {
      navigate('/auth', { state: { bookOpen: true } })
    }, 230)
  }

  const handleLogout = async () => {
    setIsMobileMenuOpen(false)
    await logout()
    if (
      pathname.startsWith('/cooperative') ||
      pathname.startsWith('/staff') ||
      pathname.startsWith('/admin') ||
      pathname.startsWith('/orders')
    ) {
      navigate('/')
    }
  }

  const handleAnchorNav = (event: MouseEvent<HTMLAnchorElement>, targetTo: string) => {
    setIsMobileMenuOpen(false)
    const hashId = targetTo.startsWith('/#') ? targetTo.slice(2) : null
    if (!hashId) return

    event.preventDefault()
    if (pathname === '/') {
      document.getElementById(hashId)?.scrollIntoView({
        behavior: 'smooth',
        block: hashId === 've-he-thong' ? 'center' : 'start',
      })
    } else {
      navigate(targetTo)
    }
  }

  const portalRoute = user
    ? user.role.toLowerCase() === 'customer'
      ? '/orders/mine'
      : getDashboardRouteForRole(user.role)
    : '/auth'

  return (
    <header className="relative z-30 w-full bg-surface/95 backdrop-blur-md">
      <nav
        aria-label="Điều hướng chính"
        className="mx-auto flex w-full max-w-[1536px] items-center justify-between gap-4 px-4 py-4 sm:px-8 lg:px-12"
      >
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-primary-nav"
            aria-label={isMobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-outline-variant/85 bg-surface-container-lowest text-on-primary-fixed transition-colors hover:border-on-primary-fixed focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary md:hidden"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
          <BrandLogo tone="light" showWordmark={false} />
        </div>

        <ul className="hidden items-center gap-2 md:flex">
          {HEADER_NAV_LINKS.map((link) => {
            const isActive =
              link.to === '/'
                ? pathname === '/'
                : link.to === '/#dac-san'
                  ? pathname.startsWith('/products')
                  : link.to.startsWith('/trace')
                    ? pathname.startsWith('/trace')
                    : pathname.startsWith(link.to)
            const isHashAnchor = link.to.startsWith('/#')
            const anchorHref = pathname === '/' ? link.to.slice(1) : link.to
            const linkClass = isActive
              ? 'inline-flex items-center justify-center rounded-full bg-secondary-container/75 px-5 py-2.5 text-[13px] font-semibold text-tertiary transition-colors duration-200 hover:bg-secondary-container focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary'
              : 'inline-flex items-center justify-center rounded-full bg-surface-container-low px-5 py-2.5 text-[13px] font-medium text-on-primary-fixed transition-colors duration-200 hover:bg-surface-container-high focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary'

            return (
              <li key={link.label}>
                {isHashAnchor ? (
                  <a
                    href={anchorHref}
                    onClick={(event) => handleAnchorNav(event, link.to)}
                    className={linkClass}
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    to={link.to}
                    aria-current={isActive ? 'page' : undefined}
                    className={linkClass}
                  >
                    {link.label}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {canUseCart && (
            <Link
              to="/cart"
              aria-label={isAuthenticated ? 'Giỏ hàng' : 'Giỏ hàng (cần đăng nhập khách hàng)'}
              title={isAuthenticated ? 'Giỏ hàng' : 'Đăng nhập tài khoản khách hàng để xem giỏ hàng'}
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-outline-variant/85 bg-surface-container-lowest text-on-primary-fixed transition-colors duration-200 hover:border-on-primary-fixed focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary active:scale-95"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.8} />
              {displayedCartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-tertiary text-[11px] font-bold text-white">
                  {displayedCartCount}
                </span>
              )}
            </Link>
          )}

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <Link
                to={portalRoute}
                title={`Mở trang ${getRoleDisplayLabel(user.role)}`}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-on-primary-fixed bg-surface-container-lowest px-4 text-xs font-bold text-on-primary-fixed transition-colors hover:bg-surface-container-low focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary sm:px-5"
              >
                {user.role.toLowerCase() === 'customer' ? (
                  <ShoppingBag className="h-3.5 w-3.5 text-tertiary" aria-hidden="true" />
                ) : (
                  <LayoutDashboard className="h-3.5 w-3.5 text-tertiary" aria-hidden="true" />
                )}
                <span className="max-w-[120px] truncate sm:max-w-[160px]">{user.displayName}</span>
                <span className="hidden rounded-full bg-secondary-container px-2 py-0.5 text-[10px] font-bold text-tertiary md:inline">
                  {getRoleDisplayLabel(user.role)}
                </span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  void handleLogout()
                }}
                aria-label="Đăng xuất"
                title="Đăng xuất"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-outline-variant/85 bg-surface-container-lowest text-on-primary-fixed transition-colors duration-200 hover:border-on-primary-fixed focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary active:scale-95"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              onClick={handleLoginClick}
              className="group inline-flex h-11 items-center justify-center gap-3 overflow-hidden rounded-full border border-on-primary-fixed bg-surface-container-lowest px-5 text-[13px] font-semibold text-on-primary-fixed transition-all duration-200 hover:bg-on-primary-fixed hover:text-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary active:scale-95"
            >
              <motion.span
                animate={isOpeningAuth ? { x: 14, opacity: 0 } : { x: 0, opacity: 1 }}
                transition={{ duration: 0.22, ease: ORGANIC_EASE }}
                className="inline-flex items-center gap-3"
              >
                <span>Đăng nhập</span>
                <MicroDotGridIcon className="h-3 w-3 opacity-65 transition-opacity group-hover:opacity-100" />
              </motion.span>
            </Link>
          )}
        </div>
      </nav>

      {/* Mobile Primary Navigation Drawer (< 768px) */}
      <AnimatePresence initial={false}>
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-primary-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: ORGANIC_EASE }}
            className="overflow-hidden border-t border-outline-variant/35 bg-surface/98 md:hidden"
          >
            <ul className="mx-auto flex w-full max-w-[1536px] flex-col gap-1.5 px-4 py-3 sm:px-8">
              {HEADER_NAV_LINKS.map((link) => {
                const isActive =
                  link.to === '/'
                    ? pathname === '/'
                    : link.to === '/#dac-san'
                      ? pathname.startsWith('/products')
                      : link.to.startsWith('/trace')
                        ? pathname.startsWith('/trace')
                        : pathname.startsWith(link.to)
                const isHashAnchor = link.to.startsWith('/#')
                const anchorHref = pathname === '/' ? link.to.slice(1) : link.to
                const itemClass = isActive
                  ? 'flex min-h-[44px] items-center rounded-full bg-secondary-container/75 px-4 py-2.5 text-sm font-semibold text-tertiary'
                  : 'flex min-h-[44px] items-center rounded-full bg-surface-container-low px-4 py-2.5 text-sm font-medium text-on-primary-fixed transition-colors hover:bg-surface-container-high'

                return (
                  <li key={link.label}>
                    {isHashAnchor ? (
                      <a
                        href={anchorHref}
                        onClick={(event) => handleAnchorNav(event, link.to)}
                        className={itemClass}
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        to={link.to}
                        onClick={() => setIsMobileMenuOpen(false)}
                        aria-current={isActive ? 'page' : undefined}
                        className={itemClass}
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Book-Cover Transition Cream Paper Veil */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpeningAuth && (
              <motion.div
                key="auth-book-veil"
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24, ease: ORGANIC_EASE }}
                className="pointer-events-none fixed inset-0 z-[999] bg-surface"
              />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </header>
  )
}
