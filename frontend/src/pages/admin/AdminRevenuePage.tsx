import { Fragment, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  Award,
  Building2,
  CheckCircle2,
  ChevronDown,
  Coins,
  Loader2,
  MapPin,
  Receipt,
  RefreshCw,
  ShoppingBag,
  SlidersHorizontal,
  TrendingUp,
  X,
} from 'lucide-react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AdminPortalShell } from '../../components/admin/AdminPortalShell'
import { formatVnd } from '../../data/checkoutData'
import { useAdminRevenue } from '../../hooks/useAdminPortal'
import { ORGANIC_EASE } from '../../lib/motion'
import type { AdminPeriodKey } from '../../types/admin'

const PERIOD_OPTIONS: readonly { readonly key: AdminPeriodKey; readonly label: string }[] = [
  { key: '2026-12', label: 'Tháng 12/2026' },
  { key: '2026-Q4', label: 'Quý IV/2026' },
  { key: '2026-ALL', label: 'Cả năm 2026' },
]

const REGION_HEX_COLOR: Record<string, string> = {
  'Miền Nam': '#15520D',
  'Miền Bắc': '#44681E',
  'Miền Trung': '#C78A22',
}

const REGION_PILL_STYLE: Record<string, string> = {
  'Miền Nam': 'bg-tertiary-fixed/55 text-on-tertiary-fixed',
  'Miền Bắc': 'bg-secondary-container/85 text-tertiary',
  'Miền Trung': 'bg-ocop-honey/90 text-ocop-amber',
}

function formatCompactVndPill(value: number): string {
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(2).replace(/\.?0+$/, '').replace('.', ',')} tỷ`
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '').replace('.', ',')} tr`
  }
  return `${Math.round(value / 1_000)}k`
}

const PROVINCE_BAR_COLORS = ['#15520D', '#2F6B24', '#44681E', '#6B8E3D', '#95B06B'] as const
const COOP_BAR_COLORS = ['#1B1C1B', '#2F6B24', '#44681E', '#6B8E3D', '#95B06B'] as const

function formatShortCoopAxisLabel(name: string): string {
  const compact = name.replace(/^HTX\s+/i, '').split(/[–-]/)[0].trim()
  return compact.length > 13 ? `${compact.slice(0, 12)}…` : compact
}

