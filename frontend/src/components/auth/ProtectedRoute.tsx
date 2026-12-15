import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/authContextStore'

export interface ProtectedRouteProps {
  readonly allowedRoles?: readonly string[]
  readonly children: ReactNode
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { user, isAuthenticated, isHydrating } = useAuth()
  const location = useLocation()

  if (isHydrating) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface text-sm font-medium text-on-surface-variant">
        Đang xác thực phiên đăng nhập...
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const userRolesLower = new Set(
      [user.role, ...user.roles].filter(Boolean).map((item) => item.toLowerCase()),
    )
    const hasAccess = allowedRoles.some((role) => userRolesLower.has(role.toLowerCase()))
    if (!hasAccess) {
      return <Navigate to="/403" replace />
    }
  }

  return <>{children}</>
}
