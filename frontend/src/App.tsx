import { LayoutGroup, MotionConfig } from 'motion/react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { ProductAssistantWidget } from './components/assistant/ProductAssistantWidget'
import { AppErrorBoundary } from './components/common/AppErrorBoundary'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { AuthFlipPortal } from './pages/AuthFlipPortal'
import { CheckoutPage } from './pages/CheckoutPage'
import { ComingSoonPage } from './pages/ComingSoonPage'
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage'
import { AdminRevenuePage } from './pages/admin/AdminRevenuePage'
import { AdminUsersPage } from './pages/admin/AdminUsersPage'
import { CoopBatchesPage } from './pages/cooperative/CoopBatchesPage'
import { CoopOrdersPage } from './pages/cooperative/CoopOrdersPage'
import { CoopOverviewPage } from './pages/cooperative/CoopOverviewPage'
import { CoopProductsPage } from './pages/cooperative/CoopProductsPage'
import { CoopProfilePage } from './pages/cooperative/CoopProfilePage'
import { ErrorPage } from './pages/ErrorPage'
import { HomePage } from './pages/HomePage'
import { OrdersPage } from './pages/OrdersPage'
import { ProductDetailPage } from './pages/ProductDetailPage'
import { ProductsCatalogPage } from './pages/ProductsCatalogPage'
import { StaffRecallsPage } from './pages/staff/StaffRecallsPage'
import { StaffReportsPage } from './pages/staff/StaffReportsPage'
import { StaffVerificationsPage } from './pages/staff/StaffVerificationsPage'
import { TracePage } from './pages/TracePage'

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <CartProvider>
          <LayoutGroup id="agritrace-shared-layout">
          <BrowserRouter>
            <AppErrorBoundary>
              <Routes>
              {/* Nhóm 1: Công khai & Xác thực (6 màn hình) */}
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductsCatalogPage />} />
              <Route path="/products/:id" element={<ProductDetailPage />} />
              <Route path="/trace" element={<TracePage />} />
              <Route path="/trace/:token" element={<TracePage />} />
              <Route element={<AuthFlipPortal />}>
                <Route path="/auth" element={null} />
                <Route path="/register" element={null} />
              </Route>
              <Route path="/login" element={<Navigate to="/auth" replace />} />
              <Route path="/faq" element={<ComingSoonPage activeQuickLink="Câu hỏi thường gặp" />} />
              <Route path="/reviews" element={<ComingSoonPage activeQuickLink="Đánh giá" />} />
              <Route path="/403" element={<ErrorPage code="403" />} />
              <Route path="/404" element={<ErrorPage code="404" />} />
              <Route path="/500" element={<ErrorPage code="500" />} />

              {/* Nhóm 2: Khách hàng (2 màn hình) */}
              <Route
                path="/cart"
                element={
                  <ProtectedRoute allowedRoles={['Customer']}>
                    <CheckoutPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/checkout" element={<Navigate to="/cart" replace />} />
              <Route
                path="/orders/mine"
                element={
                  <ProtectedRoute allowedRoles={['Customer']}>
                    <OrdersPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/orders" element={<Navigate to="/orders/mine" replace />} />

              {/* Nhóm 3: Dashboard Hợp tác xã (5 màn hình) */}
              <Route
                path="/cooperative"
                element={
                  <ProtectedRoute allowedRoles={['Cooperative']}>
                    <CoopOverviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/cooperative/profile"
                element={
                  <ProtectedRoute allowedRoles={['Cooperative']}>
                    <CoopProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/cooperative/products"
                element={
                  <ProtectedRoute allowedRoles={['Cooperative']}>
                    <CoopProductsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/cooperative/batches"
                element={
                  <ProtectedRoute allowedRoles={['Cooperative']}>
                    <CoopBatchesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/cooperative/orders"
                element={
                  <ProtectedRoute allowedRoles={['Cooperative']}>
                    <CoopOrdersPage />
                  </ProtectedRoute>
                }
              />

              {/* Nhóm 4: Dashboard Nhân viên Kiểm định (3 màn hình) */}
              <Route path="/staff" element={<Navigate to="/staff/verifications" replace />} />
              <Route
                path="/staff/verifications"
                element={
                  <ProtectedRoute allowedRoles={['Staff', 'Admin']}>
                    <StaffVerificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/staff/reports"
                element={
                  <ProtectedRoute allowedRoles={['Staff', 'Admin']}>
                    <StaffReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/staff/recalls"
                element={
                  <ProtectedRoute allowedRoles={['Staff', 'Admin']}>
                    <StaffRecallsPage />
                  </ProtectedRoute>
                }
              />

              {/* Nhóm 5: Dashboard Quản trị viên (3 màn hình) */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <AdminRevenuePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <AdminUsersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/audit-logs"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <AdminAuditLogsPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<ErrorPage code="404" />} />
              </Routes>
              <ProductAssistantWidget />
            </AppErrorBoundary>
          </BrowserRouter>
        </LayoutGroup>
        </CartProvider>
      </AuthProvider>
    </MotionConfig>
  )
}

export default App
