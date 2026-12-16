import { Check, ChevronRight, Eye, EyeOff, QrCode } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AuthTestimonialPanel } from '../components/auth/AuthTestimonialPanel'
import { BrandLogo } from '../components/layout/BrandLogo'
import { LOGIN_CAROUSEL } from '../data/authData'
import { useLoginForm } from '../hooks/useAuthForms'

export function AuthLoginCardContent() {
  const {
    email,
    password,
    rememberMe,
    showPassword,
    emailError,
    passwordError,
    isSubmitting,
    errorMessage,
    feedback,
    setEmail,
    setPassword,
    setRememberMe,
    toggleShowPassword,
    handleSubmit,
  } = useLoginForm()

  return (
    <>
      {/* Left Half (50%): Clean Editorial Login Form Canvas */}
      <section className="relative z-10 flex flex-col justify-between overflow-y-auto bg-surface-container-lowest p-5 sm:p-7 lg:rounded-r-[22px] lg:p-8 lg:shadow-[12px_0_28px_rgba(27,28,24,0.08)]">
          <div>
            <BrandLogo tone="light" />
          </div>

          <div className="mx-auto my-auto w-full max-w-[340px] py-5">
            <div className="mb-7">
              <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-on-primary-fixed lg:text-3xl">
                Welcome Back!
              </h1>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="relative pt-4">
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder=" "
                  aria-invalid={emailError}
                  required
                  className={`peer w-full border-0 border-b bg-transparent px-0 py-1.5 text-sm text-on-primary-fixed transition-colors focus:outline-none ${
                    emailError
                      ? 'border-error focus:border-error'
                      : 'border-outline-variant focus:border-on-primary-fixed'
                  }`}
                />
                <label
                  htmlFor="login-email"
                  className={`pointer-events-none absolute left-0 transition-all duration-200 ease-out peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-semibold ${
                    email
                      ? 'top-0 text-xs font-semibold'
                      : 'top-5 text-sm font-medium'
                  } ${
                    emailError
                      ? 'text-error peer-focus:text-error'
                      : 'text-outline peer-focus:text-on-primary-fixed peer-[:not(:placeholder-shown)]:text-on-primary-fixed'
                  }`}
                >
                  Email
                </label>
              </div>

              <div className="relative pt-4">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder=" "
                  aria-invalid={passwordError}
                  required
                  className={`peer w-full border-0 border-b bg-transparent py-1.5 pl-0 pr-9 text-sm text-on-primary-fixed transition-colors focus:outline-none ${
                    passwordError
                      ? 'border-error focus:border-error'
                      : 'border-outline-variant focus:border-on-primary-fixed'
                  }`}
                />
                <label
                  htmlFor="login-password"
                  className={`pointer-events-none absolute left-0 transition-all duration-200 ease-out peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-semibold ${
                    password
                      ? 'top-0 text-xs font-semibold'
                      : 'top-5 text-sm font-medium'
                  } ${
                    passwordError
                      ? 'text-error peer-focus:text-error'
                      : 'text-outline peer-focus:text-on-primary-fixed peer-[:not(:placeholder-shown)]:text-on-primary-fixed'
                  }`}
                >
                  Mật khẩu
                </label>
                <button
                  type="button"
                  onClick={toggleShowPassword}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className={`absolute bottom-1 right-0 p-1 transition-colors ${
                    passwordError
                      ? 'text-error hover:text-error'
                      : 'text-outline hover:text-on-primary-fixed'
                  }`}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex cursor-pointer select-none items-center gap-2.5">
                  <span className="relative inline-flex items-center justify-center">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(event) => setRememberMe(event.target.checked)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`flex h-4 w-4 items-center justify-center rounded-full border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-tertiary peer-focus-visible:ring-offset-2 ${
                        rememberMe
                          ? 'border-tertiary bg-tertiary text-surface-container-lowest'
                          : 'border-outline-variant bg-surface-container-lowest text-transparent hover:border-tertiary/60'
                      }`}
                    >
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                  </span>
                  <span className="text-xs text-on-surface-variant">Ghi nhớ đăng nhập</span>
                </label>

                <a
                  href="#forgot"
                  onClick={(event) => event.preventDefault()}
                  className="text-xs font-semibold text-on-primary-fixed underline underline-offset-4 transition-colors hover:text-tertiary"
                >
                  Quên mật khẩu?
                </a>
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-xl bg-error-container/70 px-3.5 py-2.5 text-xs font-semibold text-error"
                >
                  {errorMessage}
                </p>
              )}

              {feedback && (
                <p
                  role="status"
                  className="rounded-xl bg-tertiary-fixed/65 px-3.5 py-2.5 text-xs font-semibold text-on-tertiary-fixed"
                >
                  {feedback}
                </p>
              )}

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-3 text-xs font-bold uppercase tracking-wider text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'ĐANG ĐĂNG NHẬP...' : 'ĐĂNG NHẬP'}
                </button>
              </div>
            </form>

            {/* Horizontal Divider Split by "Hoặc" */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-outline-variant/60" />
              <span className="text-xs font-medium text-on-surface-variant">Hoặc</span>
              <div className="h-px flex-1 bg-outline-variant/60" />
            </div>

            {/* Quick Guest QR Lookup right below Divider */}
            <div className="text-center">
              <Link
                to="/trace/DT-XOAI-001"
                className="inline-flex items-center justify-center gap-1.5 py-1 text-xs font-medium text-on-surface-variant transition-colors hover:text-on-primary-fixed"
              >
                <QrCode className="h-3.5 w-3.5 text-tertiary" aria-hidden="true" />
                <span>Tra cứu mã QR không cần đăng nhập</span>
              </Link>
            </div>
          </div>

          {/* Bottom Mode Switcher pinned to bottom: left prompt, right CTA */}
          <div className="flex items-center justify-between gap-4 pt-3 text-xs text-on-surface-variant">
            <span>Chưa có tài khoản?</span>
            <Link
              to="/register"
              replace
              className="group inline-flex items-center gap-1 font-semibold text-on-primary-fixed transition-colors hover:text-tertiary"
            >
              <span>Đăng ký</span>
              <ChevronRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </section>

        {/* Right Half (50%): Clean Editorial Photo Panel */}
        <AuthTestimonialPanel config={LOGIN_CAROUSEL} showTestimonial={false} />
    </>
  )
}

export function AuthPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface p-3 sm:p-6 lg:p-8">
      <main className="grid w-full max-w-[980px] grid-cols-1 overflow-hidden rounded-[22px] border border-outline-variant/40 bg-surface-container-lowest lg:h-[660px] lg:max-h-[calc(100vh-3.5rem)] lg:grid-cols-2">
        <AuthLoginCardContent />
      </main>
    </div>
  )
}
