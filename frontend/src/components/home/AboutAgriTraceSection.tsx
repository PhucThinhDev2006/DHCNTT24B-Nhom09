import { useState } from 'react'
import { BadgeCheck, Minus, Plus, QrCode, Sprout, Timer } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import ocopTeaBoxImg from '../../assets/che-tan-cuong-hop-ocop-hao-dat.png'
import orchardCanopyImg from '../../assets/herobanner.jpg'
import harvestValleyImg from '../../assets/sub-herobanner.jpg'
import vietgapMangoImg from '../../assets/xoai-cat-chu-tem-vietgap-cat-lat.png'
import { ORGANIC_EASE } from '../../lib/motion'
import type { TechPillar } from '../../types/home'

export interface AboutAgriTraceSectionProps {
  readonly pillars?: readonly TechPillar[]
  readonly sectionId?: string
}

interface AccordionFeature {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly icon: 'phi' | 'diary' | 'qr' | 'standard'
  readonly imageSrc: string
  readonly imageAlt: string
}

const ABOUT_ACCORDION_ITEMS: readonly AccordionFeature[] = [
  {
    id: 'phi-control',
    title: 'Kiểm soát thời gian cách ly PHI',
    description:
      'Hệ thống tự động đối chiếu và khóa xuất lô nếu chưa đủ thời gian cách ly thuốc bảo vệ thực vật, bảo đảm an toàn thực phẩm trước khi thu hoạch.',
    icon: 'phi',
    imageSrc: orchardCanopyImg,
    imageAlt: 'Vườn cây ăn trái đạt chuẩn an toàn cách ly PHI tại hợp tác xã',
  },
  {
    id: 'cultivation-diary',
    title: 'Nhật ký canh tác minh bạch',
    description:
      'Mọi công đoạn chăm bón, tưới tiêu và thu hoạch tại hợp tác xã đều được ghi nhận nối tiếp theo thời gian thực, không thể chỉnh sửa lùi ngày.',
    icon: 'diary',
    imageSrc: harvestValleyImg,
    imageAlt: 'Cánh đồng nông sản vùng trồng chuẩn hóa tại Việt Nam',
  },
  {
    id: 'qr-verification',
    title: 'Xác thực tem QR riêng từng lô',
    description:
      'Mỗi lô nông sản xuất kho gắn một tem QR định danh duy nhất giúp khách hàng quét và đối chiếu tức thì vùng trồng, chứng nhận và trạng thái lô hàng.',
    icon: 'qr',
    imageSrc: vietgapMangoImg,
    imageAlt: 'Nông sản gắn tem chứng nhận VietGAP và định danh lô hàng',
  },
  {
    id: 'regional-standards',
    title: 'Chuẩn hóa OCOP, VietGAP & GlobalGAP',
    description:
      'Kết nối trực tiếp các hợp tác xã đã thẩm định từ 34 tỉnh thành ba miền, duy trì chất lượng đồng đều và hành trình minh bạch qua từng mùa vụ.',
    icon: 'standard',
    imageSrc: ocopTeaBoxImg,
    imageAlt: 'Đặc sản trà đạt chuẩn OCOP từ hợp tác xã vùng trồng',
  },
]

const DECK_LAYER_STYLE = [
  { y: 0, scale: 1, opacity: 1, blur: 'blur(0px)', scrimOpacity: 0, zIndex: 30 },
  { y: -14, scale: 0.94, opacity: 1, blur: 'blur(1px)', scrimOpacity: 0.22, zIndex: 20 },
  { y: -26, scale: 0.88, opacity: 1, blur: 'blur(2px)', scrimOpacity: 0.42, zIndex: 10 },
  { y: -34, scale: 0.82, opacity: 0, blur: 'blur(3px)', scrimOpacity: 0.55, zIndex: 5 },
] as const

function renderFeatureIcon(icon: AccordionFeature['icon']) {
  switch (icon) {
    case 'phi':
      return <Timer className="h-[18px] w-[18px]" aria-hidden="true" />
    case 'diary':
      return <Sprout className="h-[18px] w-[18px]" aria-hidden="true" />
    case 'qr':
      return <QrCode className="h-[18px] w-[18px]" aria-hidden="true" />
    case 'standard':
      return <BadgeCheck className="h-[18px] w-[18px]" aria-hidden="true" />
  }
}

