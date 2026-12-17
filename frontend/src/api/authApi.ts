import { apiRequest } from './client'

export interface AuthResponseDto {
  readonly accessToken: string
  readonly refreshToken: string
  readonly expiresAt: string
  readonly role: string
  readonly displayName: string
}

export interface AuthMeDto {
  readonly id: string
  readonly email: string
  readonly displayName: string
  readonly roles: readonly string[]
  readonly permissions: readonly string[]
}

export interface LoginPayload {
  readonly email: string
  readonly password: string
}

export interface RegisterPayload {
  readonly email: string
  readonly password: string
  readonly displayName: string
  readonly role: 'Customer' | 'Cooperative'
}

export function loginApi(payload: LoginPayload): Promise<AuthResponseDto> {
  return apiRequest<AuthResponseDto>('/api/auth/login', {
    method: 'POST',
    body: payload,
  })
}

export function registerApi(payload: RegisterPayload): Promise<AuthResponseDto> {
  return apiRequest<AuthResponseDto>('/api/auth/register', {
    method: 'POST',
    body: payload,
  })
}

export function logoutApi(refreshToken: string): Promise<void> {
  return apiRequest<void>('/api/auth/logout', {
    method: 'POST',
    body: { refreshToken },
  })
}

export function getMeApi(signal?: AbortSignal): Promise<AuthMeDto> {
  return apiRequest<AuthMeDto>('/api/auth/me', {
    method: 'GET',
    auth: true,
    signal,
  })
}
