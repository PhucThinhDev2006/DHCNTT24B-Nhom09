import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Link, useNavigate } from 'react-router-dom'
import { ORGANIC_EASE } from '../../lib/motion'
import cheAmChenImg from '../../assets/che-tan-cuong-am-chen-nuoc-xanh.png'
import cheBatTraImg from '../../assets/che-tan-cuong-bat-tra-thuong-hang.png'
import cheHopOcopImg from '../../assets/che-tan-cuong-hop-ocop-hao-dat.png'
import cheMacroImg from '../../assets/che-tan-cuong-macro-bup-tra.jpg'
import coffeeHatImg from '../../assets/coffee-cau-dat-hat-arabica-rang-moc.jpg'
import coffeeTuiImg from '../../assets/coffee-cau-dat-tui-kraft-van-mot-chieu.jpg'
import productCheImg from '../../assets/product-che.webp'
import productCoffeeImg from '../../assets/product-coffee.jpg'
import productXoaiImg from '../../assets/product-xoai.jpg'
import xoaiChumImg from '../../assets/xoai-cat-chu-chum-chin-vang.png'
import xoaiHatLuuImg from '../../assets/xoai-cat-chu-mieng-cat-hat-luu.jpg'
import xoaiTemImg from '../../assets/xoai-cat-chu-tem-vietgap-cat-lat.png'

interface GalleryTile {
  readonly src: string
  readonly alt: string
}

const COLUMN_ONE_TILES: readonly GalleryTile[] = [
  { src: productXoaiImg, alt: 'Xoài Cát Chu Cao Lãnh' },
  { src: cheAmChenImg, alt: 'Ấm chén trà Tân Cương Thái Nguyên' },
  { src: coffeeHatImg, alt: 'Hạt cà phê Arabica Cầu Đất rang mộc' },
  { src: xoaiChumImg, alt: 'Chùm xoài Cát Chu chín vàng' },
]

const COLUMN_TWO_TILES: readonly GalleryTile[] = [
  { src: productCheImg, alt: 'Trà Tân Cương Thái Nguyên' },
  { src: xoaiHatLuuImg, alt: 'Xoài Cát Chu cắt hạt lựu' },
  { src: cheHopOcopImg, alt: 'Hộp trà OCOP Hảo Đạt' },
  { src: productCoffeeImg, alt: 'Cà phê đặc sản Cầu Đất' },
]

const COLUMN_THREE_TILES: readonly GalleryTile[] = [
  { src: coffeeTuiImg, alt: 'Túi cà phê Arabica Cầu Đất' },
  { src: cheMacroImg, alt: 'Búp trà xanh Tân Cương' },
  { src: xoaiTemImg, alt: 'Xoài Cát Chu tem VietGAP' },
  { src: cheBatTraImg, alt: 'Bát trà thượng hạng Thái Nguyên' },
]

const SEGMENT_KEYS = ['seg-a', 'seg-b', 'seg-c'] as const
const COLUMN_DRIFT_DURATION_SECONDS = 56

interface MovingPhotoColumnProps {
  readonly tiles: readonly GalleryTile[]
  readonly direction: 'up' | 'down'
  readonly duration: number
  readonly offsetClassName: string
  readonly prefersReducedMotion: boolean
}

