import { Code2, Globe, Mail, QrCode } from 'lucide-react'
import { motion, type Variants } from 'motion/react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { BRAND_LOGO_SLOT, CANONICAL_FOOTER } from '../../data/homeData'
import { ORGANIC_EASE } from '../../lib/motion'

const watermarkContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.04,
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
      duration: 0.5,
      ease: ORGANIC_EASE,
    },
  },
}

export interface EditorialFooterProps {
  readonly activeQuickLink?: string
}

function MicroDotGridIcon({ className }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 14 14" fill="currentColor" aria-hidden="true" className={className}>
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

export function EditorialFooter({ activeQuickLink = 'Trang chủ' }: EditorialFooterProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const renderLink = (to: string, label: string, className: string) => {
    const hashIndex = to.indexOf('#')
    if (hashIndex >= 0 && to.startsWith('/')) {
      const hashId = to.slice(hashIndex + 1)
      const beforeHash = to.slice(0, hashIndex)
      const hasQuery = beforeHash.includes('?')

      return (
        <a
          href={to}
          onClick={(event) => {
            event.preventDefault()
            if (hasQuery) {
              navigate(to)
              window.setTimeout(() => {
                document.getElementById(hashId)?.scrollIntoView({
                  behavior: 'smooth',
                  block: hashId === 've-he-thong' ? 'center' : 'start',
                })
              }, 80)
              return
            }

            if (pathname === '/') {
              document.getElementById(hashId)?.scrollIntoView({
                behavior: 'smooth',
                block: hashId === 've-he-thong' ? 'center' : 'start',
              })
            } else {
              navigate(to)
            }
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
    <footer className="relative w-full overflow-hidden rounded-t-[28px] bg-[#1E2D1E] text-white">
      <div className="relative z-10 mx-auto w-full max-w-[1380px] space-y-10 px-4 pb-8 pt-12 sm:px-6 lg:px-8">
        {/* Row 1: Brand + Signature White CTA (5 cols) & 3 Link Columns (7 cols) */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <Link
              to="/"
              aria-label="AgriTrace OCOP - Trang chủ"
              className="inline-flex cursor-pointer items-center gap-3 rounded-xl transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-white shadow-sm">
                {BRAND_LOGO_SLOT.src && (
                  <img
                    src={BRAND_LOGO_SLOT.src}
                    alt="Logo AgriTrace"
                    className="h-8 w-auto object-contain"
                  />
                )}
              </span>
              <span className="text-xl font-bold tracking-tight text-white">
                {CANONICAL_FOOTER.brandTitle}
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-white/75">
              {CANONICAL_FOOTER.tagline}
            </p>

            <Link
              to={CANONICAL_FOOTER.ctaTo}
              className="group inline-flex h-11 cursor-pointer items-center gap-3 rounded-full bg-white pl-5 pr-1.5 text-xs font-bold uppercase tracking-wider text-[#1E2D1E] transition-colors duration-200 hover:bg-white/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E2D1E]"
            >
              <span>{CANONICAL_FOOTER.ctaLabel}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1E2D1E] text-white">
                <MicroDotGridIcon className="h-3 w-3" />
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3 lg:col-span-7">
            {CANONICAL_FOOTER.columns.map((column) => (
              <div key={column.heading} className="space-y-3.5">
                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-white">
                  {column.heading}
                </h3>
                <ul className="space-y-2.5 text-xs text-white/75">
                  {column.links.map((item) => (
                    <li key={item.label}>
                      {renderLink(
                        item.to,
                        item.label,
                        'cursor-pointer transition-colors duration-200 hover:text-white focus:outline-none focus-visible:underline',
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Row 2: Quick Nav + 4 Circular Contact/Utility Links */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/12 pt-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {CANONICAL_FOOTER.quickLinks.map((item) => {
              const isActive = item.label === activeQuickLink
              const cls = isActive
                ? 'cursor-pointer rounded-full border border-white/40 bg-white/10 px-4 py-1.5 font-bold text-white'
                : 'cursor-pointer text-white/70 transition-colors duration-200 hover:text-white'
              return <span key={item.label}>{renderLink(item.to, item.label, cls)}</span>
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              aria-label="Trang chủ AgriTrace"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#1E2D1E] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="mailto:contact@agritrace.vn"
              aria-label="Gửi email liên hệ AgriTrace"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#1E2D1E] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link
              to="/trace"
              aria-label="Tra cứu tem QR"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#1E2D1E] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <QrCode className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="https://github.com/PhucThinhDev2006/DHCNTT24B-Nhom09"
              target="_blank"
              rel="noreferrer"
              aria-label="Mã nguồn dự án trên GitHub"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#1E2D1E] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Row 3: Legal Bar */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/12 pt-5 text-xs text-white/65 sm:flex-row sm:items-center">
          <p>{CANONICAL_FOOTER.copyright}</p>
          <div className="flex flex-wrap items-center gap-5">
            {CANONICAL_FOOTER.legalLinks.map((item) => (
              <span key={item.label}>
                {renderLink(
                  item.to,
                  item.label,
                  'cursor-pointer transition-colors duration-200 hover:text-white',
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Row 4: Oversized Watermark with Per-Character Bottom-Up Reveal */}
      <div className="pointer-events-none -mb-5 w-full select-none overflow-hidden text-center sm:-mb-8">
        <motion.span
          aria-label={CANONICAL_FOOTER.watermark}
          variants={watermarkContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.18 }}
          className="inline-flex justify-center text-6xl font-extrabold uppercase leading-none tracking-tighter text-white/[0.08] sm:text-8xl lg:text-[9.5rem]"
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
