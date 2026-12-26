import { apiRequest } from './client'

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
