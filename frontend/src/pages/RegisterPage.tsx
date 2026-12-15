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
      <section className="relative z-10 flex flex-col justify-between overflow-y-auto bg-surface-container-lowest p-6 sm:p-10 lg:rounded-r-[28px] lg:p-12 lg:shadow-[14px_0_32px_rgba(27,28,24,0.08)]">
          <div>
            <BrandLogo tone="light" />
          </div>

          <div className="mx-auto my-auto w-full max-w-[380px] py-4">
            <div className="mb-5">
              <h1 className="mb-1 text-3xl font-extrabold tracking-tight text-on-surface lg:text-4xl">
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
                className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-semibold tracking-wide transition-colors ${
                  role === 'customer'
                    ? 'bg-on-primary-fixed text-surface-container-lowest'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <User className="h-4 w-4" aria-hidden="true" />
                <span>Khách hàng</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={role === 'cooperative'}
                onClick={() => setRole('cooperative')}
                className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-semibold tracking-wide transition-colors ${
                  role === 'cooperative'
                    ? 'bg-on-primary-fixed text-surface-container-lowest'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <Store className="h-4 w-4" aria-hidden="true" />
                <span>Hợp tác xã</span>
              </button>
            </div>

            {/* Minimalist Underline-Style Registration Form */}
            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
              <div>
                <label
                  htmlFor="register-fullname"
                  className={`mb-1 block text-xs font-semibold transition-colors ${
                    fullNameError ? 'text-error' : 'text-on-surface-variant'
                  }`}
                >
                  {role === 'cooperative' ? 'Tên Hợp tác xã / Người đại diện' : 'Họ và tên'}
                </label>
                <input
                  id="register-fullname"
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder={role === 'cooperative' ? 'VD: HTX Xoài Mỹ Xương' : 'Họ và tên'}
                  aria-invalid={fullNameError}
                  required
                  className={`w-full border-0 border-b bg-transparent px-0 py-2 text-base text-on-surface transition-colors focus:outline-none ${
                    fullNameError
                      ? 'border-error placeholder:text-error/70 focus:border-error'
                      : 'border-outline-variant placeholder:text-outline/60 focus:border-on-primary-fixed'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="register-email"
                  className={`mb-1 block text-xs font-semibold transition-colors ${
                    emailError ? 'text-error' : 'text-on-surface-variant'
                  }`}
                >
                  Email
                </label>
                <input
                  id="register-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="a@example.com"
                  aria-invalid={emailError}
                  required
                  className={`w-full border-0 border-b bg-transparent px-0 py-2 text-base text-on-surface transition-colors focus:outline-none ${
                    emailError
                      ? 'border-error placeholder:text-error/70 focus:border-error'
                      : 'border-outline-variant placeholder:text-outline/60 focus:border-on-primary-fixed'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="register-password"
                  className={`mb-1 block text-xs font-semibold transition-colors ${
                    passwordError ? 'text-error' : 'text-on-surface-variant'
                  }`}
                >
                  Mật khẩu
                </label>
                <div className="relative">
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Tối thiểu 8 ký tự, gồm chữ hoa & số"
                    aria-invalid={Boolean(passwordError)}
                    required
                    className={`w-full border-0 border-b bg-transparent py-2 pl-0 pr-9 text-base text-on-surface transition-colors focus:outline-none ${
                      passwordError
                        ? 'border-error placeholder:text-error/70 focus:border-error'
                        : 'border-outline-variant placeholder:text-outline/60 focus:border-on-primary-fixed'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={toggleShowPassword}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className={`absolute right-0 top-1/2 -translate-y-1/2 p-1 transition-colors ${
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
                <label
                  htmlFor="register-confirm-password"
                  className={`mb-1 block text-xs font-semibold transition-colors ${
                    confirmPasswordError ? 'text-error' : 'text-on-surface-variant'
                  }`}
                >
                  Xác nhận mật khẩu
                </label>
                <div className="relative">
                  <input
                    id="register-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Nhập lại mật khẩu"
                    aria-invalid={Boolean(confirmPasswordError)}
                    required
                    className={`w-full border-0 border-b bg-transparent py-2 pl-0 pr-9 text-base text-on-surface transition-colors focus:outline-none ${
                      confirmPasswordError
                        ? 'border-error placeholder:text-error/70 focus:border-error'
                        : 'border-outline-variant placeholder:text-outline/60 focus:border-on-primary-fixed'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={toggleShowConfirmPassword}
                    aria-label={
                      showConfirmPassword ? 'Ẩn xác nhận mật khẩu' : 'Hiện xác nhận mật khẩu'
                    }
                    className={`absolute right-0 top-1/2 -translate-y-1/2 p-1 transition-colors ${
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

              <div className="flex items-start gap-2.5 pt-1">
                <label
                  htmlFor="register-terms"
                  className={`inline-flex cursor-pointer select-none items-start gap-2.5 text-sm leading-snug transition-colors ${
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
                      className={`flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-tertiary peer-focus-visible:ring-offset-2 ${
                        acceptedTerms
                          ? 'border-tertiary bg-tertiary text-surface-container-lowest'
                          : termsError
                            ? 'border-error bg-surface-container-lowest text-transparent'
                            : 'border-outline-variant bg-surface-container-lowest text-transparent hover:border-tertiary/60'
                      }`}
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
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

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-3.5 text-sm font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
                </button>
              </div>
            </form>
          </div>

          {/* Bottom Mode Switcher pinned to bottom: left prompt, right CTA */}
          <div className="flex items-center justify-between gap-4 pt-4 text-sm text-on-surface-variant">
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
      <main className="grid min-h-[calc(100vh-3rem)] w-full max-w-[1400px] grid-cols-1 overflow-hidden rounded-[28px] border border-outline-variant/40 bg-surface-container-lowest lg:h-[calc(100vh-4rem)] lg:max-h-[860px] lg:grid-cols-2">
        <AuthRegisterCardContent />
      </main>
    </div>
  )
}
