import { ShoppingBag } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { HEADER_NAV_LINKS } from '../../data/homeData'
import { BrandLogo } from './BrandLogo'

export interface TopNavBarProps {
  readonly cartCount?: number
}

export function TopNavBar({ cartCount = 0 }: TopNavBarProps) {
  const { pathname } = useLocation()

  return (
    <header className="w-full rounded-t-3xl bg-on-primary-fixed">
      <nav
        aria-label="Điều hướng chính"
        className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 py-4"
      >
        <BrandLogo tone="dark" />

        <ul className="hidden items-center gap-8 text-xs tracking-wider md:flex">
          {HEADER_NAV_LINKS.map((link) => {
            const isActive = link.to === '/' ? pathname === '/' : pathname.startsWith(link.to)
            const isHashAnchor = link.to.startsWith('/#')
            const linkClass = isActive
              ? 'font-bold text-surface-container-lowest transition-colors duration-200 hover:text-tertiary-fixed'
              : 'font-semibold text-primary-fixed-dim transition-colors duration-200 hover:text-tertiary-fixed'

            return (
              <li key={link.label}>
                {isHashAnchor ? (
                  <a href={link.to.slice(1)} className={linkClass}>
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
            to="/checkout"
            aria-label="Giỏ hàng"
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-surface-container-lowest/10 text-surface-container-lowest transition-colors duration-200 hover:bg-surface-container-lowest/20"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-tertiary-fixed px-1 text-[11px] font-bold text-on-tertiary-fixed">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            to="/auth"
            className="rounded-full bg-surface-container-lowest px-5 py-2.5 text-xs font-bold tracking-wider text-on-primary-fixed transition-colors duration-200 hover:bg-tertiary-fixed active:scale-95"
          >
            ĐĂNG NHẬP
          </Link>
        </div>
      </nav>
    </header>
  )
}
