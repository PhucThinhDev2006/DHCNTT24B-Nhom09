import { LayoutGroup, MotionConfig } from 'motion/react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthFlipPortal } from './pages/AuthFlipPortal'
import { CheckoutPage } from './pages/CheckoutPage'
import { ErrorPage } from './pages/ErrorPage'
import { HomePage } from './pages/HomePage'
import { OrdersPage } from './pages/OrdersPage'
import { PlaceholderRoutePage } from './pages/PlaceholderRoutePage'
import { ProductDetailPage } from './pages/ProductDetailPage'
import { TracePage } from './pages/TracePage'

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id="agritrace-shared-layout">
        <BrowserRouter>
          <Routes>
            {/* Nhóm 1: Công khai & Xác thực (5 màn hình) */}
            <Route path="/" element={<HomePage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/trace" element={<TracePage />} />
            <Route path="/trace/:token" element={<TracePage />} />
            <Route element={<AuthFlipPortal />}>
              <Route path="/auth" element={null} />
              <Route path="/register" element={null} />
            </Route>
            <Route path="/login" element={<Navigate to="/auth" replace />} />
            <Route path="/403" element={<ErrorPage code="403" />} />
            <Route path="/404" element={<ErrorPage code="404" />} />

            {/* Nhóm 2: Khách hàng (2 màn hình) */}
            <Route path="/cart" element={<CheckoutPage />} />
            <Route path="/checkout" element={<Navigate to="/cart" replace />} />
            <Route path="/orders/mine" element={<OrdersPage />} />
            <Route path="/orders" element={<Navigate to="/orders/mine" replace />} />

            {/* Nhóm 3: Dashboard Hợp tác xã (5 màn hình) */}
            <Route
              path="/cooperative"
              element={<PlaceholderRoutePage title="Tổng quan Hợp tác xã" routeHint="/cooperative" />}
            />
            <Route
              path="/cooperative/profile"
              element={
                <PlaceholderRoutePage
                  title="Hồ sơ HTX & Chứng nhận"
                  routeHint="/cooperative/profile"
                />
              }
            />
            <Route
              path="/cooperative/products"
              element={
                <PlaceholderRoutePage
                  title="Quản lý Sản phẩm HTX"
                  routeHint="/cooperative/products"
                />
              }
            />
            <Route
              path="/cooperative/batches"
              element={
                <PlaceholderRoutePage
                  title="Quản lý Lô, Nhật ký & Tem QR"
                  routeHint="/cooperative/batches"
                />
              }
            />
            <Route
              path="/cooperative/orders"
              element={
                <PlaceholderRoutePage
                  title="Xử lý Đơn hàng HTX"
                  routeHint="/cooperative/orders"
                />
              }
            />

            {/* Nhóm 4: Dashboard Nhân viên Kiểm định (3 màn hình) */}
            <Route path="/staff" element={<Navigate to="/staff/verifications" replace />} />
            <Route
              path="/staff/verifications"
              element={
                <PlaceholderRoutePage
                  title="Thẩm định HTX & Chứng nhận"
                  routeHint="/staff/verifications"
                />
              }
            />
            <Route
              path="/staff/reports"
              element={
                <PlaceholderRoutePage
                  title="Xử lý Báo cáo vi phạm"
                  routeHint="/staff/reports"
                />
              }
            />
            <Route
              path="/staff/recalls"
              element={
                <PlaceholderRoutePage
                  title="Thu hồi lô khẩn cấp (Batch Recall)"
                  routeHint="/staff/recalls"
                />
              }
            />

            {/* Nhóm 5: Dashboard Quản trị viên (3 màn hình) */}
            <Route
              path="/admin"
              element={
                <PlaceholderRoutePage title="Thống kê Doanh thu 3 miền" routeHint="/admin" />
              }
            />
            <Route
              path="/admin/users"
              element={
                <PlaceholderRoutePage
                  title="Quản lý Tài khoản & Quyền"
                  routeHint="/admin/users"
                />
              }
            />
            <Route
              path="/admin/audit-logs"
              element={
                <PlaceholderRoutePage
                  title="Nhật ký Kiểm toán (AuditLog)"
                  routeHint="/admin/audit-logs"
                />
              }
            />

            <Route path="*" element={<ErrorPage code="404" />} />
          </Routes>
        </BrowserRouter>
      </LayoutGroup>
    </MotionConfig>
  )
}

export default App
