import { MotionConfig } from 'motion/react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { PlaceholderRoutePage } from './pages/PlaceholderRoutePage'

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/products/:id"
          element={<PlaceholderRoutePage title="Chi tiết sản phẩm & Chọn lô" routeHint="/products/:id" />}
        />
        <Route
          path="/trace/:token"
          element={<PlaceholderRoutePage title="Truy xuất nguồn gốc QR công khai" routeHint="/trace/:token" />}
        />
        <Route
          path="/checkout"
          element={<PlaceholderRoutePage title="Giỏ hàng & Thanh toán theo lô" routeHint="/checkout" />}
        />
        <Route
          path="/orders"
          element={<PlaceholderRoutePage title="Đơn hàng của tôi" routeHint="/orders" />}
        />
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
