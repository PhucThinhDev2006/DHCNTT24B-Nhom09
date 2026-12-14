import type {
  FeaturedBatchProduct,
  FooterColumn,
  ImageSlot,
  NavLinkItem,
  RegionFilter,
  TechPillar,
  TrustChip,
} from '../types/home'

import logoImg from '../assets/logo.png'
import herobannerImg from '../assets/herobanner.jpg'
import subherobannerImg from '../assets/sub-herobanner.jpg'
import leafPillImg from '../assets/title.jpg'
import produceBasketPillImg from '../assets/title2.jpg'
import productXoaiImg from '../assets/product-xoai.jpg'
import productCheImg from '../assets/product-che.webp'
import productCoffeeImg from '../assets/product-coffee.jpg' 
import nongdan from '../assets/nongdan.jpg'

export const BRAND_LOGO_SLOT: ImageSlot = {
  key: 'brand-logo',
  label: 'Logo',
  ratioHint: '36×36',
  src: logoImg,
}

export const HEADER_NAV_LINKS: readonly NavLinkItem[] = [
  { label: 'TRANG CHỦ', to: '/' },
  { label: 'SẢN PHẨM', to: '/#dac-san' },
  { label: 'TRA CỨU QR', to: '/trace/DT-XOAI-001' },
  { label: 'VỀ HỆ THỐNG', to: '/#ve-he-thong' },
]

export const HERO_CONTENT = {
  headlineLine1: 'Welcome to',
  headlineBrand: 'AgriTrace',
  headlineSuffix: 'OCOP',
  introText:
    'Kết nối trực tiếp đặc sản đạt chuẩn OCOP, VietGAP, GlobalG.A.P. và Hữu cơ từ 3 miền Bắc – Trung – Nam. Mọi lô hàng đều được bảo chứng bởi nhật ký canh tác bất biến SHA-256 và tem QR ký số xác thực, mang nông sản sạch chuẩn Việt từ vườn đến bàn ăn.',
  leafPillSlot: {
    key: 'hero-leaf-pill',
    label: 'Ảnh lá xanh',
    ratioHint: '144×64',
    src: leafPillImg,
  } satisfies ImageSlot,
  orchardBannerSlot: {
    key: 'hero-orchard',
    label: 'Khung ảnh vườn nông sản',
    ratioHint: '535:271',
    src: herobannerImg,
  } satisfies ImageSlot,
  harvestStripSlot: {
    key: 'harvest-strip',
    label: 'Khung ảnh thu hoạch nông sản 3 miền',
    ratioHint: '1280×320',
    src: subherobannerImg,
  } satisfies ImageSlot,
} as const

export const TRUST_CHIPS: readonly TrustChip[] = [
  { id: 'provinces', label: '63 Tỉnh/Thành', tone: 'neutral' },
  { id: 'phi', label: '100% PHI Safe', tone: 'emerald' },
  { id: 'qr', label: 'Tem QR HMAC-SHA256', tone: 'neutral' },
]

export const ABOUT_SECTION = {
  eyebrow: 'Clear & Transparent',
  heading: 'VỀ AGRITRACE',
  statValue: '100%',
  statCaption: 'Xác thực nguồn gốc',
  rightTitle: 'Ba lớp bảo chứng công nghệ cho từng lô nông sản Việt Nam',
  rightLead:
    'AgriTrace không chỉ là sàn thương mại đặc sản vùng miền, mà là hạ tầng niềm tin số hóa toàn bộ quy trình canh tác, thu hoạch và đóng gói theo chuẩn quốc tế.',
  pillars: [
    {
      id: 'phi',
      title: 'An toàn PHI',
      description: 'Tự động khóa xuất lô nếu chưa đủ thời gian cách ly thuốc bảo vệ thực vật.',
      iconName: 'shield',
    },
    {
      id: 'sha256',
      title: 'Chuỗi SHA-256',
      description: 'Mỗi nhật ký bón phân, tưới tiêu được băm nối tiếp, không thể chỉnh sửa lùi ngày.',
      iconName: 'lock',
    },
    {
      id: 'qr',
      title: 'QR HMAC-SHA256',
      description: 'Tem QR ký số chống làm giả, quét trực tiếp bằng camera điện thoại trong 1 giây.',
      iconName: 'qr',
    },
  ] satisfies readonly TechPillar[],
} as const

export const BRAND_DIVIDER_CONTENT = {
  solidText: 'AGRITRACE',
  outlinedText: 'SẢN PHẨM NỔI BẬT',
  pillSlot: {
    key: 'divider-leaf-pill',
    label: 'Ảnh giỏ nông sản',
    ratioHint: '112×48',
    src: produceBasketPillImg,
  } satisfies ImageSlot,
} as const

export const REGION_FILTER_OPTIONS: readonly { readonly value: RegionFilter; readonly label: string }[] = [
  { value: 'All', label: 'Tất cả' },
  { value: 'North', label: 'Miền Bắc' },
  { value: 'Central', label: 'Miền Trung' },
  { value: 'South', label: 'Miền Nam' },
]

