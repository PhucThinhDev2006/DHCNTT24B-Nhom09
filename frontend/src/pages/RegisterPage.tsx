import { Check, ChevronRight, Eye, EyeOff, Store, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AuthTestimonialPanel } from '../components/auth/AuthTestimonialPanel'
import { BrandLogo } from '../components/layout/BrandLogo'
import { REGISTER_CAROUSEL } from '../data/authData'
import { useRegisterForm } from '../hooks/useAuthForms'

export function AuthRegisterCardContent() {
  const {
    role,
    fullName,
    email,
    password,
    confirmPassword,
    acceptedTerms,
    showPassword,
    showConfirmPassword,
    fullNameError,
    emailError,
    passwordError,
    confirmPasswordError,
    termsError,
    isSubmitting,
    errorMessage,
    feedback,
    setRole,
    setFullName,
    setEmail,
    setPassword,
    setConfirmPassword,
    setAcceptedTerms,
    toggleShowPassword,
    toggleShowConfirmPassword,
    handleSubmit,
  } = useRegisterForm()

  return (
    <>
      {/* Left Half (50%): Clean Editorial Registration Form Canvas */}
      <section className="relative z-10 flex flex-col justify-between overflow-y-auto bg-surface-container-lowest p-5 sm:p-7 lg:rounded-r-[22px] lg:p-8 lg:shadow-[12px_0_28px_rgba(27,28,24,0.08)]">
          <div>
            <BrandLogo tone="light" />
          </div>

          <div className="mx-auto my-auto w-full max-w-[340px] py-3">
            <div className="mb-5">
              <h1 className="mb-0.5 text-2xl font-extrabold tracking-tight text-on-surface lg:text-3xl">
                Sign Up
              </h1>
            </div>

            {/* 2-Role Segmented Pill Selector */}
            <div
              role="tablist"
              aria-label="Chọn vai trò tài khoản"
              className="mb-5 grid grid-cols-2 gap-1 rounded-full bg-surface-container-low p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={role === 'customer'}
                onClick={() => setRole('customer')}
                className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors ${
                  role === 'customer'
                    ? 'bg-on-primary-fixed text-surface-container-lowest'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Khách hàng</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={role === 'cooperative'}
                onClick={() => setRole('cooperative')}
                className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors ${
                  role === 'cooperative'
                    ? 'bg-on-primary-fixed text-surface-container-lowest'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <Store className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hợp tác xã</span>
              </button>
            </div>

            {/* Minimalist Underline-Style Floating Label Registration Form */}
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="relative pt-4">
                <input
                  id="register-fullname"
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder=" "
                  aria-invalid={fullNameError}
                  required
                  className={`peer w-full border-0 border-b bg-transparent px-0 py-1.5 text-sm text-on-surface transition-colors focus:outline-none ${
                    fullNameError
                      ? 'border-error focus:border-error'
                      : 'border-outline-variant focus:border-on-primary-fixed'
                  }`}
                />
                <label
                  htmlFor="register-fullname"
                  className={`pointer-events-none absolute left-0 transition-all duration-200 ease-out peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-semibold ${
                    fullName
                      ? 'top-0 text-xs font-semibold'
                      : 'top-5 text-sm font-medium'
                  } ${
                    fullNameError
                      ? 'text-error peer-focus:text-error'
                      : 'text-outline peer-focus:text-on-primary-fixed peer-[:not(:placeholder-shown)]:text-on-primary-fixed'
                  }`}
                >
                  {role === 'cooperative' ? 'Tên Hợp tác xã / Người đại diện' : 'Họ và tên'}
                </label>
              </div>

              <div className="relative pt-4">
                <input
                  id="register-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder=" "
                  aria-invalid={emailError}
                  required
                  className={`peer w-full border-0 border-b bg-transparent px-0 py-1.5 text-sm text-on-surface transition-colors focus:outline-none ${
                    emailError
                      ? 'border-error focus:border-error'
                      : 'border-outline-variant focus:border-on-primary-fixed'
                  }`}
                />
                <label
                  htmlFor="register-email"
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

              <div>
                <div className="relative pt-4">
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder=" "
                    aria-invalid={Boolean(passwordError)}
                    required
                    className={`peer w-full border-0 border-b bg-transparent py-1.5 pl-0 pr-9 text-sm text-on-surface transition-colors focus:outline-none ${
                      passwordError
                        ? 'border-error focus:border-error'
                        : 'border-outline-variant focus:border-on-primary-fixed'
                    }`}
                  />
                  <label
                    htmlFor="register-password"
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
                      passwordError ? 'text-error' : 'text-outline hover:text-on-surface'
                    }`}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {typeof passwordError === 'string' && (
                  <p className="mt-1 text-xs font-medium text-error">{passwordError}</p>
                )}
              </div>

              <div>
                <div className="relative pt-4">
                  <input
                    id="register-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder=" "
                    aria-invalid={Boolean(confirmPasswordError)}
                    required
                    className={`peer w-full border-0 border-b bg-transparent py-1.5 pl-0 pr-9 text-sm text-on-surface transition-colors focus:outline-none ${
                      confirmPasswordError
                        ? 'border-error focus:border-error'
                        : 'border-outline-variant focus:border-on-primary-fixed'
                    }`}
                  />
                  <label
                    htmlFor="register-confirm-password"
                    className={`pointer-events-none absolute left-0 transition-all duration-200 ease-out peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-semibold ${
                      confirmPassword
                        ? 'top-0 text-xs font-semibold'
                        : 'top-5 text-sm font-medium'
                    } ${
                      confirmPasswordError
                        ? 'text-error peer-focus:text-error'
                        : 'text-outline peer-focus:text-on-primary-fixed peer-[:not(:placeholder-shown)]:text-on-primary-fixed'
                    }`}
                  >
                    Xác nhận mật khẩu
                  </label>
                  <button
                    type="button"
                    onClick={toggleShowConfirmPassword}
                    aria-label={
                      showConfirmPassword ? 'Ẩn xác nhận mật khẩu' : 'Hiện xác nhận mật khẩu'
                    }
                    className={`absolute bottom-1 right-0 p-1 transition-colors ${
                      confirmPasswordError ? 'text-error' : 'text-outline hover:text-on-surface'
                    }`}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {typeof confirmPasswordError === 'string' && (
                  <p className="mt-1 text-xs font-medium text-error">{confirmPasswordError}</p>
                )}
              </div>

              <div className="flex items-start gap-2 pt-2">
                <label
                  htmlFor="register-terms"
                  className={`inline-flex cursor-pointer select-none items-start gap-2 text-xs leading-snug transition-colors ${
                    termsError ? 'text-error' : 'text-on-surface-variant'
                  }`}
                >
                  <span className="relative mt-0.5 inline-flex shrink-0 items-center justify-center">
                    <input
                      id="register-terms"
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(event) => setAcceptedTerms(event.target.checked)}
                      aria-invalid={termsError}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`flex h-4 w-4 items-center justify-center rounded-full border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-tertiary peer-focus-visible:ring-offset-2 ${
                        acceptedTerms
                          ? 'border-tertiary bg-tertiary text-surface-container-lowest'
                          : termsError
                            ? 'border-error bg-surface-container-lowest text-transparent'
                            : 'border-outline-variant bg-surface-container-lowest text-transparent hover:border-tertiary/60'
                      }`}
                    >
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                  </span>
                  <span>
                    Tôi đồng ý với{' '}
                    <a
                      href="/#ve-he-thong"
                      onClick={(event) => event.stopPropagation()}
                      className={`font-semibold underline underline-offset-2 ${
                        termsError
                          ? 'text-error decoration-error'
                          : 'text-on-surface decoration-outline-variant hover:decoration-on-primary-fixed'
                      }`}
                    >
                      Điều khoản sử dụng
                    </a>{' '}
                    &amp;{' '}
                    <Link
                      to="/trace/DT-XOAI-001"
                      onClick={(event) => event.stopPropagation()}
                      className={`font-semibold underline underline-offset-2 ${
                        termsError
                          ? 'text-error decoration-error'
                          : 'text-on-surface decoration-outline-variant hover:decoration-on-primary-fixed'
                      }`}
                    >
                      Quy chuẩn truy xuất nguồn gốc Agritrace OCOP
                    </Link>
                    .
                  </span>
                </label>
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

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-3 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
                </button>
              </div>
            </form>
          </div>

          {/* Bottom Mode Switcher pinned to bottom: left prompt, right CTA */}
          <div className="flex items-center justify-between gap-4 pt-3 text-xs text-on-surface-variant">
            <span>Đã có tài khoản?</span>
            <Link
              to="/auth"
              replace
              className="group inline-flex items-center gap-1 font-semibold text-on-primary-fixed transition-colors hover:text-tertiary"
            >
              <span>Đăng nhập</span>
              <ChevronRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </section>

        {/* Right Half (50%): Clean Editorial Photo Panel */}
        <AuthTestimonialPanel config={REGISTER_CAROUSEL} showTestimonial={false} />
    </>
  )
}

export function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface p-3 sm:p-6 lg:p-8">
      <main className="grid w-full max-w-[980px] grid-cols-1 overflow-hidden rounded-[22px] border border-outline-variant/40 bg-surface-container-lowest lg:h-[660px] lg:max-h-[calc(100vh-3.5rem)] lg:grid-cols-2">
        <AuthRegisterCardContent />
      </main>
    </div>
  )
}
