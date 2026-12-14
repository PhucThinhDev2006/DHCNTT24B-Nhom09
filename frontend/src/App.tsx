import { MotionConfig } from 'motion/react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { CheckoutPage } from './pages/CheckoutPage'
import { HomePage } from './pages/HomePage'
import { OrdersPage } from './pages/OrdersPage'
import { PlaceholderRoutePage } from './pages/PlaceholderRoutePage'
import { ProductDetailPage } from './pages/ProductDetailPage'
import { TracePage } from './pages/TracePage'

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/trace/:token" element={<TracePage />} />
        <Route path="/trace" element={<Navigate to="/trace/DT-XOAI-001" replace />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route
          path="/auth"
          element={<PlaceholderRoutePage title="Đăng nhập Agritrace OCOP" routeHint="/auth" />}
        />
        <Route
          path="/register"
          element={<PlaceholderRoutePage title="Đăng ký tài khoản Agritrace OCOP" routeHint="/register" />}
        />
        <Route
          path="/cooperative"
          element={<PlaceholderRoutePage title="Cổng Hợp tác xã — Canh tác & QR" routeHint="/cooperative" />}
        />
        <Route
          path="/cooperative/profile"
          element={<PlaceholderRoutePage title="Hồ sơ HTX, Chứng nhận & Đơn hàng" routeHint="/cooperative/profile" />}
        />
        <Route
          path="/staff"
          element={<PlaceholderRoutePage title="Cổng Thẩm định & Thu hồi Lô" routeHint="/staff" />}
        />
        <Route
          path="/admin"
          element={<PlaceholderRoutePage title="Bảng điều khiển Quản trị & Doanh thu 3 miền" routeHint="/admin" />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  )
}

export default App
