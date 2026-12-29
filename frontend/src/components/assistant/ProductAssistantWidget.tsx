import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  Menu,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { Link, useLocation } from 'react-router-dom'
import {
  streamAssistantChat,
  type AssistantBatchLookup,
  type AssistantHistoryMessage,
  type AssistantProductCard,
} from '../../api/assistantApi'
import { ApiError } from '../../api/client'
import { useAuth } from '../../context/authContextStore'
import { useCart } from '../../context/cartContextStore'
import { formatVnd } from '../../data/checkoutData'
import { ORGANIC_EASE } from '../../lib/motion'
import {
  normalizeCertificationLabel,
  resolveCardImageSlot,
} from '../../utils/productImageMapper'
import { MagriMascot } from './MagriMascot'

type AssistantStage = 'greeting' | 'prompt' | 'chat'

interface ChatMessageItem {
  readonly id: string
  readonly role: 'user' | 'assistant'
  readonly content: string
  readonly products?: readonly AssistantProductCard[]
  readonly batchInfo?: AssistantBatchLookup | null
  readonly suggestions?: readonly string[]
  readonly mode?: string
  readonly isStreaming?: boolean
  readonly isError?: boolean
  readonly feedback?: 'like' | 'dislike'
}

interface ChatSessionItem {
  readonly id: string
  readonly title: string
  readonly messages: readonly ChatMessageItem[]
  readonly retryCount?: number
}

const SESSIONS_STORAGE_PREFIX = 'agritrace.assistant.sessions.v1'
const MAX_SAVED_SESSIONS = 20
const MAX_RETRY_ATTEMPTS = 5

function getSessionsStorageKey(userKey: string): string {
  return `${SESSIONS_STORAGE_PREFIX}:${userKey}`
}

let globalIdCounter = 1
function createUniqueId(prefix: string): string {
  const value = `${prefix}-${globalIdCounter}-${Math.random().toString(36).slice(2, 7)}`
  globalIdCounter += 1
  return value
}

function readStoredSessions(storageKey: string): readonly ChatSessionItem[] {
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (item): item is ChatSessionItem =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as ChatSessionItem).id === 'string' &&
          typeof (item as ChatSessionItem).title === 'string' &&
          Array.isArray((item as ChatSessionItem).messages) &&
          (item as ChatSessionItem).messages.length > 0,
      )
      .slice(0, MAX_SAVED_SESSIONS)
  } catch {
    return []
  }
}

function writeStoredSessions(storageKey: string, sessions: readonly ChatSessionItem[]): void {
  try {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify(sessions.slice(0, MAX_SAVED_SESSIONS)),
    )
  } catch {
    // Ignore storage quota errors
  }
}

function renderInlineMarkdown(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#0c2409]">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-[#15520d]/10 px-1 py-0.5 font-mono text-[11px] font-semibold text-[#15520d]"
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    return part
  })
}

function renderFormattedReply(content: string): ReactNode {
  const lines = content.split('\n')
  const hasBullets = lines.some((l) => /^\s*[-•]\s+/.test(l))
  if (!hasBullets) {
    return renderInlineMarkdown(content)
  }

  return (
    <div className="space-y-1">
      {lines.map((line, idx) => {
        const bulletMatch = /^\s*[-•]\s+(.*)$/.exec(line)
        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-0.5">
              <span
                aria-hidden="true"
                className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#15520d]/65"
              />
              <span className="flex-1">{renderInlineMarkdown(bulletMatch[1])}</span>
            </div>
          )
        }
        return line.trim() ? (
          <p key={idx}>{renderInlineMarkdown(line)}</p>
        ) : (
          <div key={idx} className="h-1" />
        )
      })}
    </div>
  )
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException
    ? error.name === 'AbortError'
    : error instanceof Error && error.name === 'AbortError'
}

interface QuickActionItem {
  readonly label: string
  readonly prompt: string
}

const GENERAL_PROMPT_HEADINGS: readonly string[] = [
  'Hôm nay bạn đang tìm gì?',
  'Chúng ta bắt đầu từ đâu nhỉ?',
  'Bắt đầu từ đâu nhỉ?',
  'Hôm nay bạn muốn Magri giúp gì cho bạn?',
  'Có gì mới không?',
  'Hôm nay của bạn như thế nào?',
]

const LATE_NIGHT_PROMPT_HEADINGS: readonly string[] = [
  'Khuya rồi, bạn còn thức à?',
  'Thức khuya à, cú đêm?',
]

function extractShortDisplayName(displayName?: string | null): string | null {
  const trimmed = displayName?.trim()
  if (!trimmed) return null
  const parts = trimmed.split(/\s+/)
  return parts[parts.length - 1] ?? trimmed
}

function getTimeContextualHeadings(displayName?: string | null): readonly string[] {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) {
    const shortName = extractShortDisplayName(displayName)
    return [shortName ? `Chào buổi sáng, ${shortName}!` : 'Chào buổi sáng!']
  }
  if (hour >= 12 && hour < 18) {
    return ['Buổi chiều của bạn như thế nào?']
  }
  if (hour >= 18 && hour < 22) {
    return ['Tối nay bạn đang tìm gì?']
  }
  return LATE_NIGHT_PROMPT_HEADINGS
}

function pickContextualPromptHeading(displayName?: string | null, previous?: string): string {
  const timeHeadings = getTimeContextualHeadings(displayName)
  const preferTime = Math.random() < (previous ? 0.5 : 0.65)
  const primaryPool = preferTime ? timeHeadings : GENERAL_PROMPT_HEADINGS
  const fallbackPool = preferTime ? GENERAL_PROMPT_HEADINGS : timeHeadings

  const primaryCandidates = previous
    ? primaryPool.filter((item) => item !== previous)
    : primaryPool
  if (primaryCandidates.length > 0) {
    return primaryCandidates[Math.floor(Math.random() * primaryCandidates.length)]
  }

  const fallbackCandidates = previous
    ? fallbackPool.filter((item) => item !== previous)
    : fallbackPool
  if (fallbackCandidates.length > 0) {
    return fallbackCandidates[Math.floor(Math.random() * fallbackCandidates.length)]
  }

  return timeHeadings[0] ?? GENERAL_PROMPT_HEADINGS[0]
}

