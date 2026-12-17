import anhdangnhapImg from '../assets/anhdangnhap.jpg'
import type { AuthCarouselConfig } from '../types/auth'

/**
 * Hướng dẫn thêm ảnh nền bên phải cho màn Đăng nhập & Đăng ký (giống homeData.ts):
 * 1. Đặt ảnh vào `frontend/src/assets/`
 * 2. `import ... from '../assets/...'` ở đầu file này
 * 3. Gắn `src: ...` vào `LOGIN_CAROUSEL.photoSlot` và `REGISTER_CAROUSEL.photoSlot`
 */

export const LOGIN_CAROUSEL: AuthCarouselConfig = {
  photoSlot: {
    key: 'auth-login-hero',
    label: 'Ảnh nền đăng nhập Agritrace OCOP',
    ratioHint: '4:5',
    src: anhdangnhapImg,
  },
  stories: [
    {
      id: 'login-story-1',
      quote:
        '“Mỗi lô xoài Cát Chu đều khóa nhật ký canh tác minh bạch và đếm đủ ngày cách ly thuốc BVTV trước khi in tem QR — người mua quét là thấy trọn hành trình từ vườn tới bàn ăn.”',
      author: 'Nguyễn Văn Minh',
      role: 'Chủ nhiệm HTX Xoài Cát Chu Mỹ Xương',
      region: 'Cao Lãnh, Đồng Tháp · GlobalGAP',
    },
    {
      id: 'login-story-2',
      quote:
        '“Nhờ chuẩn hóa nhật ký lô chè Tân Cương trên Agritrace OCOP, khách hàng từ Hà Nội đến TP.HCM đều kiểm chứng được ngày hái, mẻ sao và chứng nhận VietGAP chỉ bằng một lần quét QR.”',
      author: 'Trần Thị Lan',
      role: 'Giám đốc HTX Chè Hảo Đạt',
      region: 'Tân Cương, Thái Nguyên · OCOP 5 Sao',
    },
    {
      id: 'login-story-3',
      quote:
        '“Từng bao hạt Arabica Cầu Đất được gắn mã lô riêng từ lúc thu hái trái chín đến sơ chế ướt, giúp nhà rang xay và người tiêu dùng an tâm tuyệt đối về nguồn gốc.”',
      author: 'Lê Hoàng Nam',
      role: 'Đại diện HTX Cà phê Cầu Đất',
      region: 'Đà Lạt, Lâm Đồng · VietGAP',
    },
  ],
}

export const REGISTER_CAROUSEL: AuthCarouselConfig = {
  photoSlot: {
    key: 'auth-register-hero',
    label: 'Ảnh nền đăng ký Agritrace OCOP',
    ratioHint: '4:5',
    src: anhdangnhapImg,
  },
  stories: [
    {
      id: 'register-story-1',
      quote:
        '“Từ khi gắn tem QR chống làm giả cho từng lô chè nõn tôm Tân Cương, khách hàng trên cả 3 miền đặt mua trực tiếp tăng gấp đôi và hoàn toàn tin tưởng vào quy trình canh tác sạch.”',
      author: 'Phạm Thị Lan Hương',
      role: 'Giám đốc HTX Chè Đặc Sản Hảo Đạt',
      region: 'Tân Cương, Thái Nguyên · OCOP 5 Sao',
    },
    {
      id: 'register-story-2',
      quote:
        '“Mỗi lô xoài Cát Chu Cao Lãnh xuất vườn đều lưu nhật ký VietGAP và mã QR truy xuất minh bạch. Thương lái và người tiêu dùng thành phố đặt hàng ổn định quanh năm.”',
      author: 'Nguyễn Văn Tám',
      role: 'Chủ nhiệm HTX Xoài Mỹ Xương',
      region: 'Cao Lãnh, Đồng Tháp · VietGAP & OCOP 4 Sao',
    },
    {
      id: 'register-story-3',
      quote:
        '“Nhờ nền tảng Agritrace OCOP kết nối trực tiếp từ nông trại Cầu Đất đến người thưởng thức, cà phê Arabica sơ chế mật ong của chúng tôi giữ trọn giá trị nguyên bản.”',
      author: 'Trần Minh Khôi',
      role: 'Nhà sáng lập Nông trại Cà phê Cầu Đất',
      region: 'Đà Lạt, Lâm Đồng · GlobalGAP',
    },
  ],
}
