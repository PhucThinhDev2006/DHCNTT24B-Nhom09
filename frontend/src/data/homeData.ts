import type {
  FeaturedBatchProduct,
  FooterColumn,
  ImageSlot,
  NavLinkItem,
  PriceRangeFilter,
  RegionFilter,
  TechPillar,
  TrustChip,
} from '../types/home'

import logoImg from '../assets/Logo_AgriTrace.svg'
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
  { label: 'Trang chủ', to: '/' },
  { label: 'Sản phẩm', to: '/#dac-san' },
  { label: 'Tra cứu QR', to: '/trace' },
  { label: 'Giới thiệu', to: '/#ve-he-thong' },
]

export const HERO_CONTENT = {
  headlineLine1: 'Welcome to',
  headlineBrand: 'Agritrace',
  headlineSuffix: 'OCOP',
  introText:
    'Đằng sau mỗi trái ngọt, mỗi búp trà tươi là công sức chắt chiu của bà con khắp ba miền. Agritrace OCOP gìn giữ sự tử tế ấy bằng từng hành trình được kiểm chứng rõ ràng, để vị ngọt nguyên bản của đất trời Việt Nam đến tay bạn trọn vẹn.',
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
  { id: 'provinces', label: '34 tỉnh thành', tone: 'neutral' },
  { id: 'phi', label: 'Đạt chuẩn cách ly PHI', tone: 'emerald' },
]

export const ABOUT_SECTION = {
  eyebrow: 'Clear & Transparent',
  heading: 'VỀ AGRITRACE OCOP',
  statValue: '100%',
  statCaption: 'Xác thực nguồn gốc',
  rightTitle: 'Rõ nguồn gốc, sạch quy trình, vững niềm tin',
  rightLead:
    'Agritrace OCOP không chỉ là sàn thương mại đặc sản vùng miền, mà là hạ tầng niềm tin số hóa toàn bộ quy trình canh tác, thu hoạch và đóng gói theo chuẩn quốc tế.',
  pillars: [
    {
      id: 'phi',
      title: 'PHI',
      description: 'Tự động khóa xuất lô nếu chưa đủ thời gian cách ly thuốc bảo vệ thực vật.',
      iconName: 'shield',
    },
    {
      id: 'sha256',
      title: 'Nhật ký',
      description: 'Mỗi nhật ký bón phân, tưới tiêu được băm nối tiếp, không thể chỉnh sửa lùi ngày.',
      iconName: 'lock',
    },
    {
      id: 'qr',
      title: 'Tem QR',
      description: 'QR chống làm giả, quét trực tiếp bằng camera điện thoại.',
      iconName: 'qr',
    },
  ] satisfies readonly TechPillar[],
} as const

