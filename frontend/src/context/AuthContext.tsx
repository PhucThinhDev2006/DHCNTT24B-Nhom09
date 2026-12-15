import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  getMeApi,
  loginApi,
  logoutApi,
  registerApi,
  type LoginPayload,
  type RegisterPayload,
} from '../api/authApi'
import { readStoredSession, writeStoredSession, type StoredAuthSession } from '../api/client'
import { AuthContext, type AuthUser } from './authContextStore'

function sessionToUser(session: StoredAuthSession): AuthUser {
  return {
    id: session.userId,
    email: session.email,
    displayName: session.displayName,
    role: session.role,
    roles: session.role ? [session.role] : [],
    permissions: [],
  }
}

export function AuthProvider({ children }: { readonly children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = readStoredSession()
    return stored ? sessionToUser(stored) : null
  })
  const [isHydrating, setIsHydrating] = useState<boolean>(() => readStoredSession() !== null)

  useEffect(() => {
    const stored = readStoredSession()
    if (!stored) return

    const controller = new AbortController()
    getMeApi(controller.signal)
      .then((me) => {
        const primaryRole = me.roles[0] ?? stored.role
        const hydrated: AuthUser = {
          id: me.id,
          email: me.email,
          displayName: me.displayName || stored.displayName,
          role: primaryRole,
          roles: me.roles.length > 0 ? me.roles : [primaryRole],
          permissions: me.permissions ?? [],
        }
        setUser(hydrated)
        const wasPersistent = window.localStorage.getItem('agritrace.auth.session.v1') !== null
        writeStoredSession(
          {
            ...stored,
            userId: me.id,
            email: me.email,
            displayName: hydrated.displayName,
            role: primaryRole,
          },
          wasPersistent,
        )
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        // Only wipe session if backend explicitly rejected auth (401/403), keep cached user if offline
        if (typeof err === 'object' && err !== null && 'status' in err) {
          const status = (err as { status: number }).status
          if (status === 401 || status === 403) {
            writeStoredSession(null)
            setUser(null)
          }
        }
      })
      .finally(() => {
        setIsHydrating(false)
      })

    return () => controller.abort()
  }, [])

  const login = useCallback(async (payload: LoginPayload, rememberMe = true): Promise<AuthUser> => {
    const response = await loginApi(payload)
    const session: StoredAuthSession = {
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      expiresAt: response.expiresAt,
      role: response.role,
      displayName: response.displayName,
      email: payload.email.trim(),
    }
    writeStoredSession(session, rememberMe)
    const nextUser = sessionToUser(session)
    setUser(nextUser)
    return nextUser
  }, [])

  const register = useCallback(async (payload: RegisterPayload): Promise<AuthUser> => {
    const response = await registerApi(payload)
    const session: StoredAuthSession = {
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      expiresAt: response.expiresAt,
      role: response.role,
      displayName: response.displayName,
      email: payload.email.trim(),
    }
    writeStoredSession(session, true)
    const nextUser = sessionToUser(session)
    setUser(nextUser)
    return nextUser
  }, [])

  const logout = useCallback(async (): Promise<void> => {
    const stored = readStoredSession()
    writeStoredSession(null)
    setUser(null)
    if (stored?.refreshToken) {
      try {
        await logoutApi(stored.refreshToken)
      } catch {
        // Ignore network/token errors during logout
      }
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: user !== null,
      isHydrating,
      login,
      register,
      logout,
    }),
    [isHydrating, login, logout, register, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
