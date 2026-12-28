export const AUTH_STORAGE_KEY = 'agritrace.auth.session.v1'

export interface StoredAuthSession {
  readonly accessToken: string
  readonly refreshToken: string
  readonly expiresAt: string
  readonly role: string
  readonly displayName: string
  readonly email?: string
  readonly userId?: string
}

export class ApiError extends Error {
  readonly status: number
  readonly errorCode?: string
  readonly detail?: string
  readonly retryAfterSeconds?: number

  constructor(
    message: string,
    status: number,
    errorCode?: string,
    detail?: string,
    retryAfterSeconds?: number,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errorCode = errorCode
    this.detail = detail
    this.retryAfterSeconds = retryAfterSeconds
  }
}

interface ProblemDetailsPayload {
  readonly title?: string
  readonly detail?: string
  readonly errorCode?: string
  readonly retryAfterSeconds?: number
  readonly errors?: Record<string, readonly string[]>
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ?? ''

export function readStoredSession(): StoredAuthSession | null {
  try {
    const raw =
      window.localStorage.getItem(AUTH_STORAGE_KEY) ??
      window.sessionStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<StoredAuthSession>
    if (!parsed.accessToken || !parsed.refreshToken) return null
    return parsed as StoredAuthSession
  } catch {
    return null
  }
}

export function writeStoredSession(session: StoredAuthSession | null, persist = true): void {
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY)
    window.sessionStorage.removeItem(AUTH_STORAGE_KEY)
    if (!session) return
    const target = persist ? window.localStorage : window.sessionStorage
    target.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
  } catch {
    // Ignore storage quota errors
  }
}

function resolveFriendlyMessage(status: number, payload?: ProblemDetailsPayload): string {
  if (payload?.errors) {
    const firstList = Object.values(payload.errors).find((items) => items.length > 0)
    if (firstList?.[0]) return firstList[0]
  }
  if (payload?.detail) return payload.detail
  if (payload?.title && payload.title !== 'One or more validation errors occurred.') {
    return payload.title
  }
  if (status === 401) return 'Phiên đăng nhập đã hết hạn hoặc thông tin đăng nhập không chính xác.'
  if (status === 403) return 'Tài khoản của bạn không có quyền thực hiện thao tác này.'
  if (status === 404) return 'Không tìm thấy dữ liệu yêu cầu.'
  if (status === 429) return 'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.'
  if (status >= 500) return 'Hệ thống đang tạm gián đoạn, vui lòng thử lại sau.'
  return 'Yêu cầu không hợp lệ, vui lòng kiểm tra lại thông tin.'
}

let inFlightRefresh: Promise<StoredAuthSession | null> | null = null

async function tryRefreshSession(): Promise<StoredAuthSession | null> {
  if (inFlightRefresh) return inFlightRefresh

  const current = readStoredSession()
  if (!current?.refreshToken) return null

  inFlightRefresh = (async () => {
    try {
      const response = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: current.refreshToken }),
      })
      if (!response.ok) {
        writeStoredSession(null)
        return null
      }
      const next = (await response.json()) as StoredAuthSession
      const merged: StoredAuthSession = {
        ...current,
        ...next,
      }
      const wasPersistent = window.localStorage.getItem(AUTH_STORAGE_KEY) !== null
      writeStoredSession(merged, wasPersistent)
      return merged
    } catch {
      return null
    } finally {
      inFlightRefresh = null
    }
  })()

  return inFlightRefresh
}

export interface ApiRequestOptions {
  readonly method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  readonly body?: unknown
  readonly headers?: Record<string, string>
  readonly auth?: boolean
  readonly signal?: AbortSignal
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { method = 'GET', body, headers = {}, auth = false, signal } = options
  const url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  const requestBody: BodyInit | undefined =
    body === undefined ? undefined : isFormData ? body : JSON.stringify(body)

  const buildHeaders = (token?: string): HeadersInit => {
    const map: Record<string, string> = {
      Accept: 'application/json',
      ...headers,
    }
    if (body !== undefined && !isFormData) {
      map['Content-Type'] = 'application/json'
    }
    if (token) {
      map.Authorization = `Bearer ${token}`
    }
    return map
  }

  const session = auth ? readStoredSession() : null

  let response: Response
  try {
    response = await fetch(url, {
      method,
      headers: buildHeaders(session?.accessToken),
      body: requestBody,
      signal,
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err
    }
    throw new ApiError(
      'Không thể kết nối tới máy chủ AgriTrace API (http://localhost:5198). Vui lòng kiểm tra Backend đã chạy chưa.',
      0,
      'NETWORK_ERROR',
    )
  }

  // Transparent single-flight token refresh on 401 when request uses auth
  if (response.status === 401 && auth && session?.refreshToken) {
    const refreshed = await tryRefreshSession()
    if (refreshed?.accessToken) {
      response = await fetch(url, {
        method,
        headers: buildHeaders(refreshed.accessToken),
        body: requestBody,
        signal,
      })
    }
  }

  if (response.status === 204) {
    return undefined as T
  }

  const contentType = response.headers.get('content-type') ?? ''
  const isJson = contentType.includes('application/json') || contentType.includes('+json')
  const parsedBody = isJson ? ((await response.json().catch(() => undefined)) as unknown) : undefined

  if (!response.ok) {
    const problem =
      parsedBody && typeof parsedBody === 'object'
        ? (parsedBody as ProblemDetailsPayload)
        : undefined
    const retryHeader = response.headers.get('Retry-After')
    const parsedRetryHeader = retryHeader ? Number.parseInt(retryHeader, 10) : Number.NaN
    const retryAfterSeconds =
      typeof problem?.retryAfterSeconds === 'number' && problem.retryAfterSeconds > 0
        ? problem.retryAfterSeconds
        : Number.isFinite(parsedRetryHeader) && parsedRetryHeader > 0
          ? parsedRetryHeader
          : undefined

    throw new ApiError(
      resolveFriendlyMessage(response.status, problem),
      response.status,
      problem?.errorCode,
      problem?.detail,
      retryAfterSeconds,
    )
  }

  return parsedBody as T
}
