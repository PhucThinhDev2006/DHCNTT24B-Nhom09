import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { ChevronRight, LayoutDashboard, LogOut, Menu, ShoppingBag, X } from 'lucide-react'
import { AnimatePresence, motion, useAnimationControls } from 'motion/react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  getDashboardRouteForRole,
  getRoleDisplayLabel,
  useAuth,
} from '../../context/authContextStore'
import { useCart } from '../../context/cartContextStore'
import { BRAND_LOGO_SLOT, HEADER_NAV_LINKS } from '../../data/homeData'
import { CART_IMPACT_EVENT } from '../../lib/cartFlyEvent'
import { ORGANIC_EASE } from '../../lib/motion'
import { BrandLogo } from './BrandLogo'

export interface TopNavBarProps {
  readonly cartCount?: number
  readonly variant?: 'default' | 'embedded' | 'hero-glass'
  readonly introRevealState?: 'hidden' | 'visible'
}

function NavLinkSvgIcon({
  to,
  className = 'h-3.5 w-3.5 shrink-0',
}: {
  readonly to: string
  readonly className?: string
}) {
  if (to === '/') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
      >
        <path d="M3 10.5L12 3l9 7.5" />
        <path d="M5.5 9.5V19a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V9.5" />
        <path d="M9.5 20.5v-6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6" />
      </svg>
    )
  }

  if (to === '/#dac-san' || to.startsWith('/products')) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
      >
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.75" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.75" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.75" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.75" />
      </svg>
    )
  }

  if (to.startsWith('/trace')) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
      >
        <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.2" />
        <rect x="14" y="3.5" width="6.5" height="6.5" rx="1.2" />
        <rect x="3.5" y="14" width="6.5" height="6.5" rx="1.2" />
        <rect x="14" y="14" width="2.4" height="2.4" rx="0.4" fill="currentColor" stroke="none" />
        <rect x="18.1" y="14" width="2.4" height="2.4" rx="0.4" fill="currentColor" stroke="none" />
        <rect x="14" y="18.1" width="2.4" height="2.4" rx="0.4" fill="currentColor" stroke="none" />
        <rect x="18.1" y="18.1" width="2.4" height="2.4" rx="0.4" fill="currentColor" stroke="none" />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5" />
      <circle cx="12" cy="8" r="0.95" fill="currentColor" stroke="none" />
    </svg>
  )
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