export const BRAND_DIVIDER_CONTENT = {
  solidText: 'AGRITRACE OCOP',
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

export const CERTIFICATION_FILTER_OPTIONS: readonly string[] = [
  'GlobalGAP',
  'OCOP 5 Sao',
  'OCOP 4 Sao',
  'VietGAP',
  'Hữu cơ',
]

export const PRICE_RANGE_OPTIONS: readonly {
  readonly value: PriceRangeFilter
  readonly label: string
}[] = [
  { value: 'all', label: 'Tất cả mức giá' },
  { value: 'under-100k', label: 'Dưới 100.000đ' },
  { value: '100k-250k', label: '100.000đ – 250.000đ' },
  { value: 'over-250k', label: 'Trên 250.000đ' },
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
    lowestPrice: 75000,
    priceText: '75.000đ',
    unitLabel: '/ kg',
    ratingScore: '4.9',
    reviewCount: 2,
    primaryBadge: 'GlobalGAP',
    safetyBadge: 'PHI',
    certifications: ['GlobalGAP', 'OCOP 5 Sao'],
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
    lowestPrice: 280000,
    priceText: '280.000đ',
    unitLabel: '/ hộp 500g',
    ratingScore: '4.9',
    reviewCount: 19,
    primaryBadge: 'OCOP 5 Sao',
    safetyBadge: 'PHI',
    certifications: ['OCOP 5 Sao', 'VietGAP'],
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
    regionLabel: 'Miền Trung',
    batchCode: 'LD-CAFE-001',
    lowestPrice: 320000,
    priceText: '320.000đ',
    unitLabel: '/ kg',
    ratingScore: '4.9',
    reviewCount: 31,
    primaryBadge: 'GlobalGAP',
    safetyBadge: 'PHI',
    certifications: ['GlobalGAP', 'Hữu cơ'],
    imageSlot: {
      key: 'product-cafe',
      label: 'Khung ảnh Cà phê Cầu Đất',
      ratioHint: '4:3',
      src: productCoffeeImg,
    },
  },
  {
    id: 'quyt-hong-lai-vung',
    detailProductId: 'xoai-cat-chu-cao-lanh',
    name: 'Quýt Hồng Lai Vung VietGAP',
    cooperativeName: 'HTX Quýt Hồng Tân Thành',
    provinceName: 'Đồng Tháp',
    region: 'South',
    regionLabel: 'Miền Nam',
    batchCode: 'DT-QUYT-003',
    lowestPrice: 68000,
    priceText: '68.000đ',
    unitLabel: '/ kg',
    ratingScore: '4.8',
    reviewCount: 14,
    primaryBadge: 'VietGAP',
    safetyBadge: 'PHI',
    certifications: ['VietGAP', 'OCOP 4 Sao'],
    imageSlot: {
      key: 'product-quyt-lai-vung',
      label: 'Khung ảnh Quýt Hồng Lai Vung',
      ratioHint: '4:3',
    },
  },
  {
    id: 'cam-sanh-ham-yen',
    detailProductId: 'che-non-tom-tan-cuong',
    name: 'Cam Sành Hàm Yên OCOP 4 Sao',
    cooperativeName: 'HTX Cam Sành Hàm Yên',
    provinceName: 'Tuyên Quang',
    region: 'North',
    regionLabel: 'Miền Bắc',
    batchCode: 'TQ-CAM-002',
    lowestPrice: 115000,
    priceText: '115.000đ',
    unitLabel: '/ thùng 3kg',
    ratingScore: '4.8',
    reviewCount: 11,
    primaryBadge: 'OCOP 4 Sao',
    safetyBadge: 'PHI',
    certifications: ['OCOP 4 Sao', 'VietGAP'],
    imageSlot: {
      key: 'product-cam-ham-yen',
      label: 'Khung ảnh Cam Sành Hàm Yên',
      ratioHint: '4:3',
    },
  },
  {
    id: 'tieu-do-dak-lak',
    detailProductId: 'ca-phe-arabica-cau-dat',
    name: 'Hồ tiêu đỏ Hữu cơ Buôn Ma Thuột',
    cooperativeName: 'HTX Hồ tiêu Ea Tiêu',
    provinceName: 'Đắk Lắk',
    region: 'Central',
    regionLabel: 'Miền Trung',
    batchCode: 'DL-TIEU-004',
    lowestPrice: 195000,
    priceText: '195.000đ',
    unitLabel: '/ hộp 500g',
    ratingScore: '5.0',
    reviewCount: 9,
    primaryBadge: 'Hữu cơ',
    safetyBadge: 'PHI',
    certifications: ['Hữu cơ', 'OCOP 4 Sao'],
    imageSlot: {
      key: 'product-tieu-dak-lak',
      label: 'Khung ảnh Hồ tiêu đỏ Đắk Lắk',
      ratioHint: '4:3',
    },
  },
]

export const QUICK_LOOKUP_CONTENT = {
  eyebrow: 'Online Verification',
  heading: 'TRA CỨU & KẾT NỐI',
  subtitle: 'Kiểm tra ngay nhật ký canh tác minh bạch và chứng nhận an toàn PHI của từng lô hàng.',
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
  brandTitle: 'AgriTrace OCOP',
  tagline:
    'Nền tảng nông sản đặc sản 3 miền chuẩn hóa và truy xuất nguồn gốc minh bạch theo từng lô hàng.',
  ctaLabel: 'TRA CỨU VỚI QR CODE',
  ctaTo: '/trace',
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
      heading: 'Đặc sản 3 miền',
      links: [
        { label: 'Nông sản Miền Bắc', to: '/?region=North#dac-san' },
        { label: 'Nông sản Miền Trung', to: '/?region=Central#dac-san' },
        { label: 'Nông sản Miền Nam', to: '/?region=South#dac-san' },
      ],
    },
    {
      heading: 'Truy xuất & Hỗ trợ',
      links: [
        { label: 'Tra cứu mã lô QR', to: '/trace' },
        { label: 'Đăng ký Hợp tác xã', to: '/register' },
        { label: 'Hướng dẫn quét mã QR', to: '/#tra-cuu' },
      ],
    },
  ] satisfies readonly FooterColumn[],
  quickLinks: [
    { label: 'Trang chủ', to: '/' },
    { label: 'Sản phẩm', to: '/products' },
    { label: 'Giới thiệu', to: '/#ve-he-thong' },
    { label: 'Câu hỏi thường gặp', to: '/faq' },
    { label: 'Đánh giá', to: '/reviews' },
  ] satisfies readonly NavLinkItem[],
  copyright: '© 2026 AgriTrace — ĐHCNTT24B Nhóm 09',
  legalLinks: [
    { label: 'Điều khoản sử dụng', to: '/#ve-he-thong' },
    { label: 'Chính sách bảo mật', to: '/#ve-he-thong' },
    { label: 'Quy chuẩn truy xuất', to: '/trace' },
  ] satisfies readonly NavLinkItem[],
  watermark: 'AGRITRACE',
} as const
