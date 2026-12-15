import { useCallback, useState, type FormEvent } from 'react'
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
  const [email, setEmailState] = useState('')
  const [password, setPasswordState] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [emailError, setEmailError] = useState(false)
  const [passwordError, setPasswordError] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)

  const setEmail = useCallback((value: string) => {
    setEmailState(value)
    if (value.trim()) setEmailError(false)
  }, [])

  const setPassword = useCallback((value: string) => {
    setPasswordState(value)
    if (value.trim()) setPasswordError(false)
  }, [])

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      const missingEmail = !email.trim()
      const missingPassword = !password.trim()

      setEmailError(missingEmail)
      setPasswordError(missingPassword)

      if (missingEmail || missingPassword) {
        setFeedback(null)
        return
      }

      setFeedback(`Đã tiếp nhận thông tin đăng nhập cho ${email.trim()}.`)
    },
    [email, password],
  )

  return {
    email,
    password,
    rememberMe,
    showPassword,
    emailError,
    passwordError,
    feedback,
    setEmail,
    setPassword,
    setRememberMe,
    toggleShowPassword: () => setShowPassword((prev) => !prev),
    handleSubmit,
  }
}

export function useRegisterForm() {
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
  const [feedback, setFeedback] = useState<string | null>(null)

  const setFullName = useCallback((value: string) => {
    setFullNameState(value)
    if (value.trim()) setFullNameError(false)
  }, [])

  const setEmail = useCallback((value: string) => {
    setEmailState(value)
    if (value.trim()) setEmailError(false)
  }, [])

  const setPassword = useCallback((value: string) => {
    setPasswordState(value)
    if (value.length >= 8) setPasswordError(false)
  }, [])

  const setConfirmPassword = useCallback((value: string) => {
    setConfirmPasswordState(value)
    if (value) setConfirmPasswordError(false)
  }, [])

  const setAcceptedTerms = useCallback((checked: boolean) => {
    setAcceptedTermsState(checked)
    if (checked) setTermsError(false)
  }, [])

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()

      const missingName = !fullName.trim()
      const missingEmail = !email.trim()
      const nextPasswordError: string | boolean = !password
        ? true
        : password.length < 8
          ? 'Mật khẩu cần tối thiểu 8 ký tự.'
          : false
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

      const roleText = role === 'cooperative' ? 'Hợp tác xã' : 'Khách hàng'
      setFeedback(`Đã khởi tạo hồ sơ ${roleText} cho ${fullName.trim()}.`)
    },
    [acceptedTerms, confirmPassword, email, fullName, password, role],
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
