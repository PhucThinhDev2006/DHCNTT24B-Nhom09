import cheAmChenNuocXanhImg from '../assets/che-tan-cuong-am-chen-nuoc-xanh.png'
import cheBatTraThuongHangImg from '../assets/che-tan-cuong-bat-tra-thuong-hang.png'
import cheGoiHutChanKhongImg from '../assets/che-tan-cuong-goi-hut-chan-khong.png'
import cheHopOcopHaoDatImg from '../assets/che-tan-cuong-hop-ocop-hao-dat.png'
import cheMacroBupTraImg from '../assets/che-tan-cuong-macro-bup-tra.jpg'
import cheMuongCanhTraKhoImg from '../assets/che-tan-cuong-muong-canh-tra-kho.png'
import coffeeHatArabicaRangMocImg from '../assets/coffee-cau-dat-hat-arabica-rang-moc.jpg'
import coffeeTuiKraftVanMotChieuImg from '../assets/coffee-cau-dat-tui-kraft-van-mot-chieu.jpg'
import productCoffeeImg from '../assets/product-coffee.jpg'
import productXoaiImg from '../assets/product-xoai.jpg'
import xoaiCamTayCatHatLuuImg from '../assets/xoai-cat-chu-cam-tay-cat-hat-luu.png'
import xoaiChumChinVangImg from '../assets/xoai-cat-chu-chum-chin-vang.png'
import xoaiMiengCatHatLuuImg from '../assets/xoai-cat-chu-mieng-cat-hat-luu.jpg'
import xoaiTemVietgapCatLatImg from '../assets/xoai-cat-chu-tem-vietgap-cat-lat.png'
import xoaiThungGiayCatDoiImg from '../assets/xoai-cat-chu-thung-giay-cat-doi.png'
import xoaiXopLuoiDongThungImg from '../assets/xoai-cat-chu-xop-luoi-dong-thung.png'
import type { ProductDetailItem } from '../types/productDetail'

/**
 * Hướng dẫn thêm ảnh gallery cho màn Chi tiết sản phẩm (giống homeData.ts):
 * 1. Đặt ảnh vào `frontend/src/assets/`
 * 2. `import xoaiAngle1Img from '../assets/...'` ở đầu file này
 * 3. Thêm `src: xoaiAngle1Img` vào từng slot trong `gallerySlots` bên dưới
 */

