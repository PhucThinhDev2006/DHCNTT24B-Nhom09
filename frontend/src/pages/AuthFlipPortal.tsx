import { X } from 'lucide-react'
import { motion } from 'motion/react'
import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  AUTH_MORPH_TRANSITION,
  ORGANIC_EASE,
  authBackFaceVariants,
  authFlipStageVariants,
  authFrontFaceVariants,
} from '../lib/motion'
import { AuthLoginCardContent } from './AuthPage'
import { AuthRegisterCardContent } from './RegisterPage'

const CLOSE_BUTTON_CLASS =
  'absolute right-5 top-5 z-30 flex h-9 w-9 items-center justify-center rounded-full bg-surface-container-lowest/85 text-on-surface-variant shadow-sm ring-1 ring-outline-variant/40 backdrop-blur-md transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary'

interface AuthRouteState {
  readonly fromNav?: boolean
}

export function AuthFlipPortal() {
  const { pathname, state } = useLocation()
  const navigate = useNavigate()
  const isRegister = pathname === '/register'
  const activeMode = isRegister ? 'register' : 'login'
  const cameFromNav = Boolean((state as AuthRouteState | null)?.fromNav)

  const handleBackToHome = useCallback(() => {
    navigate('/')
  }, [navigate])

  const handleBackToLogin = useCallback(() => {
    navigate('/auth', { replace: true })
  }, [navigate])

  return (
    <div
      className="flex min-h-screen items-center justify-center overflow-x-clip bg-surface p-3 sm:p-6 lg:p-8"
      style={{ perspective: 2200 }}
    >
      <motion.main
        variants={authFlipStageVariants}
        initial={false}
        animate={activeMode}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative grid min-h-[calc(100vh-3rem)] w-full max-w-[1400px] lg:h-[calc(100vh-4rem)] lg:max-h-[860px]"
      >
        {/* Front Face (0deg): Login (/auth) — shared layoutId morphs from TopNavBar pill */}
        <motion.div
          layoutId="auth-portal-surface"
          variants={authFrontFaceVariants}
          initial={false}
          animate={activeMode}
          transition={{ layout: AUTH_MORPH_TRANSITION }}
          aria-hidden={isRegister}
          inert={isRegister}
          style={{
            borderRadius: 28,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
          className={`relative col-start-1 row-start-1 h-full w-full overflow-hidden border border-outline-variant/40 bg-surface-container-lowest ${
            isRegister ? 'pointer-events-none z-0' : 'z-10'
          }`}
        >
          <motion.div
            initial={cameFromNav ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.3, ease: ORGANIC_EASE }}
            className="relative grid h-full w-full grid-cols-1 lg:grid-cols-2"
          >
            <button
              type="button"
              onClick={handleBackToHome}
              aria-label="Quay về trang chủ"
              title="Về trang chủ"
              className={CLOSE_BUTTON_CLASS}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <AuthLoginCardContent />
          </motion.div>
        </motion.div>

        {/* Back Face (180deg): Register (/register) */}
        <motion.div
          variants={authBackFaceVariants}
          initial={false}
          animate={activeMode}
          aria-hidden={!isRegister}
          inert={!isRegister}
          style={{
            borderRadius: 28,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
          className={`relative col-start-1 row-start-1 grid h-full w-full grid-cols-1 overflow-hidden border border-outline-variant/40 bg-surface-container-lowest lg:grid-cols-2 ${
            isRegister ? 'z-10' : 'pointer-events-none z-0'
          }`}
        >
          <button
            type="button"
            onClick={handleBackToLogin}
            aria-label="Quay lại trang đăng nhập"
            title="Quay lại đăng nhập"
            className={CLOSE_BUTTON_CLASS}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          <AuthRegisterCardContent />
        </motion.div>
      </motion.main>
    </div>
  )
}
