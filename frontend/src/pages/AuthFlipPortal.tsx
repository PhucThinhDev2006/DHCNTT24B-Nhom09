import { X } from 'lucide-react'
import { motion } from 'motion/react'
import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AuthTestimonialPanel } from '../components/auth/AuthTestimonialPanel'
import { LOGIN_CAROUSEL, REGISTER_CAROUSEL } from '../data/authData'
import { ORGANIC_EASE } from '../lib/motion'
import { AuthLoginFormPanel } from './AuthPage'
import { AuthRegisterFormPanel } from './RegisterPage'

const CLOSE_BUTTON_CLASS =
  'absolute right-4 top-4 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-surface-container-lowest/85 text-on-surface-variant shadow-sm ring-1 ring-outline-variant/40 backdrop-blur-md transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary'

const BOOK_PAGE_EASE = [0.32, 0.72, 0, 1] as const

interface AuthBookRouteState {
  readonly bookOpen?: boolean
}

export function AuthFlipPortal() {
  const { pathname, state } = useLocation()
  const navigate = useNavigate()
  const isRegister = pathname === '/register'
  const cameFromBookOpen = Boolean((state as AuthBookRouteState | null)?.bookOpen)

  const handleBackToHome = useCallback(() => {
    navigate('/')
  }, [navigate])

  const handleBackToLogin = useCallback(() => {
    navigate('/auth', { replace: true })
  }, [navigate])

  return (
    <div
      className="flex min-h-screen items-center justify-center overflow-x-clip bg-surface p-3 sm:p-6 lg:p-8"
      style={{ perspective: 1800 }}
    >
      <motion.main
        initial={
          cameFromBookOpen
            ? {
                rotateY: -26,
                x: -22,
                scale: 0.96,
                opacity: 0,
              }
            : false
        }
        animate={{
          rotateY: 0,
          x: 0,
          scale: 1,
          opacity: 1,
        }}
        transition={{
          duration: 0.64,
          ease: ORGANIC_EASE,
        }}
        style={{
          transformOrigin: '0% 50%',
          transformStyle: 'preserve-3d',
        }}
        className="relative grid w-full max-w-[980px] grid-cols-1 rounded-[22px] border border-outline-variant/40 bg-secondary-container/45 lg:h-[660px] lg:max-h-[calc(100vh-3.5rem)] lg:grid-cols-2"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={isRegister ? handleBackToLogin : handleBackToHome}
          aria-label={isRegister ? 'Quay lại trang đăng nhập' : 'Quay về trang chủ'}
          title={isRegister ? 'Quay lại đăng nhập' : 'Về trang chủ'}
          className={CLOSE_BUTTON_CLASS}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Left Half (50%): 3D Book-Page Stage (Login page flips left, Register rises clearly from underneath) */}
        <div
          className="relative z-10 grid h-full w-full"
          style={{ perspective: 1600, transformStyle: 'preserve-3d' }}
        >
          {/* Underneath Page: Register Form (/register) — sharpens into view from beneath */}
          <motion.div
            initial={false}
            animate={
              isRegister
                ? { opacity: 1, scale: 1, filter: 'blur(0px)' }
                : { opacity: 0.12, scale: 0.96, filter: 'blur(4px)' }
            }
            transition={{
              duration: 0.58,
              delay: isRegister ? 0.08 : 0,
              ease: ORGANIC_EASE,
            }}
            aria-hidden={!isRegister}
            inert={!isRegister}
            className={`col-start-1 row-start-1 h-full w-full rounded-[22px] lg:shadow-[12px_0_28px_rgba(27,28,24,0.08)] ${
              isRegister ? 'z-10' : 'pointer-events-none z-0'
            }`}
          >
            <AuthRegisterFormPanel />
          </motion.div>

          {/* Top Turning Book Page: Login Form (/auth) — hinged on LEFT spine, turns 3D to the left */}
          <motion.div
            initial={false}
            animate={
              isRegister
                ? {
                    rotateY: -108,
                    opacity: 0,
                    boxShadow: '26px 0 46px rgba(27,28,24,0.22)',
                  }
                : {
                    rotateY: 0,
                    opacity: 1,
                    boxShadow: '12px 0 28px rgba(27,28,24,0.08)',
                  }
            }
            transition={{
              rotateY: { duration: 0.68, ease: BOOK_PAGE_EASE },
              opacity: {
                duration: isRegister ? 0.56 : 0.42,
                delay: isRegister ? 0.1 : 0,
                ease: ORGANIC_EASE,
              },
              boxShadow: { duration: 0.68, ease: BOOK_PAGE_EASE },
            }}
            style={{
              transformOrigin: '0% 50%',
              transformStyle: 'preserve-3d',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
            aria-hidden={isRegister}
            inert={isRegister}
            className={`relative col-start-1 row-start-1 h-full w-full rounded-[22px] ${
              isRegister ? 'pointer-events-none z-20' : 'z-20'
            }`}
          >
            <AuthLoginFormPanel />

            {/* Subtle paper-curl shading gradient across the page while turning */}
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{ opacity: isRegister ? 0.24 : 0 }}
              transition={{ duration: 0.45, ease: BOOK_PAGE_EASE }}
              className="pointer-events-none absolute inset-0 rounded-[22px] bg-gradient-to-l from-on-primary-fixed/30 via-transparent to-transparent"
            />
          </motion.div>
        </div>

        {/* Right Half (50%): Steady Editorial Photo Panel tucked neatly behind left rounded edge */}
        <div className="relative z-0 hidden h-full overflow-hidden rounded-r-[22px] lg:-ml-6 lg:grid lg:w-[calc(100%+1.5rem)]">
          <motion.div
            initial={false}
            animate={{ opacity: isRegister ? 0 : 1 }}
            transition={{ duration: 0.48, ease: ORGANIC_EASE }}
            aria-hidden={isRegister}
            className={`col-start-1 row-start-1 flex h-full w-full ${
              isRegister ? 'pointer-events-none' : ''
            }`}
          >
            <AuthTestimonialPanel config={LOGIN_CAROUSEL} showTestimonial={false} />
          </motion.div>
          <motion.div
            initial={false}
            animate={{ opacity: isRegister ? 1 : 0 }}
            transition={{ duration: 0.48, ease: ORGANIC_EASE }}
            aria-hidden={!isRegister}
            className={`col-start-1 row-start-1 flex h-full w-full ${
              !isRegister ? 'pointer-events-none' : ''
            }`}
          >
            <AuthTestimonialPanel config={REGISTER_CAROUSEL} showTestimonial={false} />
          </motion.div>
        </div>
      </motion.main>
    </div>
  )
}
