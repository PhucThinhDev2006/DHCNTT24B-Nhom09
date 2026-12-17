import cheAmChenImg from '../assets/che-tan-cuong-am-chen-nuoc-xanh.png'
import cheBatTraImg from '../assets/che-tan-cuong-bat-tra-thuong-hang.png'
import cheGoiHutChanKhongImg from '../assets/che-tan-cuong-goi-hut-chan-khong.png'
import cheHopOcopImg from '../assets/che-tan-cuong-hop-ocop-hao-dat.png'
import cheMacroBupTraImg from '../assets/che-tan-cuong-macro-bup-tra.jpg'
import cheMuongCanhTraImg from '../assets/che-tan-cuong-muong-canh-tra-kho.png'
import coffeeHatRangMocImg from '../assets/coffee-cau-dat-hat-arabica-rang-moc.jpg'
import coffeeTuiKraftImg from '../assets/coffee-cau-dat-tui-kraft-van-mot-chieu.jpg'
import productCheImg from '../assets/product-che.webp'
import productCoffeeImg from '../assets/product-coffee.jpg'
import productXoaiImg from '../assets/product-xoai.jpg'
import xoaiCamTayImg from '../assets/xoai-cat-chu-cam-tay-cat-hat-luu.png'
import xoaiChumChinVangImg from '../assets/xoai-cat-chu-chum-chin-vang.png'
import xoaiMiengCatImg from '../assets/xoai-cat-chu-mieng-cat-hat-luu.jpg'
import xoaiTemVietgapImg from '../assets/xoai-cat-chu-tem-vietgap-cat-lat.png'
import xoaiThungGiayImg from '../assets/xoai-cat-chu-thung-giay-cat-doi.png'
import xoaiXopLuoiImg from '../assets/xoai-cat-chu-xop-luoi-dong-thung.png'
import type { ImageSlot } from '../types/home'

/** Normalize certification text so UI strictly displays GlobalGAP (never GlobalG.A.P.). */
export function normalizeCertificationLabel(raw: string): string {
  return raw
    .replace(/GlobalG\.A\.P\./gi, 'GlobalGAP')
    .replace(/OCOP 5 Sao Quốc gia/gi, 'OCOP 5 Sao')
    .replace(/Hữu cơ Việt Nam \(TCVN\)/gi, 'Hữu cơ')
    .trim()
}

export function formatApiDate(value?: string | null): string {
  if (!value) return 'Đang cập nhật'
  const isoDateMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim())
  if (isoDateMatch) {
    const [, year, month, day] = isoDateMatch
    return `${day}/${month}/${year}`
  }
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  const day = String(parsed.getDate()).padStart(2, '0')
  const month = String(parsed.getMonth() + 1).padStart(2, '0')
  const year = parsed.getFullYear()
  return `${day}/${month}/${year}`
}

export function formatApiDateTime(value?: string | null): string {
  if (!value) return 'Đang cập nhật'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return formatApiDate(value)
  const day = String(parsed.getDate()).padStart(2, '0')
  const month = String(parsed.getMonth() + 1).padStart(2, '0')
  const year = parsed.getFullYear()
  const hours = String(parsed.getHours()).padStart(2, '0')
  const minutes = String(parsed.getMinutes()).padStart(2, '0')
  return `${day}/${month}/${year} ${hours}:${minutes}`
}

export function isUsableImageUrl(url: string): boolean {
  const trimmed = url.trim()
  return (
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('data:image/') ||
    /^https?:\/\//i.test(trimmed)
  )
}

export function extractProductImageUrls(metadataJson?: string | null): readonly string[] {
  if (!metadataJson?.trim()) return []
  try {
    const parsed = JSON.parse(metadataJson) as unknown
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const obj = parsed as Record<string, unknown>
      if (Array.isArray(obj.imageUrls)) {
        const list = obj.imageUrls
          .filter((item): item is string => typeof item === 'string' && isUsableImageUrl(item))
          .map((item) => item.trim())
        if (list.length > 0) return list
      }
      if (typeof obj.imageUrl === 'string' && isUsableImageUrl(obj.imageUrl)) {
        return [obj.imageUrl.trim()]
      }
    }
    return []
  } catch {
    return []
  }
}

export function resolveCardImageSlot(
  productName: string,
  productId: string,
  primaryImageUrl?: string | null,
): ImageSlot {
  if (primaryImageUrl && isUsableImageUrl(primaryImageUrl)) {
    return {
      key: `card-${productId}`,
      label: `Ảnh ${productName}`,
      ratioHint: '4:3',
      src: primaryImageUrl.trim(),
    }
  }

  const lower = productName.toLowerCase()

  if (lower.includes('xoài cát chu')) {
    return {
      key: `card-${productId}`,
      label: `Ảnh ${productName}`,
      ratioHint: '4:3',
      src: productXoaiImg,
    }
  }
  if (lower.includes('chè nõn tôm') || lower.includes('tân cương')) {
    return {
      key: `card-${productId}`,
      label: `Ảnh ${productName}`,
      ratioHint: '4:3',
      src: productCheImg,
    }
  }
  if (lower.includes('arabica') || lower.includes('cầu đất') || lower.includes('cà phê')) {
    return {
      key: `card-${productId}`,
      label: `Ảnh ${productName}`,
      ratioHint: '4:3',
      src: productCoffeeImg,
    }
  }

  return {
    key: `card-${productId}`,
    label: `Ảnh ${productName}`,
    ratioHint: '4:3',
  }
}

