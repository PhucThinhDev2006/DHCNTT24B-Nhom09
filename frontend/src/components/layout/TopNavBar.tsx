import { LayoutDashboard, LogOut, ShoppingBag, ShoppingCart } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  getDashboardRouteForRole,
  getRoleDisplayLabel,
  useAuth,
} from '../../context/authContextStore'
import { useCart } from '../../context/cartContextStore'
import { HEADER_NAV_LINKS } from '../../data/homeData'
import { BrandLogo } from './BrandLogo'

export interface TopNavBarProps {
  readonly cartCount?: number
}

export function TopNavBar({ cartCount }: TopNavBarProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
  const { itemCount: contextCartCount } = useCart()
  const displayedCartCount = cartCount ?? contextCartCount

  const handleLogout = async () => {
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

  const portalRoute = user
    ? user.role.toLowerCase() === 'customer'
      ? '/orders/mine'
      : getDashboardRouteForRole(user.role)
    : '/auth'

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
                  <a
                    href={anchorHref}
                    onClick={(event) => {
                      if (link.to === '/#ve-he-thong') {
                        event.preventDefault()
                        if (pathname === '/') {
                          document
                            .getElementById('ve-he-thong')
                            ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                        } else {
                          navigate('/#ve-he-thong')
                        }
                      }
                    }}
                    className={linkClass}
                  >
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

        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            to="/cart"
            aria-label="Giỏ hàng"
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-surface-container-lowest/10 text-surface-container-lowest transition-colors duration-200 hover:bg-surface-container-lowest/20 active:scale-95"
          >
            <ShoppingCart className="h-5 w-5" />
            {displayedCartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-tertiary-fixed text-[11px] font-bold text-on-tertiary-fixed">
                {displayedCartCount}
              </span>
            )}
          </Link>

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <Link
                to={portalRoute}
                title={`Mở trang ${getRoleDisplayLabel(user.role)}`}
                className="inline-flex items-center gap-2 rounded-full bg-surface-container-lowest px-3.5 py-2 text-xs font-bold text-on-primary-fixed transition-colors hover:bg-surface-container-low sm:px-4"
              >
                {user.role.toLowerCase() === 'customer' ? (
                  <ShoppingBag className="h-3.5 w-3.5 text-tertiary" aria-hidden="true" />
                ) : (
                  <LayoutDashboard className="h-3.5 w-3.5 text-tertiary" aria-hidden="true" />
                )}
                <span className="max-w-[120px] truncate sm:max-w-[160px]">{user.displayName}</span>
                <span className="hidden rounded-full bg-tertiary-fixed px-2 py-0.5 text-[10px] font-bold text-tertiary md:inline">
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
                className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-container-lowest/10 text-surface-container-lowest transition-colors duration-200 hover:bg-surface-container-lowest/20 active:scale-95"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="inline-flex items-center justify-center rounded-full bg-surface-container-lowest px-5 py-2.5 text-xs font-bold text-on-primary-fixed transition-colors duration-200 hover:bg-surface-container-low active:scale-95 sm:text-sm"
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </nav>
    </header>
  )
}