export function AboutAgriTraceSection({
  sectionId = 've-he-thong',
}: AboutAgriTraceSectionProps) {
  const [activeId, setActiveId] = useState<string>(ABOUT_ACCORDION_ITEMS[1].id)
  const [deckFrontId, setDeckFrontId] = useState<string>(ABOUT_ACCORDION_ITEMS[1].id)

  const handleToggle = (id: string) => {
    setActiveId((prev) => (prev === id ? '' : id))
    setDeckFrontId(id)
  }

  const frontIndex = Math.max(
    0,
    ABOUT_ACCORDION_ITEMS.findIndex((item) => item.id === deckFrontId),
  )

  const handleCycleDeck = () => {
    const nextItem = ABOUT_ACCORDION_ITEMS[(frontIndex + 1) % ABOUT_ACCORDION_ITEMS.length]
    setDeckFrontId(nextItem.id)
    setActiveId(nextItem.id)
  }

  return (
    <section
      id={sectionId || undefined}
      className="mx-auto w-full max-w-[1380px] rounded-[28px] bg-white px-2 py-6 sm:px-4 sm:py-8 lg:px-6"
    >
      {/* Top Row: Eyebrow + Mixed-Font Editorial Heading (Left) & Summary Copy (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
        <div className="space-y-4 lg:col-span-6">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#4E5A4C]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" aria-hidden="true" />
            <span>Giới thiệu</span>
          </span>

          <h2 className="text-balance text-[clamp(1.85rem,3.3vw,2.95rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#111C13]">
            Rõ nguồn gốc, sạch quy trình
            <span className="mt-0.5 block font-serif font-normal italic tracking-normal text-[#111C13]">
              Vững trọn niềm tin
            </span>
          </h2>
        </div>

        <div className="lg:col-span-6 lg:flex lg:justify-end lg:pb-1">
          <div className="max-w-[46ch] space-y-2.5">
            <div className="flex justify-start">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                className="h-7 w-7 text-[#EAB308]"
              >
                <path d="M10.5 5.25C6.5 5.6 4 8.5 4 12.75V18a1.5 1.5 0 0 0 1.5 1.5h4A1.5 1.5 0 0 0 11 18v-4.25a1.5 1.5 0 0 0-1.5-1.5H7.25c.15-1.9 1.3-3.25 3.25-3.6V5.25Zm9.5 0c-4 .35-6.5 3.25-6.5 7.5V18a1.5 1.5 0 0 0 1.5 1.5h4a1.5 1.5 0 0 0 1.5-1.5v-4.25a1.5 1.5 0 0 0-1.5-1.5h-2.25c.15-1.9 1.3-3.25 3.25-3.6V5.25Z" />
              </svg>
            </div>
            <p className="text-pretty text-sm leading-relaxed text-[#4E5A4C]">
              AgriTrace OCOP số hóa toàn bộ quy trình canh tác, kiểm soát thời gian cách ly và xác
              thực nguồn gốc từng lô đặc sản ba miền theo chuẩn VietGAP, GlobalGAP và OCOP.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Row: Interactive 4-Item Accordion (Left) & Large Rounded Agricultural Photo (Right) */}
      <div className="mt-8 grid grid-cols-1 items-stretch gap-6 lg:mt-10 lg:grid-cols-12 lg:gap-8">
        {/* Left Accordion List */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-5">
          {ABOUT_ACCORDION_ITEMS.map((item) => {
            const isOpen = activeId === item.id
            const panelId = `about-panel-${item.id}`

            return (
              <div
                key={item.id}
                className="rounded-[18px] bg-[#F5F6F2] p-2.5 transition-colors duration-200 sm:p-3"
              >
                <button
                  type="button"
                  onClick={() => handleToggle(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] px-1.5 py-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E]"
                >
                  <span className="flex items-center gap-3.5">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] transition-colors duration-200 ${
                        isOpen
                          ? 'bg-[#CEF244] text-[#142614] shadow-xs'
                          : 'bg-white text-[#4E5A4C]'
                      }`}
                    >
                      {renderFeatureIcon(item.icon)}
                    </span>
                    <span className="text-sm font-semibold text-[#162016] sm:text-[15px]">
                      {item.title}
                    </span>
                  </span>

                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#4E5A4C] transition-colors duration-200 hover:text-[#162016]"
                  >
                    {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: ORGANIC_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="mt-2.5 rounded-[14px] bg-white px-4 py-3.5 text-[13px] leading-relaxed text-[#4E5A4C] shadow-[0_1px_4px_rgba(16,32,16,0.04)]">
                        {item.description}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>

        {/* Right Stacked Photo Card Deck Synced With Accordion (652x408) */}
        <div className="flex items-center justify-center pt-7 lg:col-span-7 lg:justify-end">
          <div className="relative aspect-[652/408] w-full max-w-[652px]">
            {ABOUT_ACCORDION_ITEMS.map((item, idx) => {
              const depth =
                (idx - frontIndex + ABOUT_ACCORDION_ITEMS.length) % ABOUT_ACCORDION_ITEMS.length
              const layer = DECK_LAYER_STYLE[Math.min(depth, DECK_LAYER_STYLE.length - 1)]
              const isFront = depth === 0

              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => (isFront ? handleCycleDeck() : handleToggle(item.id))}
                  aria-label={isFront ? `Xem ảnh tiếp theo (${item.title})` : `Chuyển tới ${item.title}`}
                  initial={false}
                  animate={{
                    y: layer.y,
                    scale: layer.scale,
                    opacity: layer.opacity,
                    filter: layer.blur,
                  }}
                  transition={{ duration: 0.42, ease: ORGANIC_EASE }}
                  style={{
                    zIndex: layer.zIndex,
                    transformOrigin: 'top center',
                  }}
                  className={`absolute inset-0 cursor-pointer overflow-hidden rounded-[22px] bg-[#E8ECE2] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2 ${
                    isFront
                      ? 'shadow-[0_18px_40px_rgba(17,28,19,0.14)]'
                      : 'shadow-[0_10px_24px_rgba(17,28,19,0.10)]'
                  }`}
                >
                  <img
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <motion.div
                    aria-hidden="true"
                    initial={false}
                    animate={{ opacity: layer.scrimOpacity }}
                    transition={{ duration: 0.42, ease: ORGANIC_EASE }}
                    className="pointer-events-none absolute inset-0 bg-[#141A15]"
                  />
                </motion.button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