function MovingPhotoColumn({
  tiles,
  direction,
  duration,
  offsetClassName,
  prefersReducedMotion,
}: MovingPhotoColumnProps) {
  const animateY = direction === 'down' ? ['-33.3333%', '0%'] : ['0%', '-33.3333%']

  return (
    <div className={offsetClassName}>
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: animateY }}
        transition={
          prefersReducedMotion
            ? undefined
            : {
                duration,
                ease: 'linear',
                repeat: Infinity,
              }
        }
        className="flex flex-col will-change-transform"
      >
        {SEGMENT_KEYS.map((segKey, segIdx) => (
          <div
            key={segKey}
            aria-hidden={segIdx > 0 || undefined}
            className="flex flex-col gap-3.5 pb-3.5 sm:gap-4 sm:pb-4 xl:gap-5 xl:pb-5"
          >
            {tiles.map((tile) => (
              <div
                key={`${segKey}-${tile.alt}`}
                className="aspect-square w-full overflow-hidden rounded-[20px] bg-[#E8ECE2] sm:rounded-[24px]"
              >
                <img
                  src={tile.src}
                  alt={segIdx === 0 ? tile.alt : ''}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  )
}

export function AllProductsBridgeSection() {
  const prefersReducedMotion = useReducedMotion() ?? false
  const navigate = useNavigate()
  const [isLaunching, setIsLaunching] = useState(false)
  const navTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current)
    }
  }, [])

  const handleNavigateAllProducts = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0 ||
      prefersReducedMotion
    ) {
      return
    }

    event.preventDefault()
    if (isLaunching) return

    setIsLaunching(true)
    if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current)
    navTimerRef.current = window.setTimeout(() => {
      navigate('/products')
    }, 380)
  }

  return (
    <section
      aria-label="Khám phá thêm sản phẩm nổi bật"
      className="relative flex min-h-[100svh] w-full flex-col overflow-hidden bg-white lg:flex-row"
    >
      {/* Left Column: Strictly 4 Wireframe Elements (Eyebrow, 2-Line Title, Copy Block, Pill CTA with Arrow Circle) */}
      <div className="relative z-30 flex w-full flex-col justify-center px-6 py-16 sm:px-10 lg:w-[46%] lg:py-20 lg:pl-16 lg:pr-10 xl:pl-24">
        <div className="max-w-[460px]">
          <p className="inline-flex items-center uppercase gap-2 text-xs font-semibold tracking-wide text-[#4E5A4C]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" aria-hidden="true" />
            <span>Còn nhiều hơn thế!</span>
          </p>

          <h2 className="mt-4 text-balance text-[clamp(2rem,3.3vw,3.1rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#141A15]">
            Khám phá thêm
            <span className="mt-1 block font-serif font-medium italic tracking-normal">
              sản phẩm nổi bật
            </span>
          </h2>

          <p className="mt-8 text-pretty text-sm leading-relaxed text-[#4E5A4C] sm:text-[15px]">
            Từ búp chè trên đồi sương đến trái xoài chín nắng phương Nam, mỗi đặc sản đều mang theo hơi thở của vùng đất sinh ra nó.
          </p>

          <div className="mt-8">
            <Link
              to="/products"
              onClick={handleNavigateAllProducts}
              className="group relative inline-flex h-12 cursor-pointer items-center overflow-hidden rounded-full bg-[#1E2D1E] pl-[52px] pr-6 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#2C422B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E2D1E] focus-visible:ring-offset-2"
            >
              {/* Left Circular Arrow Pill That Sweeps & Stretches Across to the Right on Click */}
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{
                  width: isLaunching ? 'calc(100% - 12px)' : '36px',
                }}
                transition={{ duration: 0.36, ease: ORGANIC_EASE }}
                className="absolute bottom-1.5 left-1.5 top-1.5 z-20 flex items-center justify-end rounded-full bg-white pr-[10px] text-[#1E2D1E]"
              >
                <ArrowRight
                  className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                    isLaunching ? 'translate-x-0.5' : 'group-hover:translate-x-0.5'
                  }`}
                />
              </motion.span>

              <motion.span
                initial={false}
                animate={
                  isLaunching
                    ? { opacity: 0, x: 10, filter: 'blur(2px)' }
                    : { opacity: 1, x: 0, filter: 'blur(0px)' }
                }
                transition={{ duration: 0.26, ease: ORGANIC_EASE }}
                className="relative z-10 whitespace-nowrap"
              >
                Tất cả sản phẩm
              </motion.span>
            </Link>
          </div>
        </div>
      </div>

      {/* Right Column: 3 Tilted Staggered Photo Columns With Gentle Equal-Speed Drift */}
      <div className="relative min-h-[380px] w-full overflow-hidden lg:min-h-[100svh] lg:w-[54%] lg:overflow-visible">
        <div className="absolute -inset-y-20 -right-10 left-4 grid rotate-[8deg] grid-cols-3 gap-3.5 sm:-right-12 sm:left-6 sm:gap-4 lg:-inset-y-24 lg:-right-16 lg:left-14 xl:gap-5">
          <MovingPhotoColumn
            tiles={COLUMN_ONE_TILES}
            direction="down"
            duration={COLUMN_DRIFT_DURATION_SECONDS}
            offsetClassName="-translate-y-10"
            prefersReducedMotion={prefersReducedMotion}
          />
          <MovingPhotoColumn
            tiles={COLUMN_TWO_TILES}
            direction="up"
            duration={COLUMN_DRIFT_DURATION_SECONDS}
            offsetClassName="translate-y-10"
            prefersReducedMotion={prefersReducedMotion}
          />
          <MovingPhotoColumn
            tiles={COLUMN_THREE_TILES}
            direction="down"
            duration={COLUMN_DRIFT_DURATION_SECONDS}
            offsetClassName="-translate-y-4"
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>
      </div>

      {/* Subtle Half-Height Top & Bottom Edge Fade Veils */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-12 bg-gradient-to-b from-white/80 via-white/30 to-transparent sm:h-14"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-12 bg-gradient-to-t from-white/80 via-white/30 to-transparent sm:h-14"
      />
    </section>
  )
}