export function TopNavBar({
  cartCount,
  variant = 'default',
  introRevealState = 'visible',
}: TopNavBarProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
  const { itemCount: contextCartCount } = useCart()
  const displayedCartCount = cartCount ?? contextCartCount
  const [isOpeningAuth, setIsOpeningAuth] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState<boolean>(
    () => typeof window !== 'undefined' && window.scrollY > 120,
  )
  const [isDockExpanded, setIsDockExpanded] = useState(false)
  const [dockExpandedWidth, setDockExpandedWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? Math.min(1160, Math.max(296, window.innerWidth - 32)) : 1120,
  )
  const [cartImpactPulse, setCartImpactPulse] = useState(0)
  const cartDipControls = useAnimationControls()
  const navTimerRef = useRef<number | null>(null)
  const dockRef = useRef<HTMLDivElement | null>(null)

  const canUseCart = !isAuthenticated || user?.role.toLowerCase() === 'customer'

  useEffect(() => {
    const handleCartImpact = () => {
      setCartImpactPulse((prev) => prev + 1)
    }
    window.addEventListener(CART_IMPACT_EVENT, handleCartImpact)
    return () => window.removeEventListener(CART_IMPACT_EVENT, handleCartImpact)
  }, [])

  useEffect(() => {
    if (cartImpactPulse === 0) return
    void cartDipControls.start({
      scale: [1, 0.84, 1.05, 1],
      transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1] },
    })
  }, [cartDipControls, cartImpactPulse])

  useEffect(() => {
    if (variant === 'embedded') return
    const handleScroll = () => {
      const next = window.scrollY > 120
      setIsScrolled((prev) => (prev === next ? prev : next))
      if (!next) {
        setIsDockExpanded(false)
      }
    }
    const handleResize = () => {
      setDockExpandedWidth(Math.min(1160, Math.max(296, window.innerWidth - 32)))
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleResize, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)
    }
  }, [variant])

  useEffect(() => {
    if (!isDockExpanded) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsDockExpanded(false)
    }
    const handlePointerDown = (event: MouseEvent | globalThis.MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(event.target as Node)) {
        setIsDockExpanded(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('mousedown', handlePointerDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('mousedown', handlePointerDown)
    }
  }, [isDockExpanded])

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
    setIsDockExpanded(false)
    setIsOpeningAuth(true)
    if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current)
    navTimerRef.current = window.setTimeout(() => {
      navigate('/auth', { state: { bookOpen: true } })
    }, 230)
  }

  const handleLogout = async () => {
    setIsMobileMenuOpen(false)
    setIsDockExpanded(false)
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
    setIsDockExpanded(false)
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

  const renderBookVeil = () =>
    typeof document !== 'undefined' &&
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
    )

  const isNavLinkActive = (linkTo: string) =>
    linkTo === '/'
      ? pathname === '/'
      : linkTo === '/#dac-san'
        ? pathname.startsWith('/products')
        : linkTo.startsWith('/trace')
          ? pathname.startsWith('/trace')
          : pathname.startsWith(linkTo)

  const renderCartImpactOverlay = (roundedClass: string) =>
    cartImpactPulse > 0 ? (
      <motion.span
        key={`cart-ripple-${cartImpactPulse}`}
        aria-hidden="true"
        initial={{ scale: 0.96, opacity: 0.65 }}
        animate={{ scale: 2.35, opacity: 0 }}
        transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
        className={`pointer-events-none absolute inset-0 border-2 border-[#111C13] bg-[#111C13]/14 ${roundedClass}`}
      />
    ) : null

  const renderFloatingLiquidDock = () => (
    <AnimatePresence>
      {isScrolled && (
        <div
          ref={dockRef}
          className="pointer-events-none fixed inset-x-0 top-0 z-40 mx-auto max-w-[1380px] px-4 pt-4 sm:px-8 lg:px-12"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.24, ease: ORGANIC_EASE }}
            className="pointer-events-auto inline-flex max-w-full flex-col items-start"
          >
            <motion.div
              initial={false}
              animate={{ width: isDockExpanded ? dockExpandedWidth : 74 }}
              transition={{ duration: 0.38, ease: ORGANIC_EASE }}
              className="relative flex h-[54px] max-w-[calc(100vw-2rem)] items-center overflow-hidden rounded-2xl border border-white/85 bg-white/78 p-1.5 shadow-[0_14px_38px_-10px_rgba(16,32,16,0.22),0_2px_8px_rgba(16,32,16,0.06),inset_0_1px_0_rgba(255,255,255,0.92)] backdrop-blur-2xl backdrop-saturate-[180%] transition-[border-color,background-color] duration-200 hover:border-[#1E2D1E]/25"
            >
              {/* Highlighted Clickable Logo Trigger */}
              <button
                type="button"
                onClick={() => setIsDockExpanded((prev) => !prev)}
                aria-expanded={isDockExpanded}
                aria-controls="liquid-glass-nav-tray"
                aria-label={
                  isDockExpanded ? 'Thu gọn thanh điều hướng' : 'Mở thanh điều hướng AgriTrace'
                }
                title={isDockExpanded ? 'Thu gọn menu' : 'Mở menu điều hướng'}
                className="group relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
              >
                <motion.span
                  data-cart-target={!isDockExpanded ? 'dock-collapsed' : undefined}
                  animate={cartDipControls}
                  className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-white shadow-[0_2px_8px_rgba(16,32,16,0.1)] ring-1 ring-[#1E2D1E]/10 transition-transform duration-200 group-hover:scale-[1.03]"
                >
                  {!isDockExpanded && renderCartImpactOverlay('rounded-[11px]')}
                  {BRAND_LOGO_SLOT.src && (
                    <img
                      src={BRAND_LOGO_SLOT.src}
                      alt="Logo AgriTrace"
                      className="h-7 w-auto object-contain"
                    />
                  )}
                  {!isDockExpanded && canUseCart && displayedCartCount > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#1E2D1E] px-1 text-[10px] font-extrabold text-[#CEF244]">
                      {displayedCartCount}
                    </span>
                  )}
                </motion.span>

                <motion.span
                  initial={false}
                  animate={{
                    width: isDockExpanded ? 0 : 18,
                    opacity: isDockExpanded ? 0 : 1,
                  }}
                  transition={{ duration: 0.22, ease: ORGANIC_EASE }}
                  className="flex items-center overflow-hidden text-[#1E2D1E]/70 transition-colors group-hover:text-[#1E2D1E]"
                >
                  <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </motion.span>
              </button>

              {/* Expanded Liquid Glass Content — Fixed Inner Width Prevents Wrapping/Jitter During Slide */}
              <motion.div
                id="liquid-glass-nav-tray"
                aria-hidden={!isDockExpanded}
                initial={false}
                animate={{
                  opacity: isDockExpanded ? 1 : 0,
                  x: isDockExpanded ? 0 : -14,
                }}
                transition={{
                  duration: isDockExpanded ? 0.28 : 0.16,
                  delay: isDockExpanded ? 0.08 : 0,
                  ease: ORGANIC_EASE,
                }}
                style={{ width: Math.max(220, dockExpandedWidth - 64) }}
                className={`flex shrink-0 items-center justify-between gap-3 pl-2.5 pr-1 ${
                  isDockExpanded ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <Link
                  to="/"
                  tabIndex={isDockExpanded ? 0 : -1}
                  onClick={() => setIsDockExpanded(false)}
                  className="shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-[#142614] transition-opacity hover:opacity-80 sm:text-lg"
                >
                  AgriTrace OCOP
                </Link>

                {/* Desktop Nav Links */}
                <ul className="hidden items-center gap-1 md:flex">
                  {HEADER_NAV_LINKS.map((link) => {
                    const isActive = isNavLinkActive(link.to)
                    const isHashAnchor = link.to.startsWith('/#')
                    const anchorHref = pathname === '/' ? link.to.slice(1) : link.to
                    const linkClass = isActive
                      ? 'inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#1E2D1E] px-4 py-1.5 text-[13px] font-semibold text-white shadow-xs transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]'
                      : 'inline-flex cursor-pointer items-center whitespace-nowrap rounded-xl px-3.5 py-1.5 text-[13px] font-medium text-[#2A382A] transition-colors duration-200 hover:bg-[#1E2D1E]/8 hover:text-[#142614] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]'

                    return (
                      <li key={`dock-${link.label}`}>
                        {isHashAnchor ? (
                          <a
                            href={anchorHref}
                            tabIndex={isDockExpanded ? 0 : -1}
                            onClick={(event) => handleAnchorNav(event, link.to)}
                            className={linkClass}
                          >
                            {isActive && (
                              <NavLinkSvgIcon
                                to={link.to}
                                className="h-3.5 w-3.5 shrink-0 text-[#CEF244]"
                              />
                            )}
                            <span>{link.label}</span>
                          </a>
                        ) : (
                          <Link
                            to={link.to}
                            tabIndex={isDockExpanded ? 0 : -1}
                            onClick={() => setIsDockExpanded(false)}
                            aria-current={isActive ? 'page' : undefined}
                            className={linkClass}
                          >
                            {isActive && (
                              <NavLinkSvgIcon
                                to={link.to}
                                className="h-3.5 w-3.5 shrink-0 text-[#CEF244]"
                              />
                            )}
                            <span>{link.label}</span>
                          </Link>
                        )}
                      </li>
                    )
                  })}
                </ul>

                {/* Right Actions: Cart + Login/Portal + Collapse Button */}
                <div className="flex shrink-0 items-center gap-2">
                  {canUseCart && (
                    <motion.div
                      data-cart-target={isDockExpanded ? 'dock-cart' : undefined}
                      animate={cartDipControls}
                      className="relative inline-flex"
                    >
                      {isDockExpanded && renderCartImpactOverlay('rounded-xl')}
                      <Link
                        to="/cart"
                        tabIndex={isDockExpanded ? 0 : -1}
                        onClick={() => setIsDockExpanded(false)}
                        aria-label={
                          isAuthenticated ? 'Giỏ hàng' : 'Giỏ hàng (cần đăng nhập khách hàng)'
                        }
                        className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#1E2D1E]/18 bg-white/85 text-[#142614] transition-colors duration-200 hover:border-[#1E2D1E] hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
                      >
                        <ShoppingBag className="h-4 w-4" strokeWidth={1.8} />
                        {displayedCartCount > 0 && (
                          <span className="absolute -right-1 -top-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#1E2D1E] px-1 text-[10px] font-extrabold text-white">
                            {displayedCartCount}
                          </span>
                        )}
                      </Link>
                    </motion.div>
                  )}

                  {isAuthenticated && user ? (
                    <div className="flex items-center gap-1.5">
                      <Link
                        to={portalRoute}
                        tabIndex={isDockExpanded ? 0 : -1}
                        onClick={() => setIsDockExpanded(false)}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#1E2D1E]/18 bg-white/90 px-3.5 text-xs font-bold text-[#142614] transition-colors hover:border-[#1E2D1E] hover:bg-white"
                      >
                        <span className="max-w-[96px] truncate sm:max-w-[130px]">
                          {user.displayName}
                        </span>
                        <span className="hidden rounded-lg bg-[#1E2D1E] px-2 py-0.5 text-[10px] font-bold text-white sm:inline">
                          {getRoleDisplayLabel(user.role)}
                        </span>
                      </Link>

                      <button
                        type="button"
                        tabIndex={isDockExpanded ? 0 : -1}
                        onClick={() => {
                          void handleLogout()
                        }}
                        aria-label="Đăng xuất"
                        title="Đăng xuất"
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#1E2D1E]/18 bg-white/85 text-[#142614] transition-colors hover:border-[#1E2D1E] hover:bg-white"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <Link
                      to="/auth"
                      tabIndex={isDockExpanded ? 0 : -1}
                      onClick={handleLoginClick}
                      className="inline-flex h-9 cursor-pointer items-center justify-center whitespace-nowrap rounded-xl bg-[#1E2D1E] px-4 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#2C422B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] sm:px-5 sm:text-[13px]"
                    >
                      Đăng nhập
                    </Link>
                  )}

                  <button
                    type="button"
                    tabIndex={isDockExpanded ? 0 : -1}
                    onClick={() => setIsDockExpanded(false)}
                    aria-label="Đóng thanh điều hướng"
                    title="Thu gọn"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#1E2D1E]/15 bg-white/75 text-[#2A382A] transition-colors hover:border-[#1E2D1E] hover:bg-white hover:text-[#142614] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            </motion.div>

            {/* Mobile Liquid Glass Link List Underneath Expanded Bar (< 768px) */}
            <AnimatePresence initial={false}>
              {isDockExpanded && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: ORGANIC_EASE }}
                  className="mt-2 w-[min(320px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-white/80 bg-white/82 p-2 shadow-[0_18px_42px_-12px_rgba(16,32,16,0.22)] backdrop-blur-2xl backdrop-saturate-[180%] md:hidden"
                >
                  <ul className="flex flex-col gap-1">
                    {HEADER_NAV_LINKS.map((link) => {
                      const isActive = isNavLinkActive(link.to)
                      const isHashAnchor = link.to.startsWith('/#')
                      const anchorHref = pathname === '/' ? link.to.slice(1) : link.to
                      const itemClass = isActive
                        ? 'flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#1E2D1E] px-4 py-2 text-sm font-bold text-white'
                        : 'flex min-h-[44px] cursor-pointer items-center rounded-xl px-4 py-2 text-sm font-medium text-[#2A382A] transition-colors hover:bg-[#1E2D1E]/8 hover:text-[#142614]'

                      return (
                        <li key={`dock-mobile-${link.label}`}>
                          {isHashAnchor ? (
                            <a
                              href={anchorHref}
                              onClick={(event) => handleAnchorNav(event, link.to)}
                              className={itemClass}
                            >
                              {isActive && (
                                <NavLinkSvgIcon
                                  to={link.to}
                                  className="h-4 w-4 shrink-0 text-[#CEF244]"
                                />
                              )}
                              <span>{link.label}</span>
                            </a>
                          ) : (
                            <Link
                              to={link.to}
                              onClick={() => setIsDockExpanded(false)}
                              aria-current={isActive ? 'page' : undefined}
                              className={itemClass}
                            >
                              {isActive && (
                                <NavLinkSvgIcon
                                  to={link.to}
                                  className="h-4 w-4 shrink-0 text-[#CEF244]"
                                />
                              )}
                              <span>{link.label}</span>
                            </Link>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )

  if (variant === 'hero-glass') {
    const showTopHeroItems = !isScrolled && introRevealState === 'visible'

    return (
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 w-full">
        {/* LAYER A: Top-of-Hero Navbar (Right-to-Left Staggered Fade Out on Scroll) */}
        <nav
          aria-label="Điều hướng chính"
          aria-hidden={isScrolled}
          className={`mx-auto flex w-full max-w-[1380px] items-center justify-between gap-4 px-5 pt-5 sm:px-8 sm:pt-6 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-12 ${
            isScrolled ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          {/* Left: White Logo Badge + Wordmark (fades last in R->L wave) */}
          <div className="flex items-center gap-2.5 md:justify-self-start">
            <motion.button
              type="button"
              initial={false}
              animate={showTopHeroItems ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
              transition={{ duration: 0.24, delay: isScrolled ? 0.14 : 0.12, ease: ORGANIC_EASE }}
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-primary-nav"
              aria-label={isMobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
              className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md transition-colors duration-200 hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white md:hidden ${
                isScrolled ? 'pointer-events-none' : ''
              }`}
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </motion.button>

            <Link
              to="/"
              tabIndex={isScrolled ? -1 : 0}
              aria-label="AgriTrace OCOP - Trang chủ"
              className="inline-flex cursor-pointer items-center gap-3 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span
                data-hero-logo-anchor="true"
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-white shadow-sm transition-opacity duration-200 ${
                  isScrolled ? 'opacity-0' : 'opacity-100'
                }`}
              >
                {BRAND_LOGO_SLOT.src && (
                  <img
                    src={BRAND_LOGO_SLOT.src}
                    alt="Logo AgriTrace"
                    className="h-8 w-auto object-contain"
                  />
                )}
              </span>
              <motion.span
                initial={false}
                animate={showTopHeroItems ? { opacity: 1, x: 0 } : { opacity: 0, x: -14 }}
                transition={{
                  duration: 0.26,
                  delay: isScrolled ? 0.14 : 0.16,
                  ease: ORGANIC_EASE,
                }}
                className="text-xl font-bold tracking-tight text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.22)]"
              >
                AgriTrace OCOP
              </motion.span>
            </Link>
          </div>

          {/* Center: Frosted Glass Pill Nav (fades 2nd in R->L wave) */}
          <motion.ul
            initial={false}
            animate={
              showTopHeroItems
                ? { opacity: 1, x: 0, y: 0 }
                : isScrolled
                  ? { opacity: 0, x: -22, y: 0 }
                  : { opacity: 0, x: 0, y: -10 }
            }
            transition={{
              duration: 0.26,
              delay: isScrolled ? 0.07 : 0.22,
              ease: ORGANIC_EASE,
            }}
            className="hidden items-center gap-1 rounded-full border border-white/25 bg-black/18 p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.12)] backdrop-blur-md md:flex md:justify-self-center"
          >
            {HEADER_NAV_LINKS.map((link) => {
              const isActive = isNavLinkActive(link.to)
              const isHashAnchor = link.to.startsWith('/#')
              const anchorHref = pathname === '/' ? link.to.slice(1) : link.to
              const linkClass = isActive
                ? 'inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-[13px] font-semibold text-[#142614] shadow-xs transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CEF244]'
                : 'inline-flex cursor-pointer items-center rounded-full px-4 py-1.5 text-[13px] font-medium text-white/90 transition-colors duration-200 hover:bg-white/15 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white'

              return (
                <li key={link.label}>
                  {isHashAnchor ? (
                    <a
                      href={anchorHref}
                      tabIndex={isScrolled ? -1 : 0}
                      onClick={(event) => handleAnchorNav(event, link.to)}
                      className={linkClass}
                    >
                      {isActive && (
                        <NavLinkSvgIcon
                          to={link.to}
                          className="h-3.5 w-3.5 shrink-0 text-[#1B431E]"
                        />
                      )}
                      <span>{link.label}</span>
                    </a>
                  ) : (
                    <Link
                      to={link.to}
                      tabIndex={isScrolled ? -1 : 0}
                      aria-current={isActive ? 'page' : undefined}
                      className={linkClass}
                    >
                      {isActive && (
                        <NavLinkSvgIcon
                          to={link.to}
                          className="h-3.5 w-3.5 shrink-0 text-[#1B431E]"
                        />
                      )}
                      <span>{link.label}</span>
                    </Link>
                  )}
                </li>
              )
            })}
          </motion.ul>

          {/* Right: Cart & Login Pill (fades 1st in R->L wave) */}
          <motion.div
            initial={false}
            animate={
              showTopHeroItems
                ? { opacity: 1, x: 0, y: 0 }
                : isScrolled
                  ? { opacity: 0, x: -24, y: 0 }
                  : { opacity: 0, x: 0, y: -10 }
            }
            transition={{
              duration: 0.24,
              delay: isScrolled ? 0 : 0.3,
              ease: ORGANIC_EASE,
            }}
            className="flex items-center gap-2.5 md:justify-self-end"
          >
            {canUseCart && (
              <motion.div
                data-cart-target={!isScrolled ? 'primary' : undefined}
                animate={cartDipControls}
                className="relative inline-flex"
              >
                {!isScrolled && renderCartImpactOverlay('rounded-full')}
                <Link
                  to="/cart"
                  tabIndex={isScrolled ? -1 : 0}
                  aria-label={isAuthenticated ? 'Giỏ hàng' : 'Giỏ hàng (cần đăng nhập khách hàng)'}
                  title={
                    isAuthenticated ? 'Giỏ hàng' : 'Đăng nhập tài khoản khách hàng để xem giỏ hàng'
                  }
                  className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/18 text-white backdrop-blur-md transition-colors duration-200 hover:border-white/60 hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <ShoppingBag className="h-[17px] w-[17px]" strokeWidth={1.8} />
                  {displayedCartCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#CEF244] text-[11px] font-extrabold text-[#142614]">
                      {displayedCartCount}
                    </span>
                  )}
                </Link>
              </motion.div>
            )}

            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <Link
                  to={portalRoute}
                  tabIndex={isScrolled ? -1 : 0}
                  title={`Mở trang ${getRoleDisplayLabel(user.role)}`}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-xs font-bold text-[#142614] shadow-sm transition-colors duration-200 hover:bg-[#F3F7EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {user.role.toLowerCase() === 'customer' ? (
                    <ShoppingBag className="h-3.5 w-3.5 text-[#142614]" aria-hidden="true" />
                  ) : (
                    <LayoutDashboard className="h-3.5 w-3.5 text-[#142614]" aria-hidden="true" />
                  )}
                  <span className="max-w-[110px] truncate sm:max-w-[150px]">
                    {user.displayName}
                  </span>
                  <span className="hidden rounded-full bg-[#1E2D1E] px-2 py-0.5 text-[10px] font-bold text-white sm:inline">
                    {getRoleDisplayLabel(user.role)}
                  </span>
                </Link>

                <button
                  type="button"
                  tabIndex={isScrolled ? -1 : 0}
                  onClick={() => {
                    void handleLogout()
                  }}
                  aria-label="Đăng xuất"
                  title="Đăng xuất"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/18 text-white backdrop-blur-md transition-colors duration-200 hover:border-white/60 hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                tabIndex={isScrolled ? -1 : 0}
                onClick={handleLoginClick}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full bg-white px-5 text-[13px] font-semibold text-[#142614] shadow-sm transition-colors duration-200 hover:bg-[#F2F7EA] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CEF244]"
              >
                Đăng nhập
              </Link>
            )}
          </motion.div>
        </nav>

        {/* LAYER B: Scrolled Highlighted Floating Logo -> Click to Unfold Liquid Glass Bar */}
        {renderFloatingLiquidDock()}

        {/* Mobile Top-of-Hero Glass Drawer (< 768px when NOT scrolled) */}
        {!isScrolled && isMobileMenuOpen && (
          <div
            id="mobile-primary-nav"
            className="pointer-events-auto mx-5 mt-3 overflow-hidden rounded-2xl border border-white/25 bg-[#122416]/90 p-2.5 shadow-xl backdrop-blur-xl sm:mx-8 md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {HEADER_NAV_LINKS.map((link) => {
                const isActive = isNavLinkActive(link.to)
                const isHashAnchor = link.to.startsWith('/#')
                const anchorHref = pathname === '/' ? link.to.slice(1) : link.to
                const itemClass = isActive
                  ? 'flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#142614]'
                  : 'flex min-h-[44px] cursor-pointer items-center rounded-xl px-4 py-2.5 text-sm font-medium text-white/90 transition-colors hover:bg-white/12 hover:text-white'

                return (
                  <li key={link.label}>
                    {isHashAnchor ? (
                      <a
                        href={anchorHref}
                        onClick={(event) => handleAnchorNav(event, link.to)}
                        className={itemClass}
                      >
                        {isActive && (
                          <NavLinkSvgIcon
                            to={link.to}
                            className="h-4 w-4 shrink-0 text-[#1B431E]"
                          />
                        )}
                        <span>{link.label}</span>
                      </a>
                    ) : (
                      <Link
                        to={link.to}
                        onClick={() => setIsMobileMenuOpen(false)}
                        aria-current={isActive ? 'page' : undefined}
                        className={itemClass}
                      >
                        {isActive && (
                          <NavLinkSvgIcon
                            to={link.to}
                            className="h-4 w-4 shrink-0 text-[#1B431E]"
                          />
                        )}
                        <span>{link.label}</span>
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {renderBookVeil()}
      </header>
    )
  }

  if (variant === 'embedded') {
    return (
      <header className="relative z-30 w-full">
        {/* Desktop Embedded Navigation Row with Sculpted White Logo Tab */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden h-[58px] w-full grid-cols-[1fr_auto_1fr] items-center md:grid"
        >
          {/* Left: Sculpted White Tab Connected Seamlessly to Hero Card */}
          <div className="flex h-full items-stretch justify-self-start">
            <div className="flex h-full w-[150px] items-center rounded-tl-[22px] bg-white pl-7 pr-4 lg:w-[225px] lg:pl-10 xl:w-[250px]">
              <BrandLogo tone="light" showWordmark={false} />
            </div>
            <svg
              width="58"
              height="58"
              viewBox="0 0 58 58"
              fill="none"
              aria-hidden="true"
              className="-ml-px block h-[58px] w-[58px] shrink-0"
            >
              <path
                d="M 0,0 L 8,0 C 20,0 25,8 31,22 L 39,40 C 44,51 49,58 58,58 L 0,58 Z"
                fill="#FFFFFF"
              />
            </svg>
          </div>

          {/* Center: Clean Minimal Navigation Links on Dark Forest Channel */}
          <ul className="flex items-center justify-center gap-8 justify-self-center lg:gap-11">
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
                ? 'relative pb-1 text-[13px] font-semibold tracking-wide text-white after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:rounded-full after:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-sm'
                : 'pb-1 text-[13px] font-medium tracking-wide text-white/75 transition-colors duration-200 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-sm'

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

          {/* Right: Cart & Signature White Pill CTA with Dark 9-Dot Badge */}
          <div className="flex items-center gap-2.5 pr-1 justify-self-end">
            {canUseCart && (
              <Link
                to="/cart"
                aria-label={isAuthenticated ? 'Giỏ hàng' : 'Giỏ hàng (cần đăng nhập khách hàng)'}
                title={
                  isAuthenticated ? 'Giỏ hàng' : 'Đăng nhập tài khoản khách hàng để xem giỏ hàng'
                }
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors duration-200 hover:border-white/60 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white active:scale-95"
              >
                <ShoppingBag className="h-[17px] w-[17px]" strokeWidth={1.8} />
                {displayedCartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-[#1E2D1E]">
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
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-white pl-3.5 pr-2 text-xs font-bold text-[#1E2D1E] transition-colors hover:bg-white/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {user.role.toLowerCase() === 'customer' ? (
                    <ShoppingBag className="h-3.5 w-3.5 text-[#1E2D1E]" aria-hidden="true" />
                  ) : (
                    <LayoutDashboard className="h-3.5 w-3.5 text-[#1E2D1E]" aria-hidden="true" />
                  )}
                  <span className="max-w-[110px] truncate lg:max-w-[145px]">
                    {user.displayName}
                  </span>
                  <span className="rounded-full bg-[#1E2D1E] px-2 py-0.5 text-[10px] font-bold text-white">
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
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:border-white/60 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white active:scale-95"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                onClick={handleLoginClick}
                className="group inline-flex h-10 items-center gap-2.5 rounded-full bg-white pl-4 pr-1.5 text-[12px] font-bold uppercase tracking-wider text-[#1E2D1E] transition-all duration-200 hover:bg-white/92 focus:outline-none focus-visible:ring-2 focus-visible:ring-white active:scale-95"
              >
                <motion.span
                  animate={isOpeningAuth ? { x: 10, opacity: 0 } : { x: 0, opacity: 1 }}
                  transition={{ duration: 0.22, ease: ORGANIC_EASE }}
                  className="inline-flex items-center gap-2.5"
                >
                  <span>Đăng nhập</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1E2D1E] text-white transition-transform duration-200 group-hover:scale-105">
                    <MicroDotGridIcon className="h-3 w-3" />
                  </span>
                </motion.span>
              </Link>
            )}
          </div>
        </nav>

        {/* Mobile Embedded Top Bar (< 768px) */}
        <nav
          aria-label="Điều hướng di động"
          className="flex items-center justify-between gap-3 px-1 pb-3 pt-1 md:hidden"
        >
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-primary-nav"
              aria-label={isMobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
            <BrandLogo tone="dark" showWordmark={false} />
          </div>

          <div className="flex items-center gap-2">
            {canUseCart && (
              <Link
                to="/cart"
                aria-label={isAuthenticated ? 'Giỏ hàng' : 'Giỏ hàng (cần đăng nhập khách hàng)'}
                className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white"
              >
                <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.8} />
                {displayedCartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-[#1E2D1E]">
                    {displayedCartCount}
                  </span>
                )}
              </Link>
            )}

            {isAuthenticated && user ? (
              <Link
                to={portalRoute}
                className="inline-flex h-11 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-bold text-[#1E2D1E]"
              >
                <span className="max-w-[96px] truncate">{user.displayName}</span>
              </Link>
            ) : (
              <Link
                to="/auth"
                onClick={handleLoginClick}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white pl-3.5 pr-1.5 text-xs font-bold uppercase tracking-wide text-[#1E2D1E]"
              >
                <span>Đăng nhập</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1E2D1E] text-white">
                  <MicroDotGridIcon className="h-3 w-3" />
                </span>
              </Link>
            )}
          </div>
        </nav>

        {/* Mobile Embedded Drawer */}
        <AnimatePresence initial={false}>
          {isMobileMenuOpen && (
            <motion.div
              id="mobile-primary-nav"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: ORGANIC_EASE }}
              className="mb-3 overflow-hidden rounded-2xl border border-white/15 bg-[#172417] md:hidden"
            >
              <ul className="flex flex-col gap-1 p-2.5">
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
                    ? 'flex min-h-[44px] items-center rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#1E2D1E]'
                    : 'flex min-h-[44px] items-center rounded-xl px-4 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white'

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

        {renderBookVeil()}
      </header>
    )
  }

  return (
    <header className="relative z-40 w-full bg-transparent">
      {/* LAYER A: Standard Top Navbar Matching Home Page Blueprint (Light-Surface Calibrated) */}
      <nav
        aria-label="Điều hướng chính"
        aria-hidden={isScrolled}
        className={`mx-auto flex w-full max-w-[1380px] items-center justify-between gap-4 px-5 py-5 sm:px-8 sm:py-6 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-12 ${
          isScrolled ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
      >
        {/* Left: Mobile Trigger + White Logo Badge + AgriTrace OCOP Wordmark */}
        <div className="flex items-center gap-2.5 md:justify-self-start">
          <motion.button
            type="button"
            initial={false}
            animate={!isScrolled ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
            transition={{ duration: 0.24, delay: isScrolled ? 0.14 : 0, ease: ORGANIC_EASE }}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-primary-nav"
            aria-label={isMobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#1E2D1E]/18 bg-white/90 text-[#142614] shadow-xs backdrop-blur-md transition-colors duration-200 hover:border-[#1E2D1E] hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] md:hidden"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </motion.button>

          <Link
            to="/"
            tabIndex={isScrolled ? -1 : 0}
            aria-label="AgriTrace OCOP - Trang chủ"
            className="inline-flex cursor-pointer items-center gap-3 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
          >
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-white shadow-sm ring-1 ring-[#1E2D1E]/10 transition-opacity duration-200 ${
                isScrolled ? 'opacity-0' : 'opacity-100'
              }`}
            >
              {BRAND_LOGO_SLOT.src && (
                <img
                  src={BRAND_LOGO_SLOT.src}
                  alt="Logo AgriTrace"
                  className="h-8 w-auto object-contain"
                />
              )}
            </span>
            <motion.span
              initial={false}
              animate={!isScrolled ? { opacity: 1, x: 0 } : { opacity: 0, x: -14 }}
              transition={{ duration: 0.26, delay: isScrolled ? 0.14 : 0, ease: ORGANIC_EASE }}
              className="text-xl font-bold tracking-tight text-[#142614]"
            >
              AgriTrace OCOP
            </motion.span>
          </Link>
        </div>

        {/* Center: Unified Frosted Pill Nav Tray */}
        <motion.ul
          initial={false}
          animate={!isScrolled ? { opacity: 1, x: 0 } : { opacity: 0, x: -22 }}
          transition={{ duration: 0.26, delay: isScrolled ? 0.07 : 0, ease: ORGANIC_EASE }}
          className="hidden items-center gap-1 rounded-full border border-[#1E2D1E]/12 bg-white/85 p-1.5 shadow-[0_8px_24px_rgba(16,32,16,0.06)] backdrop-blur-md md:flex md:justify-self-center"
        >
          {HEADER_NAV_LINKS.map((link) => {
            const isActive = isNavLinkActive(link.to)
            const isHashAnchor = link.to.startsWith('/#')
            const anchorHref = pathname === '/' ? link.to.slice(1) : link.to
            const linkClass = isActive
              ? 'inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#1E2D1E] px-4 py-1.5 text-[13px] font-semibold text-white shadow-xs transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]'
              : 'inline-flex cursor-pointer items-center rounded-full px-4 py-1.5 text-[13px] font-medium text-[#2A382A] transition-colors duration-200 hover:bg-[#1E2D1E]/8 hover:text-[#142614] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]'

            return (
              <li key={link.label}>
                {isHashAnchor ? (
                  <a
                    href={anchorHref}
                    tabIndex={isScrolled ? -1 : 0}
                    onClick={(event) => handleAnchorNav(event, link.to)}
                    className={linkClass}
                  >
                    {isActive && (
                      <NavLinkSvgIcon
                        to={link.to}
                        className="h-3.5 w-3.5 shrink-0 text-[#CEF244]"
                      />
                    )}
                    <span>{link.label}</span>
                  </a>
                ) : (
                  <Link
                    to={link.to}
                    tabIndex={isScrolled ? -1 : 0}
                    aria-current={isActive ? 'page' : undefined}
                    className={linkClass}
                  >
                    {isActive && (
                      <NavLinkSvgIcon
                        to={link.to}
                        className="h-3.5 w-3.5 shrink-0 text-[#CEF244]"
                      />
                    )}
                    <span>{link.label}</span>
                  </Link>
                )}
              </li>
            )
          })}
        </motion.ul>

        {/* Right: Cart Circle + Login / Portal Pill */}
        <motion.div
          initial={false}
          animate={!isScrolled ? { opacity: 1, x: 0 } : { opacity: 0, x: -24 }}
          transition={{ duration: 0.24, delay: 0, ease: ORGANIC_EASE }}
          className="flex items-center gap-2.5 md:justify-self-end"
        >
          {canUseCart && (
            <motion.div
              data-cart-target={!isScrolled ? 'primary' : undefined}
              animate={cartDipControls}
              className="relative inline-flex"
            >
              {!isScrolled && renderCartImpactOverlay('rounded-full')}
              <Link
                to="/cart"
                tabIndex={isScrolled ? -1 : 0}
                aria-label={isAuthenticated ? 'Giỏ hàng' : 'Giỏ hàng (cần đăng nhập khách hàng)'}
                title={
                  isAuthenticated ? 'Giỏ hàng' : 'Đăng nhập tài khoản khách hàng để xem giỏ hàng'
                }
                className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#1E2D1E]/16 bg-white/90 text-[#142614] shadow-xs backdrop-blur-md transition-colors duration-200 hover:border-[#1E2D1E] hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
              >
                <ShoppingBag className="h-[17px] w-[17px]" strokeWidth={1.8} />
                {displayedCartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#1E2D1E] text-[11px] font-extrabold text-[#CEF244]">
                    {displayedCartCount}
                  </span>
                )}
              </Link>
            </motion.div>
          )}

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <Link
                to={portalRoute}
                tabIndex={isScrolled ? -1 : 0}
                title={`Mở trang ${getRoleDisplayLabel(user.role)}`}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#1E2D1E]/16 bg-white px-4 text-xs font-bold text-[#142614] shadow-xs transition-colors duration-200 hover:border-[#1E2D1E] hover:bg-[#F3F7EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
              >
                {user.role.toLowerCase() === 'customer' ? (
                  <ShoppingBag className="h-3.5 w-3.5 text-[#142614]" aria-hidden="true" />
                ) : (
                  <LayoutDashboard className="h-3.5 w-3.5 text-[#142614]" aria-hidden="true" />
                )}
                <span className="max-w-[110px] truncate sm:max-w-[150px]">{user.displayName}</span>
                <span className="hidden rounded-full bg-[#1E2D1E] px-2 py-0.5 text-[10px] font-bold text-white sm:inline">
                  {getRoleDisplayLabel(user.role)}
                </span>
              </Link>

              <button
                type="button"
                tabIndex={isScrolled ? -1 : 0}
                onClick={() => {
                  void handleLogout()
                }}
                aria-label="Đăng xuất"
                title="Đăng xuất"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#1E2D1E]/16 bg-white/90 text-[#142614] shadow-xs transition-colors duration-200 hover:border-[#1E2D1E] hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              tabIndex={isScrolled ? -1 : 0}
              onClick={handleLoginClick}
              className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full bg-[#1E2D1E] px-5 text-[13px] font-semibold text-white shadow-xs transition-colors duration-200 hover:bg-[#2C422B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2"
            >
              Đăng nhập
            </Link>
          )}
        </motion.div>
      </nav>

      {/* LAYER B: Scrolled Highlighted Floating Logo -> Click to Unfold Liquid Glass Bar */}
      {renderFloatingLiquidDock()}

      {/* Mobile Top-of-Page Drawer (< 768px when NOT scrolled) */}
      <AnimatePresence initial={false}>
        {!isScrolled && isMobileMenuOpen && (
          <motion.div
            id="mobile-primary-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: ORGANIC_EASE }}
            className="mx-5 mb-3 overflow-hidden rounded-2xl border border-[#1E2D1E]/12 bg-white/95 shadow-xl backdrop-blur-xl sm:mx-8 md:hidden"
          >
            <ul className="flex flex-col gap-1 p-2.5">
              {HEADER_NAV_LINKS.map((link) => {
                const isActive = isNavLinkActive(link.to)
                const isHashAnchor = link.to.startsWith('/#')
                const anchorHref = pathname === '/' ? link.to.slice(1) : link.to
                const itemClass = isActive
                  ? 'flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#1E2D1E] px-4 py-2.5 text-sm font-bold text-white'
                  : 'flex min-h-[44px] cursor-pointer items-center rounded-xl px-4 py-2.5 text-sm font-medium text-[#2A382A] transition-colors hover:bg-[#1E2D1E]/8 hover:text-[#142614]'

                return (
                  <li key={link.label}>
                    {isHashAnchor ? (
                      <a
                        href={anchorHref}
                        onClick={(event) => handleAnchorNav(event, link.to)}
                        className={itemClass}
                      >
                        {isActive && (
                          <NavLinkSvgIcon
                            to={link.to}
                            className="h-4 w-4 shrink-0 text-[#CEF244]"
                          />
                        )}
                        <span>{link.label}</span>
                      </a>
                    ) : (
                      <Link
                        to={link.to}
                        onClick={() => setIsMobileMenuOpen(false)}
                        aria-current={isActive ? 'page' : undefined}
                        className={itemClass}
                      >
                        {isActive && (
                          <NavLinkSvgIcon
                            to={link.to}
                            className="h-4 w-4 shrink-0 text-[#CEF244]"
                          />
                        )}
                        <span>{link.label}</span>
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {renderBookVeil()}
    </header>
  )
}