export function resolveProductGallerySlots(
  productName: string,
  productId: string,
  metadataJson?: string | null,
): readonly ImageSlot[] {
  const uploadedUrls = extractProductImageUrls(metadataJson)
  if (uploadedUrls.length > 0) {
    return uploadedUrls.map((src, index) => ({
      key: `${productId}-uploaded-${index + 1}`,
      label: index === 0 ? `Ảnh đại diện ${productName}` : `Ảnh ${index + 1} ${productName}`,
      ratioHint: index === 0 ? '4:5' : '1:1',
      src,
    }))
  }

  const lower = productName.toLowerCase()

  if (lower.includes('xoài cát chu')) {
    return [
      { key: `${productId}-1`, label: 'Ảnh đại diện Xoài Cát Chu Cao Lãnh', ratioHint: '4:5', src: productXoaiImg },
      { key: `${productId}-2`, label: 'Xoài Cát Chu dán tem VietGAP cắt lát', ratioHint: '1:1', src: xoaiTemVietgapImg },
      { key: `${productId}-3`, label: 'Chùm Xoài Cát Chu chín vàng tại vườn', ratioHint: '1:1', src: xoaiChumChinVangImg },
      { key: `${productId}-4`, label: 'Xoài Cát Chu cầm tay cắt hạt lựu', ratioHint: '1:1', src: xoaiCamTayImg },
      { key: `${productId}-5`, label: 'Xoài Cát Chu bọc xốp lưới đóng thùng', ratioHint: '1:1', src: xoaiXopLuoiImg },
      { key: `${productId}-6`, label: 'Thùng giấy Xoài Cát Chu cắt đôi', ratioHint: '1:1', src: xoaiThungGiayImg },
      { key: `${productId}-7`, label: 'Miếng Xoài Cát Chu cắt hạt lựu chín mọng', ratioHint: '1:1', src: xoaiMiengCatImg },
    ]
  }

  if (lower.includes('chè nõn tôm') || lower.includes('tân cương')) {
    return [
      { key: `${productId}-1`, label: 'Bát trà Chè nõn tôm Tân Cương thượng hạng', ratioHint: '4:5', src: cheBatTraImg },
      { key: `${productId}-2`, label: 'Ấm chén nước trà xanh vàng Tân Cương', ratioHint: '1:1', src: cheAmChenImg },
      { key: `${productId}-3`, label: 'Hộp quà Chè Tân Cương OCOP 5 Sao', ratioHint: '1:1', src: cheHopOcopImg },
      { key: `${productId}-4`, label: 'Cánh trà nõn tôm khô tuyển chọn', ratioHint: '1:1', src: cheMuongCanhTraImg },
      { key: `${productId}-5`, label: 'Gói Chè Tân Cương hút chân không', ratioHint: '1:1', src: cheGoiHutChanKhongImg },
      { key: `${productId}-6`, label: 'Cận cảnh búp trà xanh Tân Cương', ratioHint: '1:1', src: cheMacroBupTraImg },
    ]
  }

  if (lower.includes('arabica') || lower.includes('cầu đất') || lower.includes('cà phê')) {
    return [
      { key: `${productId}-1`, label: 'Ảnh đại diện Cà phê Arabica Cầu Đất', ratioHint: '4:5', src: productCoffeeImg },
      { key: `${productId}-2`, label: 'Túi kraft van một chiều Cà phê Arabica Cầu Đất', ratioHint: '1:1', src: coffeeTuiKraftImg },
      { key: `${productId}-3`, label: 'Hạt cà phê Arabica Cầu Đất rang mộc nguyên chất', ratioHint: '1:1', src: coffeeHatRangMocImg },
      { key: `${productId}-4`, label: 'Khu vực sơ chế & phơi giàn nâng', ratioHint: '1:1' },
      { key: `${productId}-5`, label: 'Tem QR truy xuất lô cà phê', ratioHint: '1:1' },
    ]
  }

  return [
    { key: `${productId}-1`, label: `Ảnh chính ${productName}`, ratioHint: '4:5' },
    { key: `${productId}-2`, label: `Ảnh vùng trồng ${productName}`, ratioHint: '1:1' },
    { key: `${productId}-3`, label: `Ảnh đóng gói & kiểm định`, ratioHint: '1:1' },
    { key: `${productId}-4`, label: `Ảnh chứng nhận vùng trồng`, ratioHint: '1:1' },
    { key: `${productId}-5`, label: `Ảnh tem QR truy xuất`, ratioHint: '1:1' },
  ]
}

/**
 * Extracts the primary unit word from compound packaging strings.
 * Examples: "hộp 300g" -> "hộp", "gói 250g" -> "gói", "kg" -> "kg"
 */
export function formatShortUnit(unitLabel: string): string {
  const trimmed = unitLabel.trim()
  if (!trimmed) return ''
  const [primary] = trimmed.split(/\s+/)
  return primary ?? trimmed
}

/**
 * Formats unit display for product nutrition/specification metrics.
 * Examples: "hộp 300g" -> "1 hộp / 300g", "kg" -> "1 kg"
 */
export function formatUnitMetricDisplay(unitLabel: string): string {
  const trimmed = unitLabel.trim()
  if (!trimmed) return '1 đơn vị'
  const match = /^(\S+)\s+(.+)$/.exec(trimmed)
  if (match) {
    return `1 ${match[1]} / ${match[2]}`
  }
  return `1 ${trimmed}`
}
