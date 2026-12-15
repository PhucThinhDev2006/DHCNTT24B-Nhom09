import { useCallback, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import { getDashboardRouteForRole, useAuth } from '../context/authContextStore'
import type { AccountRole, AuthTestimonialStory } from '../types/auth'

export function useTestimonialCarousel(stories: readonly AuthTestimonialStory[]) {
  const [activeIndex, setActiveIndex] = useState(0)

  const handlePrev = useCallback(() => {
    setActiveIndex((current) => (current - 1 + stories.length) % stories.length)
  }, [stories.length])

  const handleNext = useCallback(() => {
    setActiveIndex((current) => (current + 1) % stories.length)
  }, [stories.length])

  return {
    activeStory: stories[activeIndex] ?? stories[0],
    handlePrev,
    handleNext,
  }
}

export function useLoginForm() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const [email, setEmailState] = useState('')
  const [password, setPasswordState] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [emailError, setEmailError] = useState(false)
  const [passwordError, setPasswordError] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const setEmail = useCallback((value: string) => {
    setEmailState(value)
    if (value.trim()) setEmailError(false)
    setErrorMessage(null)
  }, [])

  const setPassword = useCallback((value: string) => {
    setPasswordState(value)
    if (value.trim()) setPasswordError(false)
    setErrorMessage(null)
  }, [])

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (isSubmitting) return

      const missingEmail = !email.trim()
      const missingPassword = !password.trim()

      setEmailError(missingEmail)
      setPasswordError(missingPassword)
      setErrorMessage(null)

      if (missingEmail || missingPassword) {
        setFeedback(null)
        return
      }

      setIsSubmitting(true)
      try {
        const loggedInUser = await login(
          { email: email.trim(), password },
          rememberMe,
        )
        setFeedback(`Đăng nhập thành công! Chào mừng ${loggedInUser.displayName}.`)
        const redirectFrom = (location.state as { from?: string } | null)?.from
        const destination =
          redirectFrom && !redirectFrom.startsWith('/auth') && !redirectFrom.startsWith('/register')
            ? redirectFrom
            : getDashboardRouteForRole(loggedInUser.role)
        navigate(destination, { replace: true })
      } catch (err) {
        setEmailError(true)
        setPasswordError(true)
        setFeedback(null)
        setErrorMessage(
          err instanceof ApiError
            ? err.message
            : 'Đăng nhập thất bại. Vui lòng kiểm tra lại email và mật khẩu.',
        )
      } finally {
        setIsSubmitting(false)
      }
    },
    [email, isSubmitting, location.state, login, navigate, password, rememberMe],
  )

  return {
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
    toggleShowPassword: () => setShowPassword((prev) => !prev),
    handleSubmit,
  }
}

function validateStrongPassword(value: string): string | boolean {
  if (!value) return true
  if (value.length < 8) return 'Mật khẩu cần tối thiểu 8 ký tự.'
  if (!/[A-Z]/.test(value)) return 'Mật khẩu cần có ít nhất 1 chữ cái viết hoa (A-Z).'
  if (!/\d/.test(value)) return 'Mật khẩu cần có ít nhất 1 chữ số (0-9).'
  return false
}

export function useRegisterForm() {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [role, setRole] = useState<AccountRole>('cooperative')
  const [fullName, setFullNameState] = useState('')
  const [email, setEmailState] = useState('')
  const [password, setPasswordState] = useState('')
  const [confirmPassword, setConfirmPasswordState] = useState('')
  const [acceptedTerms, setAcceptedTermsState] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [fullNameError, setFullNameError] = useState(false)
  const [emailError, setEmailError] = useState(false)
  const [passwordError, setPasswordError] = useState<string | boolean>(false)
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | boolean>(false)
  const [termsError, setTermsError] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const setFullName = useCallback((value: string) => {
    setFullNameState(value)
    if (value.trim()) setFullNameError(false)
    setErrorMessage(null)
  }, [])

  const setEmail = useCallback((value: string) => {
    setEmailState(value)
    if (value.trim()) setEmailError(false)
    setErrorMessage(null)
  }, [])

  const setPassword = useCallback((value: string) => {
    setPasswordState(value)
    if (validateStrongPassword(value) === false) setPasswordError(false)
    setErrorMessage(null)
  }, [])

  const setConfirmPassword = useCallback((value: string) => {
    setConfirmPasswordState(value)
    if (value) setConfirmPasswordError(false)
    setErrorMessage(null)
  }, [])

  const setAcceptedTerms = useCallback((checked: boolean) => {
    setAcceptedTermsState(checked)
    if (checked) setTermsError(false)
  }, [])

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (isSubmitting) return

      const missingName = !fullName.trim()
      const missingEmail = !email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      const nextPasswordError = validateStrongPassword(password)
      const nextConfirmError: string | boolean = !confirmPassword
        ? true
        : password !== confirmPassword
          ? 'Mật khẩu xác nhận chưa khớp.'
          : false
      const missingTerms = !acceptedTerms

      setFullNameError(missingName)
      setEmailError(missingEmail)
      setPasswordError(nextPasswordError)
      setConfirmPasswordError(nextConfirmError)
      setTermsError(missingTerms)
      setErrorMessage(null)

      if (
        missingName ||
        missingEmail ||
        nextPasswordError ||
        nextConfirmError ||
        missingTerms
      ) {
        setFeedback(null)
        return
      }

      setIsSubmitting(true)
      try {
        const apiRole = role === 'cooperative' ? 'Cooperative' : 'Customer'
        const createdUser = await register({
          email: email.trim(),
          password,
          displayName: fullName.trim(),
          role: apiRole,
        })
        setFeedback(`Tạo tài khoản thành công cho ${createdUser.displayName}!`)
        navigate(getDashboardRouteForRole(createdUser.role), { replace: true })
      } catch (err) {
        setFeedback(null)
        if (err instanceof ApiError && (err.status === 409 || err.message.toLowerCase().includes('email'))) {
          setEmailError(true)
        }
        setErrorMessage(
          err instanceof ApiError
            ? err.message
            : 'Không thể tạo tài khoản. Vui lòng kiểm tra lại thông tin.',
        )
      } finally {
        setIsSubmitting(false)
      }
    },
    [acceptedTerms, confirmPassword, email, fullName, isSubmitting, navigate, password, register, role],
  )

  return {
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
    toggleShowPassword: () => setShowPassword((prev) => !prev),
    toggleShowConfirmPassword: () => setShowConfirmPassword((prev) => !prev),
    handleSubmit,
  }
}