export const FEATURED_BATCH_PRODUCTS: readonly FeaturedBatchProduct[] = [
  {
    id: 'xoai-cat-chu-cao-lanh',
    name: 'Xoài Cát Chu Cao Lãnh GlobalGAP',
    cooperativeName: 'HTX Mỹ Xương',
    provinceName: 'Đồng Tháp',
    region: 'South',
    regionLabel: 'Miền Nam',
    batchCode: 'DT-XOAI-001',
    priceText: '75.000đ',
    unitLabel: '/ kg',
    primaryBadge: 'GlobalG.A.P.',
    safetyBadge: 'PHI Safe',
    imageSlot: {
      key: 'product-xoai',
      label: 'Khung ảnh Xoài Cát Chu Cao Lãnh',
      ratioHint: '4:3',
      src: productXoaiImg,
    },
  },
  {
    id: 'che-non-tom-tan-cuong',
    name: 'Chè nõn tôm Tân Cương OCOP 5 Sao',
    cooperativeName: 'HTX Chè Hảo Đạt',
    provinceName: 'Thái Nguyên',
    region: 'North',
    regionLabel: 'Miền Bắc',
    batchCode: 'TN-CHE-001',
    priceText: '280.000đ',
    unitLabel: '/ hộp 500g',
    primaryBadge: 'OCOP 5 Sao',
    safetyBadge: 'SHA-256 Verified',
    imageSlot: {
      key: 'product-che',
      label: 'Khung ảnh Chè Tân Cương',
      ratioHint: '4:3',
      src: productCheImg,
    },
  },
  {
    id: 'ca-phe-arabica-cau-dat',
    name: 'Cà phê Arabica Cầu Đất GlobalGAP',
    cooperativeName: 'HTX Cầu Đất',
    provinceName: 'Lâm Đồng',
    region: 'Central',
    regionLabel: 'Miền Trung – Tây Nguyên',
    batchCode: 'LD-CAFE-001',
    priceText: '320.000đ',
    unitLabel: '/ kg',
    primaryBadge: 'GlobalG.A.P.',
    safetyBadge: 'PHI Safe',
    imageSlot: {
      key: 'product-cafe',
      label: 'Khung ảnh Cà phê Cầu Đất',
      ratioHint: '4:3',
      src: productCoffeeImg
    },
  },
]

export const QUICK_LOOKUP_CONTENT = {
  eyebrow: 'Online Verification',
  heading: 'TRA CỨU & KẾT NỐI',
  subtitle: 'Kiểm tra ngay nhật ký canh tác SHA-256 và chứng nhận an toàn PHI của từng lô hàng.',
  cooperatives: [
    'Đồng Tháp — HTX Mỹ Xương',
    'Thái Nguyên — HTX Chè Hảo Đạt',
    'Lâm Đồng — HTX Cầu Đất',
  ] as readonly string[],
  farmerImageSlot: {
    key: 'lookup-farmer',
    label: 'Khung ảnh nông dân thu hoạch',
    ratioHint: '4:5',
    src: nongdan,
  } satisfies ImageSlot,
} as const

export const CANONICAL_FOOTER = {
  brandTitle: 'AgriTrace - OCOP',
  tagline:
    'Nền tảng nông sản đặc sản 3 miền chuẩn hóa và truy xuất nguồn gốc minh bạch bằng nhật ký SHA-256.',
  ctaLabel: 'Tra cứu QR ngay',
  ctaTo: '/trace/DT-XOAI-001',
  columns: [
    {
      heading: 'Về AgriTrace',
      links: [
        { label: 'Giới thiệu hệ thống', to: '/#ve-he-thong' },
        { label: 'Chuẩn VietGAP & OCOP', to: '/#ve-he-thong' },
        { label: 'An toàn PHI', to: '/#ve-he-thong' },
      ],
    },
    {
      heading: 'Đặc sản 3 Miền',
      links: [
        { label: 'Nông sản Miền Bắc', to: '/#dac-san' },
        { label: 'Nông sản Miền Trung', to: '/#dac-san' },
        { label: 'Nông sản Miền Nam', to: '/#dac-san' },
      ],
    },
    {
      heading: 'Truy xuất & Hỗ trợ',
      links: [
        { label: 'Tra cứu mã lô QR', to: '/trace/DT-XOAI-001' },
        { label: 'Đăng ký Hợp tác xã', to: '/register' },
        { label: 'Hướng dẫn quét tem', to: '/#tra-cuu' },
      ],
    },
  ] satisfies readonly FooterColumn[],
  quickLinks: [
    { label: 'Trang chủ', to: '/' },
    { label: 'Về chúng tôi', to: '/#ve-he-thong' },
    { label: 'Câu hỏi thường gặp', to: '/#tra-cuu' },
    { label: 'Đánh giá xác thực', to: '/#dac-san' },
  ] satisfies readonly NavLinkItem[],
  copyright: '© 2026 AgriTrace — ĐHCNTT24B Nhóm 09',
  legalLinks: [
    { label: 'Điều khoản sử dụng', to: '/#ve-he-thong' },
    { label: 'Chính sách bảo mật', to: '/#ve-he-thong' },
    { label: 'Quy chuẩn truy xuất', to: '/trace/DT-XOAI-001' },
  ] satisfies readonly NavLinkItem[],
  watermark: 'AGRITRACE',
} as const
