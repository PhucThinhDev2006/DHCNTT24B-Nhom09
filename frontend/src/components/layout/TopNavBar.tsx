import { ShoppingCart } from 'lucide-react'
import { motion } from 'motion/react'
import { Link, useLocation } from 'react-router-dom'
import { HEADER_NAV_LINKS } from '../../data/homeData'
import { AUTH_MORPH_TRANSITION } from '../../lib/motion'
import { BrandLogo } from './BrandLogo'

export interface TopNavBarProps {
  readonly cartCount?: number
}

export function TopNavBar({ cartCount = 3 }: TopNavBarProps) {
  const { pathname } = useLocation()

  return (
    <header className="relative z-30 w-full bg-on-primary-fixed">
      <nav
        aria-label="Điều hướng chính"
        className="mx-auto flex w-full max-w-[1536px] items-center justify-between gap-4 px-4 py-4 sm:px-8 lg:px-12"
      >
        <BrandLogo tone="dark" />

        <ul className="hidden items-center gap-8 text-sm md:flex">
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
              ? 'font-bold text-surface-container-lowest transition-colors duration-200 hover:text-tertiary-fixed'
              : 'text-primary-fixed-dim transition-colors duration-200 hover:text-tertiary-fixed'

            return (
              <li key={link.label}>
                {isHashAnchor ? (
                  <a href={anchorHref} className={linkClass}>
                    {link.label}
                  </a>
                ) : (
                  <Link to={link.to} className={linkClass}>
                    {link.label}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-3">
          <Link
            to="/cart"
            aria-label="Giỏ hàng"
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-surface-container-lowest/10 text-surface-container-lowest transition-colors duration-200 hover:bg-surface-container-lowest/20 active:scale-95"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-tertiary-fixed text-[11px] font-bold text-on-tertiary-fixed">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            to="/auth"
            state={{ fromNav: true }}
            className="group relative inline-flex items-center justify-center rounded-full px-5 py-2.5 text-xs font-bold text-on-primary-fixed active:scale-95 sm:text-sm"
          >
            <motion.span
              layoutId="auth-portal-surface"
              transition={{ layout: AUTH_MORPH_TRANSITION }}
              style={{ borderRadius: 9999 }}
              aria-hidden="true"
              className="absolute inset-0 bg-surface-container-lowest transition-colors duration-200 group-hover:bg-surface-container-low"
            />
            <span className="relative z-10">Đăng nhập</span>
          </Link>
        </div>
      </nav>
    </header>
  )
}