export const PRODUCT_DETAIL_CATALOG: readonly ProductDetailItem[] = [
  {
    id: 'xoai-cat-chu-cao-lanh',
    titleLine1: 'Xoài Cát Chu Cao Lãnh',
    titleLine2: 'GlobalGAP',
    fullName: 'Xoài Cát Chu Cao Lãnh GlobalGAP',
    description:
      'Xoài Cát Chu trồng theo quy trình GlobalGAP tại vùng phù sa sông Tiền (Cao Lãnh, Đồng Tháp). Trái chín vàng đều tự nhiên, thịt dẻo mịn, ít xơ, hương thơm đặc trưng và vị ngọt thanh đậm đà.',
    breadcrumbRegion: 'Miền Nam – Đồng Tháp',
    ratingScore: '4.9',
    reviewCount: 2,
    certificationSummary: 'GlobalGAP · OCOP 5 Sao · Đồng Tháp (Miền Nam)',
    cooperativeName: 'HTX Xoài Cát Chu Mỹ Xương – Cao Lãnh',
    cooperativeStatus: 'Đã kiểm duyệt',
    categories: [
      'Trái cây Miền Nam',
      'Đặc sản Đồng Tháp',
      'Chuẩn GlobalGAP',
      'Lô thu hoạch mới',
    ],
    nutritionMetadata: [
      { label: 'Năng lượng (100g)', value: '60 kcal' },
      { label: 'Vitamin C', value: '36.4 mg (40% DV)' },
      { label: 'Độ ngọt tự nhiên (Brix)', value: '16° – 18° Brix' },
      { label: 'Chất xơ hòa tan', value: '1.6 g' },
      { label: 'Quy cách đóng gói', value: 'Thùng 2–5 kg có xốp lưới & tem QR' },
      { label: 'Bảo quản khuyến nghị', value: 'Ngăn mát 10°C – 12°C, dùng ngon trong 7–10 ngày' },
    ],
    gallerySlots: [
      {
        key: 'xoai-gallery-cover',
        label: 'Ảnh đại diện Xoài Cát Chu Cao Lãnh',
        ratioHint: '4:5',
        src: productXoaiImg,
      },
      {
        key: 'xoai-gallery-tem-vietgap',
        label: 'Xoài Cát Chu dán tem VietGAP cắt lát',
        ratioHint: '1:1',
        src: xoaiTemVietgapCatLatImg,
      },
      {
        key: 'xoai-gallery-cam-tay',
        label: 'Xoài Cát Chu chín vàng cắt hạt lựu tại vườn',
        ratioHint: '1:1',
        src: xoaiCamTayCatHatLuuImg,
      },
      {
        key: 'xoai-gallery-xop-luoi',
        label: 'Xoài Cát Chu bọc xốp lưới đóng thùng',
        ratioHint: '1:1',
        src: xoaiXopLuoiDongThungImg,
      },
      {
        key: 'xoai-gallery-thung-giay',
        label: 'Thùng xoài lót giấy & lát cắt chín mọng',
        ratioHint: '1:1',
        src: xoaiThungGiayCatDoiImg,
      },
      {
        key: 'xoai-gallery-chum-chin',
        label: 'Chùm xoài Cát Chu chín vàng nguyên cuống',
        ratioHint: '1:1',
        src: xoaiChumChinVangImg,
      },
      {
        key: 'xoai-gallery-mieng-cat',
        label: 'Cận cảnh miếng xoài cắt hạt lựu vàng óng',
        ratioHint: '1:1',
        src: xoaiMiengCatHatLuuImg,
      },
    ],
    batches: [
      {
        batchCode: 'DT-XOAI-001',
        harvestDate: '08/12/2026',
        expiryDate: '18/12/2026',
        availableQuantity: 120,
        unitLabel: 'kg',
        unitPrice: 75000,
        priceText: '75.000đ',
        phiStatusLabel: 'PHI',
        phiDetailLabel: 'Qua cách ly 14 ngày',
        safetyBadgeLabel: 'Nhật ký đã khóa',
        traceLogs: [
          {
            sequenceNumber: '#06',
            title: 'Thu hoạch & Đóng gói',
            metaText: '08/12/2026 · Đã khóa',
            shortHash: '9f4a...c21e',
          },
          {
            sequenceNumber: '#05',
            title: 'Kiểm định dư lượng & Xác nhận PHI',
            metaText: '06/12/2026 · Đã khóa',
            shortHash: '3b8c...7d04',
          },
          {
            sequenceNumber: '#04',
            title: 'Phun chế phẩm sinh học Neem',
            metaText: '22/11/2026 · Cách ly 14 ngày · Đã khóa',
            shortHash: 'a12e...8f91',
          },
        ],
      },
      {
        batchCode: 'DT-XOAI-002',
        harvestDate: '10/12/2026',
        expiryDate: '20/12/2026',
        availableQuantity: 85,
        unitLabel: 'kg',
        unitPrice: 78000,
        priceText: '78.000đ',
        phiStatusLabel: 'PHI',
        phiDetailLabel: 'Qua cách ly 15 ngày',
        safetyBadgeLabel: 'Nhật ký đã khóa',
        traceLogs: [
          {
            sequenceNumber: '#06',
            title: 'Thu hoạch chọn trái loại 1 & Dán tem QR',
            metaText: '10/12/2026 · Đã khóa',
            shortHash: 'e27d...4a09',
          },
          {
            sequenceNumber: '#05',
            title: 'Kiểm định dư lượng & Xác nhận PHI',
            metaText: '08/12/2026 · Đã khóa',
            shortHash: '6c11...b3f2',
          },
          {
            sequenceNumber: '#04',
            title: 'Tưới nhỏ giọt bổ sung khoáng hữu cơ',
            metaText: '23/11/2026 · Cách ly 0 ngày · Đã khóa',
            shortHash: '4d90...1e6c',
          },
        ],
      },
    ],
    reviews: [
      {
        id: 'rev-xoai-1',
        authorName: 'Trần Minh Quân',
        purchasedBatchCode: 'DT-XOAI-001',
        rating: 5,
        comment:
          'Xoài thơm ngọt, quét mã QR trên thùng thấy rõ ngày phun chế phẩm sinh học và ngày cách ly nên gia đình rất yên tâm.',
      },
      {
        id: 'rev-xoai-2',
        authorName: 'Lê Thu Hà',
        purchasedBatchCode: 'DT-XOAI-001',
        rating: 5,
        comment:
          'Giao từ Đồng Tháp ra Hà Nội vẫn tươi nguyên, đóng gói chắc chắn, tem QR xác thực nhanh trong 1 giây.',
      },
    ],
  },
  {
    id: 'che-non-tom-tan-cuong',
    titleLine1: 'Chè nõn tôm Tân Cương',
    titleLine2: 'OCOP 5 Sao',
    fullName: 'Chè nõn tôm Tân Cương OCOP 5 Sao',
    description:
      'Tuyển chọn 100% búp 1 tôm 1 lá hái sáng sớm trên vùng đất trung du Tân Cương, Thái Nguyên. Sao hương thủ công giữ trọn hương cốm non thanh tao, nước trà xanh vàng óng và hậu ngọt kéo dài.',
    breadcrumbRegion: 'Miền Bắc – Thái Nguyên',
    ratingScore: '4.9',
    reviewCount: 19,
    certificationSummary: 'OCOP 5 Sao · VietGAP · Thái Nguyên (Miền Bắc)',
    cooperativeName: 'HTX Chè Hảo Đạt – Tân Cương',
    cooperativeStatus: 'Đã kiểm duyệt',
    categories: [
      'Trà đặc sản Miền Bắc',
      'Đặc sản Thái Nguyên',
      'Chuẩn OCOP 5 Sao',
      'Lô thu hoạch mới',
    ],
    nutritionMetadata: [
      { label: 'Hàm lượng Polyphenol', value: '≥ 24% chất khô' },
      { label: 'Độ ẩm sau sao hương', value: '< 5.0%' },
      { label: 'L-Theanine tự nhiên', value: '1.8 – 2.2%' },
      { label: 'Nhiệt độ nước pha chuẩn', value: '80°C – 85°C (hãm 40 giây)' },
      { label: 'Quy cách đóng gói', value: 'Hộp thiếc 500g hút chân không & tem QR' },
      { label: 'Bảo quản khuyến nghị', value: 'Nơi khô ráo, tránh ánh nắng trực tiếp (12 tháng)' },
    ],
    gallerySlots: [
      {
        key: 'che-gallery-cover',
        label: 'Ảnh đại diện Chè nõn tôm Tân Cương thượng hạng',
        ratioHint: '4:5',
        src: cheBatTraThuongHangImg,
      },
      {
        key: 'che-gallery-hop-ocop',
        label: 'Hộp quà Chè Tôm Nõn HTX Hảo Đạt chuẩn OCOP 5 Sao',
        ratioHint: '1:1',
        src: cheHopOcopHaoDatImg,
      },
      {
        key: 'che-gallery-am-chen',
        label: 'Ấm chén pha nước chè xanh vàng óng Tân Cương',
        ratioHint: '1:1',
        src: cheAmChenNuocXanhImg,
      },
      {
        key: 'che-gallery-muong-tra',
        label: 'Muỗng xúc cánh trà nõn tôm xoăn đều hảo hạng',
        ratioHint: '1:1',
        src: cheMuongCanhTraKhoImg,
      },
      {
        key: 'che-gallery-goi-chan-khong',
        label: 'Gói trà hút chân không mạ vàng kèm chén gốm',
        ratioHint: '1:1',
        src: cheGoiHutChanKhongImg,
      },
      {
        key: 'che-gallery-macro-bup',
        label: 'Cận cảnh búp trà nõn tôm Tân Cương',
        ratioHint: '1:1',
        src: cheMacroBupTraImg,
      },
    ],
    batches: [
      {
        batchCode: 'TN-CHE-001',
        harvestDate: '05/12/2026',
        expiryDate: '05/12/2027',
        availableQuantity: 60,
        unitLabel: 'hộp 500g',
        unitPrice: 280000,
        priceText: '280.000đ',
        phiStatusLabel: 'PHI',
        phiDetailLabel: 'Qua cách ly 21 ngày',
        safetyBadgeLabel: 'Nhật ký đã khóa',
        traceLogs: [
          {
            sequenceNumber: '#06',
            title: 'Sao hương thủ công & Đóng gói hút chân không',
            metaText: '05/12/2026 · Đã khóa',
            shortHash: '7a9e...31bc',
          },
          {
            sequenceNumber: '#05',
            title: 'Thu hái búp 1 tôm 1 lá sáng sớm',
            metaText: '04/12/2026 · Đã khóa',
            shortHash: '5f04...88da',
          },
          {
            sequenceNumber: '#04',
            title: 'Bón phân hữu cơ vi sinh chuẩn VietGAP',
            metaText: '12/11/2026 · Cách ly 21 ngày · Đã khóa',
            shortHash: '2c81...90ef',
          },
        ],
      },
      {
        batchCode: 'TN-CHE-002',
        harvestDate: '09/12/2026',
        expiryDate: '09/12/2027',
        availableQuantity: 42,
        unitLabel: 'hộp 500g',
        unitPrice: 295000,
        priceText: '295.000đ',
        phiStatusLabel: 'PHI',
        phiDetailLabel: 'Qua cách ly 21 ngày',
        safetyBadgeLabel: 'Nhật ký đã khóa',
        traceLogs: [
          {
            sequenceNumber: '#06',
            title: 'Đóng hộp quà biếu & Gắn tem QR ký số',
            metaText: '09/12/2026 · Đã khóa',
            shortHash: '8b3d...52ac',
          },
          {
            sequenceNumber: '#05',
            title: 'Kiểm tra độ ẩm & Hương cốm tự nhiên',
            metaText: '08/12/2026 · Đã khóa',
            shortHash: '1e7a...44f0',
          },
          {
            sequenceNumber: '#04',
            title: 'Tưới phun sương nước suối sạch',
            metaText: '28/11/2026 · Cách ly 0 ngày · Đã khóa',
            shortHash: '9d21...7c3a',
          },
        ],
      },
    ],
    reviews: [
      {
        id: 'rev-che-1',
        authorName: 'Nguyễn Hoàng Nam',
        purchasedBatchCode: 'TN-CHE-001',
        rating: 5,
        comment:
          'Nước trà xanh trong, hương cốm non rất thơm và hậu ngọt sâu. Quét QR thấy rõ ngày hái và ngày sao trà.',
      },
      {
        id: 'rev-che-2',
        authorName: 'Phạm Thị Mai',
        purchasedBatchCode: 'TN-CHE-001',
        rating: 5,
        comment:
          'Mua biếu bố mẹ rất sang, tem QR kiểm tra nguồn gốc HTX Hảo Đạt cực kỳ minh bạch.',
      },
    ],
  },
  {
    id: 'ca-phe-arabica-cau-dat',
    titleLine1: 'Cà phê Arabica Cầu Đất',
    titleLine2: 'GlobalGAP',
    fullName: 'Cà phê Arabica Cầu Đất GlobalGAP',
    description:
      'Hạt Arabica Bourbon & Catimor thu hái chín đỏ 100% tại độ cao 1.500m vùng Cầu Đất (Đà Lạt, Lâm Đồng). Chế biến Honey phơi giàn nâng và rang mộc nguyên chất, nổi bật nốt hương hoa trắng, cam quýt và sô-cô-la ngọt hậu.',
    breadcrumbRegion: 'Miền Trung – Lâm Đồng',
    ratingScore: '4.9',
    reviewCount: 31,
    certificationSummary: 'GlobalGAP · Hữu cơ · Lâm Đồng (Miền Trung)',
    cooperativeName: 'HTX Cà phê Cầu Đất – Đà Lạt',
    cooperativeStatus: 'Đã kiểm duyệt',
    categories: [
      'Cà phê Miền Trung',
      'Đặc sản Lâm Đồng',
      'Chuẩn GlobalGAP',
      'Rang mộc nguyên chất',
    ],
    nutritionMetadata: [
      { label: 'Độ cao vùng trồng', value: '1.500m – 1.650m (Cầu Đất)' },
      { label: 'Hàm lượng Caffeine', value: '1.1% – 1.4% (Arabica thuần)' },
      { label: 'Phương pháp sơ chế', value: 'Honey Process phơi giàn nâng' },
      { label: 'Mức rang', value: 'Medium Roast (Pour-over / Espresso)' },
      { label: 'Quy cách đóng gói', value: 'Túi 1 kg có van thoát khí một chiều & tem QR' },
      { label: 'Bảo quản khuyến nghị', value: 'Đậy kín van sau khi mở, ngon nhất trong 6 tháng' },
    ],
    gallerySlots: [
      {
        key: 'cafe-gallery-cover',
        label: 'Ảnh đại diện Cà phê Arabica Cầu Đất',
        ratioHint: '4:5',
        src: productCoffeeImg,
      },
      {
        key: 'cafe-gallery-tui-kraft',
        label: 'Túi kraft có van một chiều Cà phê Arabica Cầu Đất 1500m',
        ratioHint: '1:1',
        src: coffeeTuiKraftVanMotChieuImg,
      },
      {
        key: 'cafe-gallery-hat-rang',
        label: 'Cận cảnh hạt cà phê Arabica Cầu Đất rang mộc nguyên chất',
        ratioHint: '1:1',
        src: coffeeHatArabicaRangMocImg,
      },
    ],
    batches: [
      {
        batchCode: 'LD-CAFE-001',
        harvestDate: '02/12/2026',
        expiryDate: '02/12/2027',
        availableQuantity: 95,
        unitLabel: 'kg',
        unitPrice: 320000,
        priceText: '320.000đ',
        phiStatusLabel: 'PHI',
        phiDetailLabel: 'Qua cách ly 18 ngày',
        safetyBadgeLabel: 'Nhật ký đã khóa',
        traceLogs: [
          {
            sequenceNumber: '#06',
            title: 'Rang mộc Medium Roast & Đóng gói van 1 chiều',
            metaText: '02/12/2026 · Đã khóa',
            shortHash: 'c42f...91be',
          },
          {
            sequenceNumber: '#05',
            title: 'Phơi giàn nâng Honey Process & Phân loại hạt',
            metaText: '28/11/2026 · Đã khóa',
            shortHash: '3a7e...60d1',
          },
          {
            sequenceNumber: '#04',
            title: 'Thu hái chọn 100% trái chín đỏ',
            metaText: '18/11/2026 · Đã khóa',
            shortHash: 'b812...45aa',
          },
        ],
      },
      {
        batchCode: 'LD-CAFE-002',
        harvestDate: '07/12/2026',
        expiryDate: '07/12/2027',
        availableQuantity: 50,
        unitLabel: 'kg',
        unitPrice: 340000,
        priceText: '340.000đ',
        phiStatusLabel: 'PHI',
        phiDetailLabel: 'Qua cách ly 18 ngày',
        safetyBadgeLabel: 'Nhật ký đã khóa',
        traceLogs: [
          {
            sequenceNumber: '#06',
            title: 'Rang sáng Light Roast cho Pour-over & Dán tem QR',
            metaText: '07/12/2026 · Đã khóa',
            shortHash: 'f19c...20e7',
          },
          {
            sequenceNumber: '#05',
            title: 'Kiểm định độ ẩm & Cupping chất lượng',
            metaText: '05/12/2026 · Đã khóa',
            shortHash: '7d40...a81c',
          },
          {
            sequenceNumber: '#04',
            title: 'Sơ chế ướt Washed từ nguồn nước suối Cầu Đất',
            metaText: '25/11/2026 · Đã khóa',
            shortHash: '2b6e...59df',
          },
        ],
      },
    ],
    reviews: [
      {
        id: 'rev-cafe-1',
        authorName: 'Đỗ Quốc Khánh',
        purchasedBatchCode: 'LD-CAFE-001',
        rating: 5,
        comment:
          'Vị chua thanh nhẹ, hương hoa quả chín rõ ràng. Xem nhật ký QR thấy cả ngày thu hái trái chín và ngày rang rất thích.',
      },
      {
        id: 'rev-cafe-2',
        authorName: 'Võ Ngọc Lan',
        purchasedBatchCode: 'LD-CAFE-001',
        rating: 5,
        comment:
          'Hạt đều, rang vừa chuẩn gu pha máy và pha phin. Đóng gói có van một chiều thơm lừng.',
      },
    ],
  },
]

export function getProductDetailById(productId?: string): ProductDetailItem | undefined {
  if (!productId) return PRODUCT_DETAIL_CATALOG[0]
  return PRODUCT_DETAIL_CATALOG.find((item) => item.id === productId)
}
