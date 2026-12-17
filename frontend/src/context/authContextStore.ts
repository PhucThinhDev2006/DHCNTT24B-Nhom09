import { createContext, useContext } from 'react'
import type { LoginPayload, RegisterPayload } from '../api/authApi'

export interface AuthUser {
  readonly id?: string
  readonly email?: string
  readonly displayName: string
  readonly role: string
  readonly roles: readonly string[]
  readonly permissions: readonly string[]
}

export interface AuthContextValue {
  readonly user: AuthUser | null
  readonly isAuthenticated: boolean
  readonly isHydrating: boolean
  readonly login: (payload: LoginPayload, rememberMe?: boolean) => Promise<AuthUser>
  readonly register: (payload: RegisterPayload) => Promise<AuthUser>
  readonly logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return ctx
}

export function getDashboardRouteForRole(role?: string | null): string {
  switch (role?.toLowerCase()) {
    case 'admin':
      return '/admin'
    case 'staff':
      return '/staff/verifications'
    case 'cooperative':
      return '/cooperative'
    default:
      return '/'
  }
}

export function getRoleDisplayLabel(role?: string | null): string {
  switch (role?.toLowerCase()) {
    case 'admin':
      return 'Quản trị viên'
    case 'staff':
      return 'Kiểm định viên'
    case 'cooperative':
      return 'Hợp tác xã'
    default:
      return 'Khách hàng'
  }
}