const DEFAULT_QUICK_ACTIONS: readonly QuickActionItem[] = [
  {
    label: 'Đặc sản Miền Nam',
    prompt: 'Đặc sản miền Nam đạt GlobalGAP?',
  },
  {
    label: 'Quà dưới 200k',
    prompt: 'Gợi ý quà biếu nông sản dưới 200k',
  },
  {
    label: 'Trà & Cà phê sạch',
    prompt: 'Có loại trà hoặc cà phê nào ngon?',
  },
  {
    label: 'Kiểm tra tem QR',
    prompt: 'Cách kiểm tra tem QR an toàn?',
  },
]

const HIDDEN_ROUTE_PREFIXES = [
  '/cooperative',
  '/staff',
  '/admin',
  '/auth',
  '/register',
  '/login',
  '/403',
  '/404',
  '/500',
]

function extractProductIdFromPath(pathname: string): string | null {
  const match = /^\/products\/([0-9a-f-]{36})$/i.exec(pathname)
  return match ? match[1] : null
}

export function ProductAssistantWidget() {
  const location = useLocation()
  const { user, isAuthenticated } = useAuth()
  const { addItem } = useCart()
  const activeUserName = isAuthenticated ? user?.displayName : null
  const canQuickAddCart = !isAuthenticated || user?.role.toLowerCase() === 'customer'
  const userStorageKey = useMemo(
    () =>
      getSessionsStorageKey(
        isAuthenticated ? (user?.id ?? user?.email ?? 'member') : 'guest',
      ),
    [isAuthenticated, user?.email, user?.id],
  )
  const [isOpen, setIsOpen] = useState(false)
  const [isLauncherHovered, setIsLauncherHovered] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState<boolean>(
    () => typeof window !== 'undefined' && window.scrollY > 360,
  )
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [stage, setStage] = useState<AssistantStage>('greeting')
  const [promptHeading, setPromptHeading] = useState<string>(() =>
    pickContextualPromptHeading(activeUserName),
  )
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [sessions, setSessions] = useState<readonly ChatSessionItem[]>(() =>
    readStoredSessions(userStorageKey),
  )
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const [messages, setMessages] = useState<readonly ChatMessageItem[]>([])
  const [retryCount, setRetryCount] = useState(0)
  const [retryingMessageId, setRetryingMessageId] = useState<string | null>(null)
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null)
  const [addedProductId, setAddedProductId] = useState<string | null>(null)

  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const copyTimerRef = useRef<number | null>(null)
  const addedTimerRef = useRef<number | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const prevStorageKeyRef = useRef<string>(userStorageKey)
  const suggestionsStripRef = useRef<HTMLDivElement | null>(null)

  const cancelInFlightRequest = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setIsSending(false)
    setRetryingMessageId(null)
  }

  // Isolate saved chat sessions whenever user logs in / out / switches account
  useEffect(() => {
    if (prevStorageKeyRef.current === userStorageKey) return
    prevStorageKeyRef.current = userStorageKey
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setIsSending(false)
    setRetryingMessageId(null)
    setSessions(readStoredSessions(userStorageKey))
    setActiveSessionId(null)
    setMessages([])
    setRetryCount(0)
    setStage('greeting')
  }, [userStorageKey])
  const dragStateRef = useRef<{
    isDown: boolean
    startX: number
    startScrollLeft: number
    didDrag: boolean
  }>({ isDown: false, startX: 0, startScrollLeft: 0, didDrag: false })

  const isHidden = useMemo(
    () => HIDDEN_ROUTE_PREFIXES.some((prefix) => location.pathname.startsWith(prefix)),
    [location.pathname],
  )

  useEffect(() => {
    const handleScroll = () => {
      const next = window.scrollY > 360
      setShowScrollTop((prev) => (prev === next ? prev : next))
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const currentProductId = useMemo(
    () => extractProductIdFromPath(location.pathname),
    [location.pathname],
  )

  const quickActions = useMemo<readonly QuickActionItem[]>(() => {
    if (!currentProductId) return DEFAULT_QUICK_ACTIONS
    return [
      {
        label: 'Hỏi món đang xem',
        prompt: 'Sản phẩm này bảo quản thế nào và còn bao nhiêu hàng?',
      },
      ...DEFAULT_QUICK_ACTIONS.slice(1),
    ]
  }, [currentProductId])

  function upsertSavedSession(
    sessionId: string,
    nextMessages: readonly ChatMessageItem[],
    nextRetryCount?: number,
  ) {
    const firstUserText = nextMessages.find((m) => m.role === 'user')?.content.trim()
    if (!firstUserText) return

    setSessions((prev) => {
      const existing = prev.find((s) => s.id === sessionId)
      const updated: ChatSessionItem = {
        id: sessionId,
        title: existing?.title || firstUserText,
        messages: nextMessages,
        retryCount: nextRetryCount ?? existing?.retryCount ?? retryCount,
      }
      const next = [updated, ...prev.filter((s) => s.id !== sessionId)].slice(
        0,
        MAX_SAVED_SESSIONS,
      )
      writeStoredSessions(userStorageKey, next)
      return next
    })
  }

  useEffect(() => {
    if (!isOpen || stage === 'greeting' || isSidebarOpen) return
    const timer = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 240)
    return () => window.clearTimeout(timer)
  }, [isOpen, stage, isSidebarOpen])

  useEffect(() => {
    const el = scrollContainerRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [messages, isSending, isOpen, stage])

  useEffect(() => {
    if (!isOpen) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (isSidebarOpen) {
          setIsSidebarOpen(false)
        } else {
          setIsOpen(false)
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isSidebarOpen])

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
        abortControllerRef.current = null
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current)
      }
    }
  }, [])

  if (isHidden) {
    return null
  }

  function handleQuickAddToCart(
    event: React.MouseEvent<HTMLButtonElement>,
    product: AssistantProductCard,
  ) {
    event.preventDefault()
    event.stopPropagation()
    if (!product.defaultBatchId || product.availableQuantity <= 0) return

    const slot = resolveCardImageSlot(product.name, product.productId, product.primaryImageUrl)
    const primaryCert =
      product.certifications.length > 0
        ? normalizeCertificationLabel(product.certifications[0])
        : 'Đạt chuẩn'

    addItem({
      id: `${product.productId}-${product.defaultBatchId}`,
      batchId: product.defaultBatchId,
      productId: product.productId,
      productName: product.name,
      batchCode: product.defaultBatchCode ?? 'LOT-ACTIVE',
      originLabel: `${product.provinceName} · ${product.cooperativeName}`,
      originRegionId: product.regionId ?? 1,
      badgeLabel: primaryCert,
      badgeTone: primaryCert.toLowerCase().includes('globalgap') ? 'mint' : 'sage',
      unitPrice: product.price,
      unitLabel: `/ ${product.unit}`,
      stockUnitLabel: product.unit,
      availableStock: product.availableQuantity,
      quantity: 1,
      imageSlot: slot,
    })

    setAddedProductId(product.productId)
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current)
    }
    addedTimerRef.current = window.setTimeout(() => {
      setAddedProductId(null)
      addedTimerRef.current = null
    }, 1500)
  }

  async function handleSend(rawText: string) {
    const trimmed = rawText.trim()
    if (!trimmed || isSending) return

    cancelInFlightRequest()
    const controller = new AbortController()
    abortControllerRef.current = controller

    const sessionId = activeSessionId ?? createUniqueId('session')
    if (!activeSessionId) {
      setActiveSessionId(sessionId)
    }

    const userMsg: ChatMessageItem = {
      id: createUniqueId('user'),
      role: 'user',
      content: trimmed,
    }
    const streamingMsgId = createUniqueId('assistant')

    const historyPayload: AssistantHistoryMessage[] = messages
      .filter((m) => !m.isError && !m.isStreaming)
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }))

    const messagesWithUser = [...messages, userMsg]
    setStage('chat')
    setIsSidebarOpen(false)
    setMessages(messagesWithUser)
    upsertSavedSession(sessionId, messagesWithUser)
    setInput('')
    setIsSending(true)

    let streamedText = ''
    try {
      const response = await streamAssistantChat(
        {
          message: trimmed,
          currentProductId,
          history: historyPayload,
        },
        (delta) => {
          if (controller.signal.aborted) return
          streamedText += delta
          setMessages([
            ...messagesWithUser,
            {
              id: streamingMsgId,
              role: 'assistant',
              content: streamedText,
              isStreaming: true,
            },
          ])
        },
        controller.signal,
      )

      if (controller.signal.aborted) return

      const assistantMsg: ChatMessageItem = {
        id: streamingMsgId,
        role: 'assistant',
        content: response.reply,
        products: response.products,
        batchInfo: response.batchInfo,
        suggestions: response.suggestedQuestions,
        mode: response.mode,
      }
      const nextMessages = [...messagesWithUser, assistantMsg]
      setMessages(nextMessages)
      upsertSavedSession(sessionId, nextMessages)
    } catch (error) {
      if (isAbortError(error) || controller.signal.aborted) return

      const detail =
        error instanceof ApiError
          ? error.message
          : 'Không thể kết nối trợ lý lúc này. Vui lòng thử lại sau.'
      const errorMsg: ChatMessageItem = {
        id: createUniqueId('error'),
        role: 'assistant',
        content: detail,
        isError: true,
      }
      const nextMessages = [...messagesWithUser, errorMsg]
      setMessages(nextMessages)
      upsertSavedSession(sessionId, nextMessages)
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null
        setIsSending(false)
      }
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void handleSend(input)
  }

  function handleOpenPrompt() {
    setPromptHeading((prev) => pickContextualPromptHeading(activeUserName, prev))
    setStage('prompt')
  }

  function handleStartNewChat() {
    cancelInFlightRequest()
    setActiveSessionId(null)
    setMessages([])
    setRetryCount(0)
    setCopiedMessageId(null)
    setInput('')
    setIsSidebarOpen(false)
    setPromptHeading((prev) => pickContextualPromptHeading(activeUserName, prev))
    setStage('prompt')
  }

  function handleSelectSession(session: ChatSessionItem) {
    cancelInFlightRequest()
    setActiveSessionId(session.id)
    setMessages(session.messages)
    setRetryCount(session.retryCount ?? 0)
    setCopiedMessageId(null)
    setInput('')
    setStage('chat')
    setIsSidebarOpen(false)
  }

  function handleDeleteSession(event: React.MouseEvent, sessionId: string) {
    event.stopPropagation()
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== sessionId)
      writeStoredSessions(userStorageKey, next)
      return next
    })
    if (activeSessionId === sessionId) {
      cancelInFlightRequest()
      setActiveSessionId(null)
      setMessages([])
      setRetryCount(0)
      setPromptHeading((prev) => pickContextualPromptHeading(activeUserName, prev))
      setStage('prompt')
    }
  }

  function handleBackToGreeting() {
    cancelInFlightRequest()
    setActiveSessionId(null)
    setMessages([])
    setRetryCount(0)
    setCopiedMessageId(null)
    setInput('')
    setIsSidebarOpen(false)
    setStage('greeting')
  }

  function handleToggleFeedback(messageId: string, kind: 'like' | 'dislike') {
    const nextMessages = messages.map((item) => {
      if (item.id !== messageId) return item
      return {
        ...item,
        feedback: item.feedback === kind ? undefined : kind,
      }
    })
    setMessages(nextMessages)
    if (activeSessionId) {
      upsertSavedSession(activeSessionId, nextMessages)
    }
  }

  async function handleCopyMessage(messageId: string, text: string) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = text
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
      }
      setCopiedMessageId(messageId)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedMessageId(null)
        copyTimerRef.current = null
      }, 1600)
    } catch {
      // Ignore clipboard permission errors
    }
  }

  async function handleRetryMessage(assistantMessageId: string) {
    if (isSending || retryCount >= MAX_RETRY_ATTEMPTS) return

    const assistantIndex = messages.findIndex((m) => m.id === assistantMessageId)
    if (assistantIndex <= 0) return

    let userIndex = -1
    for (let i = assistantIndex - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'user') {
        userIndex = i
        break
      }
    }
    if (userIndex < 0) return

    const promptText = messages[userIndex].content
    const nextRetryCount = retryCount + 1
    const baseMessages = messages.slice(0, assistantIndex)
    const historyPayload: AssistantHistoryMessage[] = messages
      .slice(0, userIndex)
      .filter((m) => !m.isError)
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }))

    cancelInFlightRequest()
    const controller = new AbortController()
    abortControllerRef.current = controller

    const streamingMsgId = createUniqueId('assistant')
    setRetryCount(nextRetryCount)
    setRetryingMessageId(assistantMessageId)
    setMessages(baseMessages)
    setIsSending(true)

    const sessionId = activeSessionId ?? createUniqueId('session')
    if (!activeSessionId) {
      setActiveSessionId(sessionId)
    }

    let streamedText = ''
    try {
      const response = await streamAssistantChat(
        {
          message: promptText,
          currentProductId,
          history: historyPayload,
        },
        (delta) => {
          if (controller.signal.aborted) return
          streamedText += delta
          setMessages([
            ...baseMessages,
            {
              id: streamingMsgId,
              role: 'assistant',
              content: streamedText,
              isStreaming: true,
            },
          ])
        },
        controller.signal,
      )

      if (controller.signal.aborted) return

      const regeneratedMsg: ChatMessageItem = {
        id: streamingMsgId,
        role: 'assistant',
        content: response.reply,
        products: response.products,
        batchInfo: response.batchInfo,
        suggestions: response.suggestedQuestions,
        mode: response.mode,
      }
      const nextMessages = [...baseMessages, regeneratedMsg]
      setMessages(nextMessages)
      upsertSavedSession(sessionId, nextMessages, nextRetryCount)
    } catch (error) {
      if (isAbortError(error) || controller.signal.aborted) return

      const detail =
        error instanceof ApiError
          ? error.message
          : 'Không thể kết nối trợ lý lúc này. Vui lòng thử lại sau.'
      const errorMsg: ChatMessageItem = {
        id: createUniqueId('error'),
        role: 'assistant',
        content: detail,
        isError: true,
      }
      const nextMessages = [...baseMessages, errorMsg]
      setMessages(nextMessages)
      upsertSavedSession(sessionId, nextMessages, nextRetryCount)
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null
        setIsSending(false)
        setRetryingMessageId(null)
      }
    }
  }

  function handleSuggestionsWheel(event: React.WheelEvent<HTMLDivElement>) {
    const el = suggestionsStripRef.current
    if (!el) return
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
      el.scrollLeft += event.deltaY
    }
  }

  function handleSuggestionsMouseDown(event: React.MouseEvent<HTMLDivElement>) {
    const el = suggestionsStripRef.current
    if (!el) return
    dragStateRef.current = {
      isDown: true,
      startX: event.pageX,
      startScrollLeft: el.scrollLeft,
      didDrag: false,
    }
  }

  function handleSuggestionsMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    const state = dragStateRef.current
    const el = suggestionsStripRef.current
    if (!state.isDown || !el) return
    const deltaX = event.pageX - state.startX
    if (Math.abs(deltaX) > 5) {
      state.didDrag = true
    }
    el.scrollLeft = state.startScrollLeft - deltaX
  }

  function handleSuggestionsMouseEnd() {
    dragStateRef.current.isDown = false
  }

  const isGreeting = stage === 'greeting'
  const isPrompt = stage === 'prompt'
  const isChat = stage === 'chat'

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end gap-3.5">
      <AnimatePresence>
        {isOpen && (
          <LayoutGroup id="agri-assistant-morph">
            <motion.section
              key="agri-assistant-card"
              aria-label="Trợ lý tư vấn sản phẩm Magri"
              initial={{ opacity: 0, y: 18, scale: 0.94, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: 14, scale: 0.95, filter: 'blur(6px)' }}
              transition={{ duration: 0.34, ease: ORGANIC_EASE }}
              className={`relative flex w-[min(376px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[34px] border-[1.5px] border-[#111311] bg-white text-[#10260d] transition-[height] duration-300 ${
                isChat
                  ? 'h-[min(560px,calc(100vh-6.5rem))]'
                  : 'h-[min(430px,calc(100vh-6.5rem))]'
              }`}
              style={{
                boxShadow:
                  '0 28px 64px -14px rgba(21, 82, 13, 0.24), 0 12px 28px -10px rgba(10, 121, 70, 0.16)',
              }}
            >
              {/* Top Controls Bar */}
              <div className="relative z-20 flex items-center justify-between px-5 pt-3.5 pb-1.5">
                {!isGreeting ? (
                  <div className="flex h-12 items-center">
                    <button
                      type="button"
                      onClick={handleBackToGreeting}
                      title="Quay về màn hình chào"
                      className="group flex items-center rounded-full pr-2 text-left transition-opacity hover:opacity-85"
                    >
                      <AnimatePresence initial={false}>
                        {!isChat && (
                          <motion.div
                            key="header-mascot"
                            initial={{ opacity: 1, width: 56, marginRight: 8, x: 0 }}
                            animate={{ opacity: 1, width: 56, marginRight: 8, x: 0 }}
                            exit={{
                              opacity: 0,
                              x: -24,
                              width: 0,
                              marginRight: 0,
                              filter: 'blur(3px)',
                            }}
                            transition={{ duration: 0.36, ease: ORGANIC_EASE }}
                            className="flex shrink-0 items-center justify-center overflow-visible"
                          >
                            <MagriMascot
                              variant="idle"
                              size="sm"
                              layoutId="magri-mascot"
                              flightBlur
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <motion.p
                        layout
                        transition={{ duration: 0.36, ease: ORGANIC_EASE }}
                        className="text-[14px] font-bold tracking-[-0.015em] text-[#0e2a0b]"
                      >
                        Magri
                      </motion.p>
                    </button>
                  </div>
                ) : (
                  <span className="h-10" aria-hidden="true" />
                )}

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSidebarOpen(false)
                      setIsOpen(false)
                    }}
                    title="Đóng trợ lý"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/75 text-[#275122] backdrop-blur-md transition-colors hover:bg-white hover:text-[#15520d]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Conversation History Bottom Sheet (slides bottom -> top) */}
              <AnimatePresence>
                {isSidebarOpen && (
                  <>
                    <motion.div
                      key="sidebar-backdrop"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      onClick={() => setIsSidebarOpen(false)}
                      className="absolute inset-0 z-30 bg-[#0d2a0a]/14 backdrop-blur-[2px]"
                    />
                    <motion.aside
                      key="sidebar-drawer"
                      aria-label="Lịch sử hoạt động"
                      initial={{ y: '100%' }}
                      animate={{ y: 0 }}
                      exit={{ y: '100%' }}
                      transition={{ duration: 0.3, ease: ORGANIC_EASE }}
                      className="absolute inset-x-0 bottom-0 z-40 flex max-h-[78%] flex-col rounded-t-[28px] rounded-b-[34px] border-t border-white/70 bg-white/62 px-5 pt-4 pb-4 backdrop-blur-2xl backdrop-saturate-150"
                      style={{
                        boxShadow:
                          '0 -16px 38px -12px rgba(21, 82, 13, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
                      }}
                    >
                      <div className="relative flex items-center justify-center">
                        <h3 className="text-center text-[15px] font-bold tracking-[-0.015em] text-[#0e2a0b]">
                          Lịch sử hoạt động
                        </h3>
                        <button
                          type="button"
                          onClick={() => setIsSidebarOpen(false)}
                          aria-label="Đóng lịch sử hoạt động"
                          title="Đóng"
                          className="absolute right-0 inline-flex items-center justify-center p-1 text-[#275122] transition-opacity hover:opacity-65"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mt-3 mb-1.5 text-[11.5px] font-semibold text-[#42663e]">
                        Trò chuyện
                      </p>

                      <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
                        {sessions.length === 0 ? (
                          <p className="py-4 text-center text-xs text-[#557350]">
                            Chưa có hội thoại cũ
                          </p>
                        ) : (
                          <div className="divide-y divide-[#15520d]/12">
                            {sessions.map((session) => {
                              const isActive = session.id === activeSessionId
                              return (
                                <div
                                  key={session.id}
                                  className={`group flex items-center gap-1 py-0.5 transition-colors ${
                                    isActive
                                      ? 'text-[#15520d]'
                                      : 'text-[#1d331a] hover:text-[#15520d]'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleSelectSession(session)}
                                    title={session.title}
                                    className={`min-w-0 flex-1 truncate rounded-lg px-2 py-2.5 text-left text-xs transition-colors hover:bg-white/45 ${
                                      isActive ? 'font-bold' : 'font-medium'
                                    }`}
                                  >
                                    {session.title}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(event) => handleDeleteSession(event, session.id)}
                                    aria-label="Xóa hội thoại"
                                    title="Xóa hội thoại"
                                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#5a7656] opacity-0 transition-opacity group-hover:opacity-100 hover:bg-white/75 hover:text-[#ba1a1a]"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </div>

                      <div className="pt-3">
                        <button
                          type="button"
                          onClick={handleStartNewChat}
                          className="flex w-full items-center justify-center gap-2 rounded-full border border-[#15520d]/30 bg-white/78 px-4 py-2.5 text-[13px] font-semibold text-[#15520d] transition-colors hover:border-[#15520d] hover:bg-[#15520d] hover:text-white"
                        >
                          <Plus className="h-4 w-4 shrink-0" />
                          <span>Chat mới</span>
                        </button>
                      </div>
                    </motion.aside>
                  </>
                )}
              </AnimatePresence>

              {/* Dynamic Content Body */}
              <div className="relative z-10 flex min-h-0 flex-1 flex-col">
                {/* STATE 1: GREETING (Matches 0:00 - 0:02) */}
                {isGreeting && (
                  <div className="flex flex-1 flex-col items-center justify-between px-7 pt-4 pb-8 text-center">
                    <div className="flex flex-col items-center">
                      <MagriMascot
                        variant="idle"
                        size="lg"
                        layoutId="magri-mascot"
                      />

                      <motion.h2
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.36, delay: 0.1, ease: ORGANIC_EASE }}
                        className="mt-5 text-[26px] font-bold tracking-[-0.025em] text-[#0d2a0a]"
                      >
                        Xin chào, mình là Magri
                      </motion.h2>
                      <motion.p
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.36, delay: 0.16, ease: ORGANIC_EASE }}
                        className="mt-1.5 text-[13.5px] font-medium text-[#3d6439]"
                      >
                        Trợ lý AI của bạn
                      </motion.p>
                    </div>

                    <motion.button
                      type="button"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.36, delay: 0.22, ease: ORGANIC_EASE }}
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleOpenPrompt}
                      className="group inline-flex items-center gap-2 rounded-full bg-[#15520d] px-6 py-3 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1f6b15]"
                      style={{
                        boxShadow:
                          '0 12px 28px -8px rgba(21, 82, 13, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.28)',
                      }}
                    >
                      <span>Chat với Magri</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </motion.button>
                  </div>
                )}

                {/* STATE 2: TASK SELECTION PROMPT */}
                {isPrompt && (
                  <motion.div
                    key="stage-prompt"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.32, delay: 0.08, ease: ORGANIC_EASE }}
                    className="flex flex-1 flex-col justify-between px-5 pt-4 pb-5"
                  >
                    <div className="flex flex-1 items-center px-1 pt-2">
                      <h2
                        aria-label={promptHeading}
                        className="flex flex-wrap gap-x-[0.28em] gap-y-0.5 text-left text-[20px] leading-[1.35] font-bold tracking-[-0.02em] text-[#111311]"
                      >
                        {promptHeading.split(' ').map((word, index) => (
                          <span
                            key={`${promptHeading}-${word}-${index}`}
                            className="inline-block overflow-hidden py-0.5"
                          >
                            <motion.span
                              initial={{ opacity: 0, y: '100%' }}
                              animate={{ opacity: 1, y: '0%' }}
                              transition={{
                                duration: 0.38,
                                delay: 0.06 + index * 0.045,
                                ease: ORGANIC_EASE,
                              }}
                              className="inline-block"
                            >
                              {word}
                            </motion.span>
                          </span>
                        ))}
                      </h2>
                    </div>

                    <div className="space-y-3">
                      {/* Suggestions from Magri (single horizontal scrollable row with edge fade) */}
                      <div className="space-y-1.5">
                        <p className="px-0.5 text-[11.5px] font-semibold text-[#42663e]">
                          Gợi ý từ Magri
                        </p>
                        <div
                          ref={suggestionsStripRef}
                          onWheel={handleSuggestionsWheel}
                          onMouseDown={handleSuggestionsMouseDown}
                          onMouseMove={handleSuggestionsMouseMove}
                          onMouseUp={handleSuggestionsMouseEnd}
                          onMouseLeave={handleSuggestionsMouseEnd}
                          className="-mx-2 flex cursor-grab flex-nowrap gap-2 overflow-x-auto px-4 py-1 select-none active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                          style={{
                            maskImage:
                              'linear-gradient(to right, transparent 0%, black 22px, black calc(100% - 22px), transparent 100%)',
                            WebkitMaskImage:
                              'linear-gradient(to right, transparent 0%, black 22px, black calc(100% - 22px), transparent 100%)',
                          }}
                        >
                          {quickActions.map((item, idx) => (
                            <motion.button
                              key={item.label}
                              type="button"
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 0.28,
                                delay: 0.14 + idx * 0.045,
                                ease: ORGANIC_EASE,
                              }}
                              whileHover={{ y: -1.5 }}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => {
                                if (dragStateRef.current.didDrag) {
                                  dragStateRef.current.didDrag = false
                                  return
                                }
                                void handleSend(item.prompt)
                              }}
                              className="shrink-0 whitespace-nowrap rounded-2xl rounded-br-none border border-[#15520d]/25 bg-white/75 px-3 py-1.5 text-left text-[12px] font-medium text-[#154510] backdrop-blur-sm transition-colors hover:border-[#15520d] hover:bg-[#15520d] hover:text-white"
                            >
                              {item.label}
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      {/* Bottom Row: Hamburger History Button (always visible left) + Expanding Search Pill */}
                      <form onSubmit={handleSubmit} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsSidebarOpen((prev) => !prev)}
                        title="Lịch sử hoạt động"
                        aria-label="Mở lịch sử hoạt động"
                        aria-expanded={isSidebarOpen}
                        className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#15520d]/15 bg-white/90 text-[#15520d] backdrop-blur-xl transition-colors hover:border-[#15520d]/40 hover:bg-white"
                        style={{
                          boxShadow:
                            '0 10px 26px -10px rgba(21, 82, 13, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
                        }}
                      >
                        <Menu className="h-[18px] w-[18px]" />
                      </button>

                      <div className="flex min-w-0 flex-1 justify-start">
                        <motion.div
                          initial={{ width: 46, opacity: 0.9 }}
                          animate={{ width: '100%', opacity: 1 }}
                          transition={{
                            width: { duration: 0.58, delay: 0.16, ease: ORGANIC_EASE },
                            opacity: { duration: 0.22, delay: 0.12 },
                          }}
                          className="flex h-12 items-center gap-2 overflow-hidden rounded-full border border-[#15520d]/15 bg-white/88 py-1.5 pr-1.5 pl-3.5 backdrop-blur-xl transition-colors focus-within:border-[#15520d]/45 focus-within:bg-white"
                          style={{
                            boxShadow:
                              '0 10px 26px -10px rgba(21, 82, 13, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
                          }}
                        >
                          <Search className="h-4 w-4 shrink-0 text-[#15520d]" aria-hidden="true" />
                          <motion.input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(event) => setInput(event.target.value)}
                            placeholder="Ask Magri anything..."
                            maxLength={600}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.28, delay: 0.44, ease: ORGANIC_EASE }}
                            className="min-w-0 flex-1 bg-transparent text-[13px] text-[#0e2a0b] caret-[#15520d] outline-none placeholder:text-[#4c7147]"
                          />
                          <motion.button
                            type="submit"
                            disabled={!input.trim() || isSending}
                            aria-label="Gửi câu hỏi"
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.24, delay: 0.5, ease: ORGANIC_EASE }}
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#15520d] text-white transition-all hover:bg-[#1f6b15] disabled:bg-[#15520d]/25"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </motion.button>
                        </motion.div>
                      </div>
                    </form>
                    </div>
                  </motion.div>
                )}

                {/* STATE 3: LIVE CONVERSATION WITH REAL PRODUCT CARDS */}
                {isChat && (
                  <motion.div
                    key="stage-chat"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.24, ease: ORGANIC_EASE }}
                    className="flex min-h-0 flex-1 flex-col"
                  >
                    <div
                      ref={scrollContainerRef}
                      className="flex-1 space-y-3 overflow-y-auto px-4 pt-6 pb-5"
                      style={{
                        maskImage:
                          'linear-gradient(to bottom, transparent 0%, black 38px, black calc(100% - 20px), transparent 100%)',
                        WebkitMaskImage:
                          'linear-gradient(to bottom, transparent 0%, black 38px, black calc(100% - 20px), transparent 100%)',
                      }}
                    >
                      {messages.map((msg) =>
                        msg.role === 'user' ? (
                          <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 26, scale: 0.94, filter: 'blur(4px)' }}
                            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                            transition={{ duration: 0.38, ease: ORGANIC_EASE }}
                            style={{ transformOrigin: 'bottom right' }}
                            className="flex flex-col items-end gap-2"
                          >
                            <div
                              className="max-w-[85%] rounded-[20px] rounded-br-md bg-[#15520d] px-3.5 py-2.5 text-[12.5px] leading-relaxed whitespace-pre-line text-white"
                              style={{
                                boxShadow: '0 8px 18px -8px rgba(21, 82, 13, 0.45)',
                              }}
                            >
                              {msg.content}
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.24, ease: ORGANIC_EASE }}
                            className="flex flex-col items-start gap-1.5"
                          >
                            <MagriMascot
                              variant={msg.isError ? 'idle' : 'smile'}
                              size="xs"
                              className="ml-0.5"
                            />

                            <div className="flex w-full min-w-0 flex-col items-start gap-2">
                              <div
                                className={`max-w-[90%] rounded-[20px] rounded-tl-md px-3.5 py-2.5 text-[12.5px] leading-relaxed ${
                                  msg.isError
                                    ? 'border border-[#ba1a1a]/25 bg-[#ffdad6]/85 text-[#7a1010]'
                                    : 'border border-[#15520d]/10 bg-white/92 text-[#122b0f] backdrop-blur-md'
                                }`}
                                style={{
                                  boxShadow: '0 6px 16px -10px rgba(21, 82, 13, 0.16)',
                                }}
                              >
                                {renderFormattedReply(msg.content)}
                                {msg.isStreaming && (
                                  <span
                                    aria-hidden="true"
                                    className="ml-1 inline-block h-3 w-1 animate-pulse rounded-full bg-[#15520d]/65 align-middle"
                                  />
                                )}
                              </div>

                              {!msg.isError && !msg.isStreaming && (
                                <div className="flex items-center gap-2.5 pl-1 pt-0.5">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleFeedback(msg.id, 'like')}
                                    aria-label="Hữu ích"
                                    title="Hữu ích"
                                    className={`inline-flex items-center justify-center p-0.5 transition-colors ${
                                      msg.feedback === 'like'
                                        ? 'text-[#111311]'
                                        : 'text-black/40 hover:text-black/80'
                                    }`}
                                  >
                                    <ThumbsUp
                                      className="h-3.5 w-3.5"
                                      strokeWidth={msg.feedback === 'like' ? 2.2 : 1.85}
                                      fill={msg.feedback === 'like' ? 'currentColor' : 'none'}
                                    />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleToggleFeedback(msg.id, 'dislike')}
                                    aria-label="Chưa hữu ích"
                                    title="Chưa hữu ích"
                                    className={`inline-flex items-center justify-center p-0.5 transition-colors ${
                                      msg.feedback === 'dislike'
                                        ? 'text-[#111311]'
                                        : 'text-black/40 hover:text-black/80'
                                    }`}
                                  >
                                    <ThumbsDown
                                      className="h-3.5 w-3.5"
                                      strokeWidth={msg.feedback === 'dislike' ? 2.2 : 1.85}
                                      fill={msg.feedback === 'dislike' ? 'currentColor' : 'none'}
                                    />
                                  </button>

                                  <button
                                    type="button"
                                    disabled={isSending || retryCount >= MAX_RETRY_ATTEMPTS}
                                    onClick={() => void handleRetryMessage(msg.id)}
                                    aria-label="Thử lại câu trả lời"
                                    title={
                                      retryCount >= MAX_RETRY_ATTEMPTS
                                        ? `Đã đạt giới hạn thử lại (${MAX_RETRY_ATTEMPTS}/${MAX_RETRY_ATTEMPTS})`
                                        : `Thử lại (còn ${MAX_RETRY_ATTEMPTS - retryCount} lần)`
                                    }
                                    className={`inline-flex items-center justify-center p-0.5 transition-colors ${
                                      retryingMessageId === msg.id
                                        ? 'text-[#111311]'
                                        : 'text-black/40 hover:text-black/80 disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:text-black/40'
                                    }`}
                                  >
                                    <RefreshCw
                                      className={`h-3.5 w-3.5 ${
                                        retryingMessageId === msg.id ? 'animate-spin' : ''
                                      }`}
                                      strokeWidth={retryingMessageId === msg.id ? 2.3 : 1.85}
                                    />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => void handleCopyMessage(msg.id, msg.content)}
                                    aria-label="Sao chép nội dung"
                                    title={copiedMessageId === msg.id ? 'Đã sao chép' : 'Sao chép'}
                                    className={`inline-flex items-center justify-center p-0.5 transition-colors ${
                                      copiedMessageId === msg.id
                                        ? 'text-[#111311]'
                                        : 'text-black/40 hover:text-black/80'
                                    }`}
                                  >
                                    {copiedMessageId === msg.id ? (
                                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                                    ) : (
                                      <Copy className="h-3.5 w-3.5" strokeWidth={1.85} />
                                    )}
                                  </button>
                                </div>
                              )}

                              {msg.batchInfo && (
                                <div
                                  className={`w-full rounded-2xl border p-3 text-xs ${
                                    msg.batchInfo.isRecalled
                                      ? 'border-red-300 bg-red-50/90 text-red-900'
                                      : msg.batchInfo.isExpired
                                        ? 'border-amber-300 bg-amber-50/90 text-amber-900'
                                        : 'border-[#15520d]/20 bg-[#f3f8ef] text-[#10260d]'
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-1.5 font-bold">
                                      {msg.batchInfo.isRecalled ? (
                                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-600" />
                                      ) : (
                                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#15520d]" />
                                      )}
                                      <span>
                                        {msg.batchInfo.isRecalled
                                          ? 'Cảnh báo thu hồi'
                                          : msg.batchInfo.isExpired
                                            ? 'Lô đã hết hạn'
                                            : 'Lô hàng hợp lệ'}
                                      </span>
                                    </div>
                                    <span className="rounded-md bg-white/80 px-1.5 py-0.5 font-mono text-[10px] font-bold">
                                      {msg.batchInfo.batchCode}
                                    </span>
                                  </div>
                                  <p className="mt-1 font-semibold">{msg.batchInfo.productName}</p>
                                  <p className="mt-0.5 text-[11px] opacity-80">
                                    {msg.batchInfo.cooperativeName} · {msg.batchInfo.provinceName} ·{' '}
                                    {msg.batchInfo.farmingLogCount} nhật ký canh tác
                                  </p>
                                  <Link
                                    to={`/trace?code=${encodeURIComponent(msg.batchInfo.batchCode)}`}
                                    onClick={() => setIsOpen(false)}
                                    className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#15520d] px-3 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-[#1e6d14]"
                                  >
                                    <QrCode className="h-3 w-3" />
                                    <span>Mở hồ sơ truy xuất QR</span>
                                  </Link>
                                </div>
                              )}

                              {msg.products && msg.products.length > 0 && (
                                <div className="w-full space-y-2">
                                  {msg.products.map((product) => {
                                    const slot = resolveCardImageSlot(
                                      product.name,
                                      product.productId,
                                      product.primaryImageUrl,
                                    )
                                    const isJustAdded = addedProductId === product.productId
                                    const canAddThis =
                                      canQuickAddCart &&
                                      Boolean(product.defaultBatchId) &&
                                      product.availableQuantity > 0
                                    return (
                                      <Link
                                        key={product.productId}
                                        to={`/products/${product.productId}`}
                                        onClick={() => setIsOpen(false)}
                                        className="group flex items-center gap-2.5 rounded-2xl border border-[#15520d]/12 bg-white/94 p-2 backdrop-blur-md transition-all hover:border-[#15520d]/40 hover:bg-white"
                                        style={{
                                          boxShadow: '0 6px 16px -10px rgba(21, 82, 13, 0.18)',
                                        }}
                                      >
                                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#eef6e8]">
                                          {slot.src ? (
                                            <img
                                              src={slot.src}
                                              alt={product.name}
                                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                            />
                                          ) : null}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                          <p className="truncate text-xs font-bold text-[#0e2a0b] group-hover:text-[#15520d]">
                                            {product.name}
                                          </p>
                                          <p className="truncate text-[11px] text-[#43683f]">
                                            {product.provinceName} · {product.regionName}
                                            {product.certifications.length > 0
                                              ? ` · ${normalizeCertificationLabel(product.certifications[0])}`
                                              : ''}
                                          </p>
                                          <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] tabular-nums">
                                            <span className="font-bold text-[#15520d]">
                                              {formatVnd(product.price)} / {product.unit}
                                            </span>
                                            <span className="font-medium text-[#4a7046]">
                                              Còn {product.availableQuantity}
                                            </span>
                                          </div>
                                        </div>
                                        {canAddThis && (
                                          <button
                                            type="button"
                                            onClick={(e) => handleQuickAddToCart(e, product)}
                                            aria-label={`Thêm ${product.name} vào giỏ hàng`}
                                            title={isJustAdded ? 'Đã thêm vào giỏ' : 'Thêm nhanh vào giỏ'}
                                            className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl transition-colors ${
                                              isJustAdded
                                                ? 'bg-[#15520d] text-[#CEF244]'
                                                : 'border border-[#15520d]/20 bg-[#f3f8ef] text-[#15520d] hover:border-[#15520d] hover:bg-[#15520d] hover:text-white'
                                            }`}
                                          >
                                            {isJustAdded ? (
                                              <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                                            ) : (
                                              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={2} />
                                            )}
                                          </button>
                                        )}
                                      </Link>
                                    )
                                  })}
                                </div>
                              )}

                              {msg.suggestions && msg.suggestions.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-0.5">
                                  {msg.suggestions.map((suggestion) => (
                                    <button
                                      key={suggestion}
                                      type="button"
                                      disabled={isSending}
                                      onClick={() => void handleSend(suggestion)}
                                      className="rounded-full border border-[#15520d]/16 bg-white/85 px-2.5 py-1 text-[11px] font-medium text-[#1b4d15] backdrop-blur-sm transition-colors hover:border-[#15520d] hover:bg-[#15520d] hover:text-white disabled:opacity-45"
                                    >
                                      {suggestion}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        ),
                      )}

                      {isSending && !messages.some((m) => m.isStreaming) && (
                        <div className="flex flex-col items-start gap-1.5">
                          <motion.div
                            initial={{ opacity: 0, x: 28, filter: 'blur(4px)' }}
                            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                            transition={{
                              duration: 0.44,
                              delay: 0.14,
                              ease: ORGANIC_EASE,
                            }}
                          >
                            <MagriMascot variant="walk" size="xs" className="ml-0.5" />
                          </motion.div>
                          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#15520d]/12 bg-white/90 px-3.5 py-2 text-xs text-[#2f6b24] backdrop-blur-md">
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#15520d] [animation-delay:-0.24s]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#2f6b24] [animation-delay:-0.12s]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#52a644]" />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottom Row: Hamburger History Button (left) + Wide Frosted Pill Input */}
                    <form onSubmit={handleSubmit} className="flex items-center gap-2 px-4 pt-1 pb-4">
                      <button
                        type="button"
                        onClick={() => setIsSidebarOpen((prev) => !prev)}
                        title="Lịch sử hoạt động"
                        aria-label="Mở lịch sử hoạt động"
                        aria-expanded={isSidebarOpen}
                        className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#15520d]/15 bg-white/90 text-[#15520d] backdrop-blur-xl transition-colors hover:border-[#15520d]/40 hover:bg-white"
                        style={{
                          boxShadow:
                            '0 10px 26px -10px rgba(21, 82, 13, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
                        }}
                      >
                        <Menu className="h-[18px] w-[18px]" />
                      </button>

                      <div
                        className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-full border border-[#15520d]/15 bg-white/90 py-1.5 pr-1.5 pl-3.5 backdrop-blur-xl transition-colors focus-within:border-[#15520d]/45 focus-within:bg-white"
                        style={{
                          boxShadow:
                            '0 10px 26px -10px rgba(21, 82, 13, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
                        }}
                      >
                        <Search className="h-4 w-4 shrink-0 text-[#15520d]" aria-hidden="true" />
                        <input
                          ref={inputRef}
                          type="text"
                          value={input}
                          onChange={(event) => setInput(event.target.value)}
                          placeholder="Ask Magri anything..."
                          maxLength={600}
                          className="min-w-0 flex-1 bg-transparent text-[13px] text-[#0e2a0b] caret-[#15520d] outline-none placeholder:text-[#4c7147]"
                        />
                        <button
                          type="submit"
                          disabled={!input.trim() || isSending}
                          aria-label="Gửi câu hỏi"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#15520d] text-white transition-all hover:bg-[#1f6b15] disabled:bg-[#15520d]/25"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}
              </div>
            </motion.section>
          </LayoutGroup>
        )}
      </AnimatePresence>

      {/* Scroll to Top Button (Centered Above Magri Launcher When Scrolled & Chat Closed) */}
      <AnimatePresence>
        {!isOpen && showScrollTop && (
          <motion.button
            key="scroll-to-top-btn"
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            initial={{ opacity: 0, y: 12, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.88 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.22, ease: ORGANIC_EASE }}
            aria-label="Cuộn lên đầu trang"
            title="Lên đầu trang"
            className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border border-[#1E2D1E]/18 bg-white/88 text-[#142614] backdrop-blur-xl transition-colors duration-200 hover:border-[#1E2D1E] hover:bg-[#1E2D1E] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2"
            style={{
              boxShadow: '0 10px 24px -6px rgba(16, 32, 16, 0.22)',
            }}
          >
            <ArrowUp className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button (mayreel_jump.gif when closed) + Hover Speech Bubble */}
      <div
        className="relative flex items-center justify-end"
        onMouseEnter={() => setIsLauncherHovered(true)}
        onMouseLeave={() => setIsLauncherHovered(false)}
      >
        <AnimatePresence>
          {!isOpen && isLauncherHovered && (
            <motion.div
              key="launcher-speech-bubble"
              role="tooltip"
              initial={{ opacity: 0, y: showScrollTop ? 0 : 8, x: showScrollTop ? 8 : 0, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
              exit={{ opacity: 0, y: showScrollTop ? 0 : 5, x: showScrollTop ? 6 : 0, scale: 0.94 }}
              transition={{ duration: 0.22, ease: ORGANIC_EASE }}
              className={`pointer-events-none absolute whitespace-nowrap rounded-2xl border border-[#111311]/90 bg-white px-3.5 py-2 text-xs font-semibold text-[#111311] ${
                showScrollTop
                  ? 'right-full mr-3 rounded-br-sm'
                  : 'right-2 bottom-full mb-2.5 rounded-br-sm'
              }`}
              style={{
                boxShadow: '0 10px 24px -8px rgba(21, 82, 13, 0.24)',
              }}
            >
              <span>Chat với Magri</span>
              <span
                aria-hidden="true"
                className={
                  showScrollTop
                    ? 'absolute top-1/2 -right-[5px] h-2.5 w-2.5 -translate-y-1/2 rotate-45 border-t border-r border-[#111311]/90 bg-white'
                    : 'absolute right-3 -bottom-[5px] h-2.5 w-2.5 rotate-45 border-r border-b border-[#111311]/90 bg-white'
                }
              />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={() => {
            setIsLauncherHovered(false)
            setIsOpen((prev) => !prev)
          }}
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.94 }}
          aria-label={isOpen ? 'Đóng trợ lý Magri' : 'Mở trợ lý nông sản Magri'}
          aria-expanded={isOpen}
          className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-white transition-shadow"
          style={{
            boxShadow:
              '0 14px 32px -8px rgba(21, 82, 13, 0.34), 0 0 0 1px rgba(21, 82, 13, 0.12)',
          }}
        >
          {isOpen ? (
            <span className="flex h-full w-full items-center justify-center rounded-full bg-[#15520d] text-white">
              <X className="h-5 w-5" />
            </span>
          ) : (
            <MagriMascot variant="jump" size="md" />
          )}
        </motion.button>
      </div>
    </div>
  )
}
