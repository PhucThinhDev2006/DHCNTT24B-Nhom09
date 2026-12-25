import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUp, RotateCcw, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import {
  sendAssistantChat,
  type AssistantHistoryMessage,
  type AssistantProductCard,
} from '../../api/assistantApi'
import { ApiError } from '../../api/client'
import { formatVnd } from '../../data/checkoutData'
import {
  normalizeCertificationLabel,
  resolveCardImageSlot,
} from '../../utils/productImageMapper'

interface ChatMessageItem {
  readonly id: string
  readonly role: 'user' | 'assistant'
  readonly content: string
  readonly products?: readonly AssistantProductCard[]
  readonly suggestions?: readonly string[]
  readonly mode?: string
  readonly isError?: boolean
}

const STARTER_QUESTIONS: readonly string[] = [
  'Đặc sản miền Nam đạt GlobalGAP?',
  'Gợi ý quà biếu dưới 200k',
  'Có loại trà hoặc cà phê nào ngon?',
  'Cách kiểm tra tem QR an toàn?',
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

function FourPointStarIcon({ className }: { readonly className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2.2C12.75 7.95 16.05 11.25 21.8 12C16.05 12.75 12.75 16.05 12 21.8C11.25 16.05 7.95 12.75 2.2 12C7.95 11.25 11.25 7.95 12 2.2Z" />
    </svg>
  )
}

function extractProductIdFromPath(pathname: string): string | null {
  const match = /^\/products\/([0-9a-f-]{36})$/i.exec(pathname)
  return match ? match[1] : null
}

export function ProductAssistantWidget() {
  const location = useLocation()
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [messages, setMessages] = useState<readonly ChatMessageItem[]>([])
  const [activeMode, setActiveMode] = useState<string | null>(null)

  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const nextMessageIdRef = useRef(1)

  function createMessageId(prefix: string): string {
    const id = `${prefix}-${nextMessageIdRef.current}`
    nextMessageIdRef.current += 1
    return id
  }

  const isHidden = useMemo(
    () => HIDDEN_ROUTE_PREFIXES.some((prefix) => location.pathname.startsWith(prefix)),
    [location.pathname],
  )

  const currentProductId = useMemo(
    () => extractProductIdFromPath(location.pathname),
    [location.pathname],
  )

  useEffect(() => {
    if (!isOpen) return
    inputRef.current?.focus()
  }, [isOpen])

  useEffect(() => {
    const el = scrollContainerRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [messages, isSending, isOpen])

  if (isHidden) {
    return null
  }

  async function handleSend(rawText: string) {
    const trimmed = rawText.trim()
    if (!trimmed || isSending) return

    const userMsg: ChatMessageItem = {
      id: createMessageId('user'),
      role: 'user',
      content: trimmed,
    }

    const historyPayload: AssistantHistoryMessage[] = messages
      .filter((m) => !m.isError)
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }))

    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsSending(true)

    try {
      const response = await sendAssistantChat({
        message: trimmed,
        currentProductId,
        history: historyPayload,
      })

      setActiveMode(response.mode)
      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId('assistant'),
          role: 'assistant',
          content: response.reply,
          products: response.products,
          suggestions: response.suggestedQuestions,
          mode: response.mode,
        },
      ])
    } catch (error) {
      const detail =
        error instanceof ApiError
          ? error.message
          : 'Không thể kết nối trợ lý lúc này. Vui lòng thử lại sau.'
      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId('error'),
          role: 'assistant',
          content: detail,
          isError: true,
        },
      ])
    } finally {
      setIsSending(false)
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void handleSend(input)
  }

  function handleReset() {
    setMessages([])
    setActiveMode(null)
    setInput('')
    inputRef.current?.focus()
  }

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end gap-3">
      {isOpen && (
        <section
          aria-label="Trợ lý tư vấn sản phẩm AgriTrace"
          className="flex h-[min(520px,calc(100vh-6rem))] w-[min(370px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white text-neutral-900 shadow-2xl"
        >
          <header className="flex items-center justify-between border-b border-neutral-200 bg-neutral-950 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-neutral-950">
                <FourPointStarIcon className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold">Trợ lý AgriTrace</p>
                <p className="text-[11px] text-neutral-400">
                  {activeMode === 'gemini'
                    ? 'Gemini AI · Dữ liệu thật'
                    : activeMode === 'fallback'
                      ? 'Tra cứu nhanh · Dữ liệu thật'
                      : 'Tư vấn sản phẩm OCOP'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  title="Làm mới cuộc trò chuyện"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Đóng trợ lý"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div
            ref={scrollContainerRef}
            className="flex-1 space-y-3 overflow-y-auto bg-neutral-50/70 p-3.5"
          >
            {messages.length === 0 ? (
              <div className="space-y-3 py-2">
                <div className="rounded-2xl border border-neutral-200 bg-white p-3.5 text-xs leading-relaxed text-neutral-700">
                  Xin chào! Mình có thể tư vấn đặc sản 3 miền theo ngân sách, vùng miền, chứng nhận
                  VietGAP / GlobalGAP / OCOP và hướng dẫn kiểm tra tem QR.
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => void handleSend(question)}
                      className="rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-left text-xs text-neutral-800 transition-colors hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-2 ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-neutral-950 text-white'
                        : msg.isError
                          ? 'border border-red-200 bg-red-50 text-red-700'
                          : 'border border-neutral-200 bg-white text-neutral-800'
                    }`}
                  >
                    {msg.content}
                  </div>

                  {msg.products && msg.products.length > 0 && (
                    <div className="w-full space-y-2">
                      {msg.products.map((product) => {
                        const slot = resolveCardImageSlot(
                          product.name,
                          product.productId,
                          product.primaryImageUrl,
                        )
                        return (
                          <Link
                            key={product.productId}
                            to={`/products/${product.productId}`}
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-2 transition-colors hover:border-neutral-900"
                          >
                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                              {slot.src ? (
                                <img
                                  src={slot.src}
                                  alt={product.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : null}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold text-neutral-900">
                                {product.name}
                              </p>
                              <p className="truncate text-[11px] text-neutral-500">
                                {product.provinceName} · {product.regionName}
                                {product.certifications.length > 0
                                  ? ` · ${normalizeCertificationLabel(product.certifications[0])}`
                                  : ''}
                              </p>
                              <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px]">
                                <span className="font-bold text-neutral-950">
                                  {formatVnd(product.price)} / {product.unit}
                                </span>
                                <span className="text-neutral-500">
                                  Còn {product.availableQuantity}
                                </span>
                              </div>
                            </div>
                          </Link>
                        )
                      })}
                    </div>
                  )}

                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {msg.suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          disabled={isSending}
                          onClick={() => void handleSend(suggestion)}
                          className="rounded-full border border-neutral-300 bg-white px-2.5 py-1 text-[11px] text-neutral-700 transition-colors hover:border-neutral-900 hover:bg-neutral-900 hover:text-white disabled:opacity-50"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}

            {isSending && (
              <div className="inline-flex items-center gap-1.5 rounded-2xl border border-neutral-200 bg-white px-3.5 py-2 text-xs text-neutral-500">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-900 [animation-delay:-0.2s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-900 [animation-delay:-0.1s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-900" />
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-neutral-200 bg-white p-2.5"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Hỏi về sản phẩm, giá, chứng nhận..."
              maxLength={600}
              className="min-w-0 flex-1 rounded-full border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-xs text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              aria-label="Gửi câu hỏi"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-white transition-opacity hover:bg-neutral-800 disabled:opacity-35"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Đóng trợ lý AI' : 'Mở trợ lý AI'}
        aria-expanded={isOpen}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-neutral-900 bg-neutral-950 text-white shadow-lg transition-transform hover:scale-105 hover:bg-white hover:text-neutral-950 active:scale-95"
      >
        {isOpen ? (
          <X className="h-4 w-4" />
        ) : (
          <FourPointStarIcon className="h-5 w-5" />
        )}
      </button>
    </div>
  )
}
