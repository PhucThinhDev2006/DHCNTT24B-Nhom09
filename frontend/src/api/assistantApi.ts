import { ApiError, apiRequest } from './client'

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ?? ''

export interface AssistantHistoryMessage {
  readonly role: 'user' | 'assistant'
  readonly content: string
}

export interface AssistantProductCard {
  readonly productId: string
  readonly name: string
  readonly category: string
  readonly unit: string
  readonly price: number
  readonly availableQuantity: number
  readonly cooperativeName: string
  readonly provinceName: string
  readonly regionName: string
  readonly certifications: readonly string[]
  readonly averageRating: number
  readonly reviewCount: number
  readonly primaryImageUrl?: string | null
  readonly defaultBatchId?: string | null
  readonly defaultBatchCode?: string | null
  readonly regionId?: number
}

export interface AssistantFarmingLogSummary {
  readonly sequenceNo: number
  readonly activityType: string
  readonly description: string
  readonly materialName?: string | null
  readonly quarantineDays: number
  readonly occurredAt: string
  readonly isLocked: boolean
}

export interface AssistantBatchLookup {
  readonly batchId: string
  readonly batchCode: string
  readonly productId: string
  readonly productName: string
  readonly cooperativeName: string
  readonly provinceName: string
  readonly status: string
  readonly isRecalled: boolean
  readonly recallReason?: string | null
  readonly isExpired: boolean
  readonly expiryDate?: string | null
  readonly safeHarvestDate?: string | null
  readonly availableQuantity: number
  readonly unitPrice: number
  readonly unit: string
  readonly farmingLogCount: number
  readonly cooperativeAddress?: string | null
  readonly plantingDate?: string | null
  readonly harvestedAt?: string | null
  readonly recentLogs?: readonly AssistantFarmingLogSummary[] | null
}

export interface AssistantChatRequest {
  readonly message: string
  readonly currentProductId?: string | null
  readonly history?: readonly AssistantHistoryMessage[]
}

export interface AssistantChatResponse {
  readonly reply: string
  readonly products: readonly AssistantProductCard[]
  readonly suggestedQuestions: readonly string[]
  readonly mode: 'gemini' | 'fallback' | string
  readonly batchInfo?: AssistantBatchLookup | null
}

interface AssistantStreamChunkPayload {
  readonly eventType: 'delta' | 'final' | string
  readonly deltaText?: string | null
  readonly finalResponse?: AssistantChatResponse | null
}

export function sendAssistantChat(
  payload: AssistantChatRequest,
  signal?: AbortSignal,
): Promise<AssistantChatResponse> {
  return apiRequest<AssistantChatResponse>('/api/assistant/chat', {
    method: 'POST',
    body: payload,
    auth: false,
    signal,
  })
}

export async function streamAssistantChat(
  payload: AssistantChatRequest,
  onDelta: (deltaText: string) => void,
  signal?: AbortSignal,
): Promise<AssistantChatResponse> {
  const response = await fetch(`${API_BASE}/api/assistant/chat/stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(payload),
    signal,
  })

  if (response.status === 404 || response.status === 405) {
    return sendAssistantChat(payload, signal)
  }

  if (!response.ok || !response.body) {
    let errorCode: string | undefined
    let detail: string | undefined
    let message = 'Không thể kết nối trợ lý lúc này. Vui lòng thử lại sau.'

    try {
      const errBody = (await response.json()) as {
        detail?: string
        title?: string
        errorCode?: string
      }
      errorCode = errBody.errorCode
      detail = errBody.detail
      if (errBody.detail) message = errBody.detail
      else if (errBody.title) message = errBody.title
    } catch {
      // Keep default friendly error
    }
    throw new ApiError(message, response.status, errorCode, detail)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''
  let accumulatedText = ''
  let finalResult: AssistantChatResponse | null = null

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split(/\r?\n/)
    buffer = lines.pop() ?? ''

    for (const rawLine of lines) {
      const line = rawLine.trim()
      if (!line.startsWith('data:')) continue
      const jsonStr = line.slice(5).trim()
      if (!jsonStr || jsonStr === '[DONE]') continue

      try {
        const chunk = JSON.parse(jsonStr) as AssistantStreamChunkPayload
        if (chunk.eventType === 'delta' && chunk.deltaText) {
          accumulatedText += chunk.deltaText
          onDelta(chunk.deltaText)
        } else if (chunk.eventType === 'final' && chunk.finalResponse) {
          finalResult = chunk.finalResponse
        }
      } catch {
        // Ignore malformed partial SSE frame
      }
    }
  }

  if (finalResult) {
    return finalResult
  }

  return {
    reply: accumulatedText || 'Mình đã tiếp nhận câu hỏi nhưng chưa nhận đủ dữ liệu. Bạn thử hỏi lại giúp mình nhé!',
    products: [],
    suggestedQuestions: [],
    mode: 'fallback',
  }
}