function formatAxisVnd(value: number): string {
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}tỷ`
  }
  if (value >= 1_000_000) {
    return `${Math.round(value / 1_000_000)}tr`
  }
  return value.toLocaleString('vi-VN')
}

interface ProvinceTooltipPayloadItem {
  readonly payload?: {
    readonly label: string
    readonly sublabel: string
    readonly gmv: number
    readonly sharePercent: number
  }
}

function ProvinceColumnTooltip({
  active,
  payload,
}: {
  readonly active?: boolean
  readonly payload?: readonly ProvinceTooltipPayloadItem[]
}) {
  const item = payload?.[0]?.payload
  if (!active || !item) return null
  return (
    <div className="rounded-xl bg-on-primary-fixed px-3.5 py-2.5 text-xs text-surface-container-lowest shadow-lg">
      <p className="font-bold">{item.label}</p>
      <p className="text-[11px] text-surface-container-low/80">{item.sublabel}</p>
      <p className="font-mono-tech mt-1.5 text-xs font-extrabold text-tertiary-fixed tabular-nums">
        {formatVnd(item.gmv)}
      </p>
    </div>
  )
}

const DONUT_CENTER = 100
const DONUT_RADIUS = 66
const DONUT_STROKE_WIDTH = 17
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS

interface AnimatedCounterProps {
  readonly value: number
  readonly decimals?: number
  readonly duration?: number
}

function AnimatedCounter({ value, decimals = 0, duration = 0.95 }: AnimatedCounterProps) {
  const count = useMotionValue(0)
  const formatted = useTransform(count, (latest) =>
    decimals > 0
      ? latest.toFixed(decimals).replace('.', ',')
      : Math.round(latest).toLocaleString('vi-VN'),
  )

  useEffect(() => {
    const controls = animate(count, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
    })
    return () => controls.stop()
  }, [count, value, duration])

  return <motion.span className="tabular-nums">{formatted}</motion.span>
}

export function AdminRevenuePage() {
  const {
    period,
    analytics,
    settlements,
    isLoading,
    error,
    confirmingCoopId,
    commissionConfig,
    isSavingCommission,
    toastMessage,
    setPeriod,
    reload,
    handleConfirmSettlement,
    handleSaveCommissionConfig,
  } = useAdminRevenue()
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null)
  const [isCommissionModalOpen, setIsCommissionModalOpen] = useState(false)
  const [premiumInput, setPremiumInput] = useState('4')
  const [standardInput, setStandardInput] = useState('5')
  const [defaultInput, setDefaultInput] = useState('6')
  const [commissionNote, setCommissionNote] = useState('')

  const handleOpenCommissionModal = () => {
    setPremiumInput(String(commissionConfig.premiumRatePercent))
    setStandardInput(String(commissionConfig.standardRatePercent))
    setDefaultInput(String(commissionConfig.defaultRatePercent))
    setCommissionNote('')
    setIsCommissionModalOpen(true)
  }

  const handleSubmitCommission = async () => {
    const ok = await handleSaveCommissionConfig(
      Number(premiumInput),
      Number(standardInput),
      Number(defaultInput),
      commissionNote.trim() || undefined,
    )
    if (ok) setIsCommissionModalOpen(false)
  }

  const gmvInBillions = analytics.totalGmv >= 1_000_000_000
  const gmvNumeric = gmvInBillions
    ? Number((analytics.totalGmv / 1_000_000_000).toFixed(2))
    : Number((analytics.totalGmv / 1_000_000).toFixed(1))

  const commissionInMillions = Number((analytics.totalCommission / 1_000_000).toFixed(1))

  const donutSegments = useMemo(() => {
    const positiveRegions = analytics.regions.filter((r) => r.sharePercent > 0)
    // Round caps extend DONUT_STROKE_WIDTH / 2 on each end -> reserve stroke width + visible gap
    const gap = positiveRegions.length > 1 ? DONUT_STROKE_WIDTH + 9 : 0
    return analytics.regions.reduce<
      readonly {
        readonly region: string
        readonly gmv: number
        readonly sharePercent: number
        readonly ordersCount: number
        readonly color: string
        readonly pillClass: string
        readonly barClass: string
        readonly dashLength: number
        readonly dashOffset: number
        readonly badgeLeftPct: number
        readonly badgeTopPct: number
      }[]
    >((acc, item) => {
      const prevShare = acc.reduce((sum, seg) => sum + seg.sharePercent, 0)
      const prevArc = (prevShare / 100) * DONUT_CIRCUMFERENCE
      const rawLength = (item.sharePercent / 100) * DONUT_CIRCUMFERENCE
      const dashLength = item.sharePercent > 0 ? Math.max(4, rawLength - gap) : 0
      const halfGap = gap / 2

      const midFraction = (prevShare + item.sharePercent / 2) / 100
      const midAngleRad = midFraction * 2 * Math.PI - Math.PI / 2
      const badgeX = DONUT_CENTER + DONUT_RADIUS * Math.cos(midAngleRad)
      const badgeY = DONUT_CENTER + DONUT_RADIUS * Math.sin(midAngleRad)

      return [
        ...acc,
        {
          ...item,
          color: REGION_HEX_COLOR[item.region] ?? '#15520D',
          pillClass: REGION_PILL_STYLE[item.region] ?? 'bg-secondary-container text-tertiary',
          dashLength,
          dashOffset: -(prevArc + halfGap),
          badgeLeftPct: (badgeX / (DONUT_CENTER * 2)) * 100,
          badgeTopPct: (badgeY / (DONUT_CENTER * 2)) * 100,
        },
      ]
    }, [])
  }, [analytics.regions])

  const activeDonutSegments = useMemo(
    () => donutSegments.filter((seg) => seg.sharePercent > 0),
    [donutSegments],
  )

  const hoveredRegionData =
    donutSegments.find((seg) => seg.region === hoveredRegion) ?? null

  return (
    <AdminPortalShell
      pageTitle="Thống kê Doanh thu 3 miền"
      pageSubtitle="Tổng hợp GMV toàn sàn, hoa hồng nền tảng theo 3 miền · 34 tỉnh thành · chứng nhận và bảng đối soát công nợ Hợp tác xã."
      headerRight={
        <div
          role="group"
          aria-label="Chọn kỳ thống kê doanh thu"
          className="inline-flex items-center gap-2.5"
        >
          {PERIOD_OPTIONS.map((opt, idx) => {
            const isActive = period === opt.key
            return (
              <Fragment key={opt.key}>
                {idx > 0 && (
                  <span aria-hidden="true" className="h-3.5 w-px bg-outline-variant/80" />
                )}
                <button
                  type="button"
                  onClick={() => {
                    setPeriod(opt.key)
                    setHoveredRegion(null)
                  }}
                  className={`text-xs transition-colors ${
                    isActive
                      ? 'font-bold text-on-primary-fixed'
                      : 'font-medium text-on-surface-variant hover:text-on-primary-fixed'
                  }`}
                >
                  {opt.label}
                </button>
              </Fragment>
            )
          })}
        </div>
      }
    >
      {/* Error / Loading Banner */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/90 px-5 py-3.5 text-sm text-red-800"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={reload}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-white px-3.5 py-1 text-xs font-bold text-red-700 transition-colors hover:bg-red-100"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Thử lại
          </button>
        </div>
      )}

      {/* 4 Animated KPI Cards */}
      <section
        className={`grid grid-cols-1 gap-4 transition-opacity sm:grid-cols-2 xl:grid-cols-4 ${
          isLoading ? 'opacity-65' : 'opacity-100'
        }`}
      >
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-5">
          <div className="flex items-start justify-between gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-container text-tertiary">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="rounded-full bg-tertiary-fixed/70 px-2.5 py-1 text-[11px] font-bold text-on-tertiary-fixed">
              {analytics.periodLabel}
            </span>
          </div>
          <div className="space-y-0.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant">
              Tổng GMV toàn sàn
            </span>
            <p className="text-2xl font-extrabold leading-tight text-on-primary-fixed">
              <AnimatedCounter
                value={gmvNumeric}
                decimals={gmvInBillions ? 2 : 1}
                duration={1.05}
              />{' '}
              {gmvInBillions ? 'tỷ đ' : 'triệu đ'}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-5">
          <div className="flex items-start justify-between gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ocop-honey text-ocop-amber">
              <Coins className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="rounded-full bg-surface-container-low px-2.5 py-1 text-[11px] font-semibold text-on-surface-variant">
              {analytics.commissionRateLabel}
            </span>
          </div>
          <div className="space-y-0.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant">
              Hoa hồng nền tảng
            </span>
            <p className="text-2xl font-extrabold leading-tight text-on-primary-fixed">
              <AnimatedCounter value={commissionInMillions} decimals={1} duration={1.05} /> triệu đ
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-5">
          <div className="flex items-start justify-between gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-container text-tertiary">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <div className="space-y-0.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant">
              Đơn hàng hoàn tất
            </span>
            <p className="text-2xl font-extrabold leading-tight text-on-primary-fixed">
              <AnimatedCounter value={analytics.completedOrders} duration={0.95} /> đơn
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-5">
          <div className="flex items-start justify-between gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-container text-tertiary">
              <Building2 className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <div className="space-y-0.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant">
              HTX phát sinh doanh thu
            </span>
            <p className="text-2xl font-extrabold leading-tight text-on-primary-fixed">
              <AnimatedCounter value={analytics.activeCoopsCount} duration={0.85} /> HTX
            </p>
          </div>
        </div>
      </section>

      {/* Row 1 Charts: Interactive 3-Region Donut + Certification Bars */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Revenue by 3 Regions (Open Segmented Donut + Floating % Pills + Clean Legend) */}
        <section className="flex flex-col justify-between gap-5 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold tracking-wider text-secondary">3 Regions</span>
              <h2 className="text-lg font-bold text-on-primary-fixed">
                Cơ cấu Doanh thu theo 3 Miền
              </h2>
            </div>

            <div className="relative inline-flex items-center">
              <select
                aria-label="Chọn kỳ cho biểu đồ 3 miền"
                value={period}
                onChange={(e) => {
                  setPeriod(e.target.value as AdminPeriodKey)
                  setHoveredRegion(null)
                }}
                className="cursor-pointer appearance-none rounded-full border border-outline-variant/60 bg-surface-container-lowest py-1.5 pl-3.5 pr-8 text-xs font-semibold text-on-primary-fixed transition-colors hover:border-outline-variant focus:border-tertiary focus:outline-none"
              >
                {PERIOD_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-on-surface-variant"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
            {/* Open-center Rounded Segmented Donut with Floating Arc Badges */}
            <div className="relative flex h-52 w-52 shrink-0 items-center justify-center">
              <svg
                viewBox="0 0 200 200"
                className="h-full w-full -rotate-90"
                role="img"
                aria-label="Biểu đồ tròn cơ cấu doanh thu theo 3 miền"
              >
                {activeDonutSegments.length === 0 && (
                  <circle
                    cx={DONUT_CENTER}
                    cy={DONUT_CENTER}
                    r={DONUT_RADIUS}
                    fill="none"
                    stroke="#EAECE6"
                    strokeWidth={DONUT_STROKE_WIDTH}
                  />
                )}
                {activeDonutSegments.map((seg) => {
                  const isHovered = hoveredRegion === seg.region
                  const isDimmed = hoveredRegion !== null && !isHovered
                  return (
                    <motion.circle
                      key={`${period}-${seg.region}`}
                      cx={DONUT_CENTER}
                      cy={DONUT_CENTER}
                      r={DONUT_RADIUS}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={isHovered ? DONUT_STROKE_WIDTH + 2.5 : DONUT_STROKE_WIDTH}
                      strokeLinecap="round"
                      strokeDasharray={`${seg.dashLength} ${DONUT_CIRCUMFERENCE}`}
                      initial={{ strokeDashoffset: DONUT_CIRCUMFERENCE }}
                      animate={{
                        strokeDashoffset: seg.dashOffset,
                        opacity: isDimmed ? 0.3 : 1,
                      }}
                      transition={{ duration: 0.75, ease: ORGANIC_EASE }}
                      onMouseEnter={() => setHoveredRegion(seg.region)}
                      onMouseLeave={() => setHoveredRegion(null)}
                      className="cursor-pointer transition-[stroke-width] duration-200"
                    />
                  )
                })}
              </svg>

              {/* Floating % Pill Badges positioned on each arc midpoint */}
              {activeDonutSegments.map((seg, idx) => {
                const isHovered = hoveredRegion === seg.region
                const isDimmed = hoveredRegion !== null && !isHovered
                return (
                  <motion.button
                    key={`${period}-badge-${seg.region}`}
                    type="button"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{
                      opacity: isDimmed ? 0.45 : 1,
                      scale: isHovered ? 1.1 : 1,
                    }}
                    transition={{ duration: 0.35, delay: 0.25 + idx * 0.08, ease: ORGANIC_EASE }}
                    onMouseEnter={() => setHoveredRegion(seg.region)}
                    onMouseLeave={() => setHoveredRegion(null)}
                    style={{
                      left: `${seg.badgeLeftPct}%`,
                      top: `${seg.badgeTopPct}%`,
                      borderColor: seg.color,
                      borderWidth: 1.5,
                    }}
                    className="font-mono-tech absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-surface-container-lowest px-2.5 py-0.5 text-[11px] font-extrabold leading-tight text-on-primary-fixed shadow-sm tabular-nums transition-shadow hover:shadow-md"
                    aria-label={`${seg.region}: ${seg.sharePercent}%`}
                  >
                    {seg.sharePercent}%
                  </motion.button>
                )
              })}
            </div>

            {/* Clean 3-Row Legend + Bottom-right Caption */}
            <div className="flex w-full min-w-0 flex-1 flex-col justify-between gap-4">
              <div className="space-y-3">
                {donutSegments.map((item) => {
                  const isHovered = hoveredRegion === item.region
                  const isDimmed = hoveredRegion !== null && !isHovered
                  return (
                    <div
                      key={item.region}
                      onMouseEnter={() => setHoveredRegion(item.region)}
                      onMouseLeave={() => setHoveredRegion(null)}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 transition-all ${
                        isHovered
                          ? 'bg-surface-container-low/90'
                          : isDimmed
                            ? 'opacity-50'
                            : 'hover:bg-surface-container-low/50'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate text-sm font-bold text-on-primary-fixed">
                          {item.region}
                        </span>
                      </div>

                      <span
                        className={`font-mono-tech inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-bold tabular-nums ${item.pillClass}`}
                      >
                        <TrendingUp className="h-3 w-3" aria-hidden="true" />
                        {formatCompactVndPill(item.gmv)}
                      </span>
                    </div>
                  )
                })}
              </div>

              <p className="text-right text-[11px] font-medium text-on-surface-variant">
                {hoveredRegionData
                  ? `${hoveredRegionData.region}: ${formatVnd(hoveredRegionData.gmv)} · ${hoveredRegionData.ordersCount.toLocaleString('vi-VN')} đơn`
                  : `Tổng ${formatVnd(analytics.totalGmv)} · ${analytics.completedOrders.toLocaleString('vi-VN')} đơn hoàn tất`}
              </p>
            </div>
          </div>
        </section>

        {/* Revenue by Certification Type */}
        <section className="space-y-5 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6 xl:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold tracking-wider text-secondary">
                Certifications
              </span>
              <h2 className="text-lg font-bold text-on-primary-fixed">
                Doanh thu theo Loại Chứng nhận
              </h2>
            </div>
            <Award className="h-5 w-5 text-secondary" aria-hidden="true" />
          </div>

          <div className="space-y-4">
            {analytics.byCertification.length === 0 ? (
              <p className="py-10 text-center text-xs text-on-surface-variant">
                {isLoading ? 'Đang tổng hợp dữ liệu chứng nhận...' : 'Chưa có doanh thu theo chứng nhận trong kỳ này.'}
              </p>
            ) : (
              analytics.byCertification.map((cert, idx) => (
                <div key={cert.label} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <div>
                      <p className="font-bold text-on-primary-fixed">{cert.label}</p>
                      <p className="text-xs text-on-surface-variant">{cert.sublabel}</p>
                    </div>
                    <span className="font-mono-tech text-xs font-bold text-on-primary-fixed tabular-nums">
                      {formatVnd(cert.gmv)}
                      <span className="mx-1.5 font-normal text-outline-variant">|</span>
                      <span className="text-tertiary">{cert.sharePercent}%</span>
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-low">
                    <motion.div
                      key={`${period}-cert-${cert.label}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, cert.sharePercent * 2)}%` }}
                      transition={{ duration: 0.7, delay: idx * 0.06, ease: ORGANIC_EASE }}
                      className="h-full rounded-full bg-tertiary"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Row 2 Charts: Top Provinces & Top Cooperatives */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="flex flex-col justify-between space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold tracking-wider text-secondary">
                Top Provinces
              </span>
              <h2 className="text-lg font-bold text-on-primary-fixed">Top Tỉnh thành dẫn đầu</h2>
            </div>
            <MapPin className="h-5 w-5 text-secondary" aria-hidden="true" />
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...analytics.topProvinces]}
                margin={{ top: 10, right: 8, left: -10, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E3E3DB"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#41493D', fontSize: 11, fontWeight: 600 }}
                  dy={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatAxisVnd}
                  tick={{ fill: '#717A6C', fontSize: 11 }}
                  width={54}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(21, 82, 13, 0.06)', radius: 8 }}
                  content={<ProvinceColumnTooltip />}
                />
                <Bar
                  dataKey="gmv"
                  radius={[10, 10, 0, 0]}
                  maxBarSize={44}
                  animationDuration={750}
                >
                  {analytics.topProvinces.map((entry, idx) => (
                    <Cell
                      key={entry.label}
                      fill={PROVINCE_BAR_COLORS[idx % PROVINCE_BAR_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="flex flex-col justify-between space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold tracking-wider text-secondary">
                Top Cooperatives
              </span>
              <h2 className="text-lg font-bold text-on-primary-fixed">
                Top Hợp tác xã doanh thu cao
              </h2>
            </div>
            <Building2 className="h-5 w-5 text-secondary" aria-hidden="true" />
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...analytics.topCoops]}
                margin={{ top: 10, right: 8, left: -10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E3E3DB" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatShortCoopAxisLabel}
                  tick={{ fill: '#41493D', fontSize: 11, fontWeight: 600 }}
                  dy={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatAxisVnd}
                  tick={{ fill: '#717A6C', fontSize: 11 }}
                  width={54}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(21, 82, 13, 0.06)', radius: 8 }}
                  content={<ProvinceColumnTooltip />}
                />
                <Bar
                  dataKey="gmv"
                  radius={[10, 10, 0, 0]}
                  maxBarSize={44}
                  animationDuration={750}
                >
                  {analytics.topCoops.map((entry, idx) => (
                    <Cell
                      key={entry.label}
                      fill={COOP_BAR_COLORS[idx % COOP_BAR_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Cooperative Settlement Ledger */}
      <section className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold tracking-wider text-secondary">
              Settlement Ledger
            </span>
            <h2 className="text-lg font-bold text-on-primary-fixed">
              Bảng đối soát công nợ thanh toán cho từng HTX ({analytics.periodLabel})
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-low px-3.5 py-1.5 text-xs font-semibold text-on-surface-variant">
              <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
              Phí nền tảng {commissionConfig.premiumRatePercent}% – {commissionConfig.defaultRatePercent}% theo chứng nhận
            </span>
            <button
              type="button"
              onClick={handleOpenCommissionModal}
              className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/60 bg-surface-container-lowest px-3.5 py-1.5 text-xs font-bold text-on-primary-fixed transition-colors hover:border-on-primary-fixed hover:bg-surface-container-low"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cấu hình hoa hồng</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-outline-variant/40 text-xs font-semibold text-on-surface-variant">
                <th className="pb-3 pr-4">Hợp tác xã</th>
                <th className="pb-3 pr-4 text-right">Đơn hoàn tất</th>
                <th className="pb-3 pr-4 text-right">Tổng GMV</th>
                <th className="pb-3 pr-4 text-right">Hoa hồng</th>
                <th className="pb-3 pr-4 text-right">Thực nhận HTX</th>
                <th className="pb-3 pr-4">Trạng thái</th>
                <th className="pb-3 text-right">Đối soát</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {settlements.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-xs text-on-surface-variant">
                    {isLoading
                      ? 'Đang tải bảng đối soát công nợ Hợp tác xã...'
                      : 'Chưa có đơn hàng hoàn tất để đối soát trong kỳ này.'}
                  </td>
                </tr>
              ) : (
                settlements.map((row) => {
                  const isConfirming = confirmingCoopId === row.cooperativeId
                  return (
                    <tr key={row.id} className="hover:bg-surface-container-low/50">
                      <td className="py-3.5 pr-4">
                        <p className="font-bold text-on-primary-fixed">{row.coopName}</p>
                        <p className="text-xs text-on-surface-variant">
                          {row.province} · {row.region}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 text-right font-mono-tech font-semibold text-on-primary-fixed">
                        {row.completedOrders.toLocaleString('vi-VN')}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-semibold text-on-primary-fixed">
                        {formatVnd(row.gmv)}
                      </td>
                      <td className="py-3.5 pr-4 text-right text-on-surface-variant">
                        −{formatVnd(row.commissionFee)}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-extrabold text-tertiary">
                        {formatVnd(row.netPayout)}
                      </td>
                      <td className="py-3.5 pr-4">
                        {row.status === 'Settled' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-tertiary-fixed px-2.5 py-0.5 text-xs font-bold text-tertiary">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            Đã thanh toán
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                            Chờ đối soát
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 text-right">
                        {row.status === 'PendingSettlement' ? (
                          <button
                            type="button"
                            disabled={isConfirming}
                            onClick={() => void handleConfirmSettlement(row)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-3.5 py-1.5 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:opacity-50"
                          >
                            {isConfirming && (
                              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                            )}
                            <span>Xác nhận chi trả</span>
                          </button>
                        ) : (
                          <span className="text-xs font-medium text-outline">Hoàn tất</span>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Commission Rate Configuration Modal */}
      {isCommissionModalOpen && (
        <div
          onClick={() => setIsCommissionModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-primary-fixed/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="commission-config-title"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-surface-container-lowest shadow-2xl"
          >
            <div className="flex shrink-0 items-start justify-between gap-4 px-6 pb-3 pt-6">
              <div>
                <span className="text-xs font-semibold tracking-wider text-secondary">
                  Platform Commission
                </span>
                <h3
                  id="commission-config-title"
                  className="mt-0.5 text-lg font-bold text-on-primary-fixed"
                >
                  Cấu hình tỷ lệ hoa hồng nền tảng
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCommissionModalOpen(false)}
                aria-label="Đóng cấu hình hoa hồng"
                className="p-1 text-on-surface-variant transition-colors hover:text-on-primary-fixed"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-3.5 overflow-y-auto px-6 py-2">
              <div>
                <label
                  htmlFor="commission-premium"
                  className="mb-1 block text-xs font-semibold text-on-primary-fixed"
                >
                  Hạng Ưu đãi — OCOP 5 Sao / GlobalGAP / Hữu cơ (%)
                </label>
                <input
                  id="commission-premium"
                  type="number"
                  min={1}
                  max={30}
                  step={0.5}
                  value={premiumInput}
                  onChange={(e) => setPremiumInput(e.target.value)}
                  className="font-mono-tech w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="commission-standard"
                  className="mb-1 block text-xs font-semibold text-on-primary-fixed"
                >
                  Hạng Chuẩn — OCOP 4 Sao / VietGAP (%)
                </label>
                <input
                  id="commission-standard"
                  type="number"
                  min={1}
                  max={30}
                  step={0.5}
                  value={standardInput}
                  onChange={(e) => setStandardInput(e.target.value)}
                  className="font-mono-tech w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="commission-default"
                  className="mb-1 block text-xs font-semibold text-on-primary-fixed"
                >
                  Hạng Mặc định — OCOP 3 Sao / Tiêu chuẩn khác (%)
                </label>
                <input
                  id="commission-default"
                  type="number"
                  min={1}
                  max={30}
                  step={0.5}
                  value={defaultInput}
                  onChange={(e) => setDefaultInput(e.target.value)}
                  className="font-mono-tech w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="commission-note"
                  className="mb-1 block text-xs font-semibold text-on-primary-fixed"
                >
                  Ghi chú điều chỉnh (lưu vào Nhật ký Kiểm toán)
                </label>
                <input
                  id="commission-note"
                  type="text"
                  value={commissionNote}
                  onChange={(e) => setCommissionNote(e.target.value)}
                  placeholder="Ví dụ: Chính sách ưu đãi vụ Đông Xuân 2026"
                  className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                />
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-outline-variant/30 px-6 py-3">
              <button
                type="button"
                onClick={() => setIsCommissionModalOpen(false)}
                className="rounded-full border border-outline-variant/60 px-4 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:border-on-primary-fixed hover:text-on-primary-fixed"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={isSavingCommission}
                onClick={() => void handleSubmitCommission()}
                className="inline-flex items-center gap-1.5 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:opacity-50"
              >
                {isSavingCommission && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                )}
                <span>Lưu</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-full bg-on-primary-fixed px-5 py-3 text-sm font-semibold text-surface-container-lowest shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-primary-container" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </AdminPortalShell>
  )
}
