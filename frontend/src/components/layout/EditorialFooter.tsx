import { ArrowRight, Code2, Globe, Mail, QrCode } from 'lucide-react'
import { motion, type Variants } from 'motion/react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CANONICAL_FOOTER } from '../../data/homeData'
import { ORGANIC_EASE } from '../../lib/motion'

const watermarkContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.038,
      delayChildren: 0.01,
    },
  },
}

const watermarkCharVariants: Variants = {
  hidden: {
    y: '105%',
    opacity: 0,
    filter: 'blur(5px)',
  },
  visible: {
    y: '0%',
    opacity: 1,
    filter: 'blur(0px)',
    transition: {
      duration: 0.44,
      ease: ORGANIC_EASE,
    },
  },
}

export interface EditorialFooterProps {
  readonly activeQuickLink?: string
}

export function EditorialFooter({ activeQuickLink = 'Trang chủ' }: EditorialFooterProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const renderLink = (to: string, label: string, className: string) => {
    const hashIndex = to.indexOf('#')
    if (hashIndex >= 0 && to.startsWith('/')) {
      const hashId = to.slice(hashIndex + 1)
      const pathAndQuery = to.slice(0, hashIndex)
      const hasQuery = pathAndQuery.includes('?')
      return (
        <a
          href={to}
          onClick={(event) => {
            event.preventDefault()
            if (hasQuery || pathname !== '/') {
              navigate(to)
            }
            window.setTimeout(() => {
              document.getElementById(hashId)?.scrollIntoView({
                behavior: 'smooth',
                block: hashId === 've-he-thong' ? 'center' : 'start',
              })
            }, pathname === '/' && !hasQuery ? 0 : 80)
          }}
          className={className}
        >
          {label}
        </a>
      )
    }
    return (
      <Link to={to} className={className}>
        {label}
      </Link>
    )
  }

  return (
    <footer className="relative w-full overflow-hidden bg-gradient-to-b from-surface to-secondary-container">
      <div className="relative z-10 mx-auto w-full max-w-[1536px] space-y-10 px-4 py-12 sm:px-8 lg:px-12">
        {/* Row 1: Brand + CTA (5 cols) & 3 Fixed Link Columns (7 cols) */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <Link
              to="/"
              className="inline-block text-2xl font-extrabold tracking-tight text-on-primary-fixed"
            >
              {CANONICAL_FOOTER.brandTitle}
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-on-surface-variant">
              {CANONICAL_FOOTER.tagline}
            </p>
            <Link
              to={CANONICAL_FOOTER.ctaTo}
              className="inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-3.5 text-xs font-bold text-surface-container-lowest transition-colors duration-200 hover:bg-surface-container-lowest hover:text-on-primary-fixed"
            >
              <span>{CANONICAL_FOOTER.ctaLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3 lg:col-span-7">
            {CANONICAL_FOOTER.columns.map((column) => (
              <div key={column.heading} className="space-y-3">
                <h3 className="font-bold text-on-primary-fixed">{column.heading}</h3>
                <ul className="space-y-2 text-xs text-on-surface-variant">
                  {column.links.map((item) => (
                    <li key={item.label}>
                      {renderLink(
                        item.to,
                        item.label,
                        'transition-colors hover:text-tertiary',
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Row 2: Quick Nav (pill active) + 4 Circular Outlined Icons */}
        <div className="flex flex-col items-start justify-between gap-4 pt-2 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {CANONICAL_FOOTER.quickLinks.map((item) => {
              const isActive = item.label === activeQuickLink
              const cls = isActive
                ? 'rounded-full border border-on-primary-fixed px-4 py-1.5 font-bold text-on-primary-fixed'
                : 'text-on-surface-variant transition-colors hover:text-tertiary'
              return <span key={item.label}>{renderLink(item.to, item.label, cls)}</span>
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              aria-label="Trang chủ AgriTrace"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant text-on-primary-fixed transition-colors hover:bg-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="mailto:contact@agritrace.vn"
              aria-label="Gửi email liên hệ AgriTrace"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant text-on-primary-fixed transition-colors hover:bg-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link
              to="/trace"
              aria-label="Tra cứu tem QR"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant text-on-primary-fixed transition-colors hover:bg-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
            >
              <QrCode className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="https://github.com/PhucThinhDev2006/DHCNTT24B-Nhom09"
              target="_blank"
              rel="noreferrer"
              aria-label="Mã nguồn dự án trên GitHub"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant text-on-primary-fixed transition-colors hover:bg-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Row 3: Single Hairline Divider + Legal Bar */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-outline-variant/60 pt-6 text-xs text-on-surface-variant sm:flex-row sm:items-center">
          <p>{CANONICAL_FOOTER.copyright}</p>
          <div className="flex flex-wrap items-center gap-5">
            {CANONICAL_FOOTER.legalLinks.map((item) => (
              <span key={item.label}>
                {renderLink(item.to, item.label, 'transition-colors hover:text-tertiary')}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Row 4: Oversized Translucent Cropped Watermark (Staggered Character Reveal) */}
      <div className="pointer-events-none -mb-6 w-full select-none overflow-hidden text-center sm:-mb-10">
        <motion.span
          aria-label={CANONICAL_FOOTER.watermark}
          variants={watermarkContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.15 }}
          className="inline-flex justify-center text-6xl font-extrabold uppercase leading-none tracking-tighter text-on-primary-fixed/[0.08] sm:text-8xl lg:text-[10rem]"
        >
          {Array.from(CANONICAL_FOOTER.watermark).map((char, index) => (
            <span
              key={`${char}-${index}`}
              aria-hidden="true"
              className="inline-block overflow-hidden py-1"
            >
              <motion.span variants={watermarkCharVariants} className="inline-block">
                {char === ' ' ? '\u00A0' : char}
              </motion.span>
            </span>
          ))}
        </motion.span>
      </div>
    </footer>
  )
}
