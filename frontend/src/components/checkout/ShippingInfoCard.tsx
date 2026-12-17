import { ChevronDown } from 'lucide-react'
import type { ProvinceApiDto } from '../../api/catalogApi'
import { getRegionNameById } from '../../data/checkoutData'
import type { ShippingFormState } from '../../types/checkout'

export interface ShippingInfoCardProps {
  readonly form: ShippingFormState
  readonly provinces: readonly ProvinceApiDto[]
  readonly onChange: <K extends keyof ShippingFormState>(
    field: K,
    value: ShippingFormState[K],
  ) => void
}

export function ShippingInfoCard({ form, provinces, onChange }: ShippingInfoCardProps) {
  return (
    <section className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-6">
      <h2 className="mb-5 text-xl font-bold text-on-surface">Thông tin giao hàng</h2>

      <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="recipient-name"
            className="mb-1.5 block text-xs font-semibold text-on-surface-variant"
          >
            Họ và tên người nhận
          </label>
          <input
            id="recipient-name"
            type="text"
            value={form.recipientName}
            onChange={(event) => onChange('recipientName', event.target.value)}
            placeholder="Họ và tên"
            className="w-full rounded-full border-0 bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-on-primary-fixed"
          />
        </div>

        <div>
          <label
            htmlFor="recipient-phone"
            className="mb-1.5 block text-xs font-semibold text-on-surface-variant"
          >
            Số điện thoại
          </label>
          <input
            id="recipient-phone"
            type="tel"
            value={form.recipientPhone}
            onChange={(event) => onChange('recipientPhone', event.target.value)}
            placeholder="09xx xxx xxx"
            className="w-full rounded-full border-0 bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-on-primary-fixed"
          />
        </div>
      </div>

      <div className="mb-4">
        <label
          htmlFor="recipient-province"
          className="mb-1.5 block text-xs font-semibold text-on-surface-variant"
        >
          Tỉnh / Thành phố nhận hàng (63 tỉnh thành)
        </label>
        <div className="relative">
          <select
            id="recipient-province"
            value={form.provinceId}
            onChange={(event) => onChange('provinceId', event.target.value)}
            className="w-full appearance-none rounded-full border-0 bg-surface-container-low px-4 py-3 pr-10 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-on-primary-fixed"
          >
            <option value="">Chọn tỉnh / thành phố</option>
            {provinces.map((option) => (
              <option key={option.id} value={String(option.id)}>
                {option.name} — {getRegionNameById(option.regionId)}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
            aria-hidden="true"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="recipient-address"
          className="mb-1.5 block text-xs font-semibold text-on-surface-variant"
        >
          Địa chỉ chi tiết
        </label>
        <input
          id="recipient-address"
          type="text"
          value={form.detailAddress}
          onChange={(event) => onChange('detailAddress', event.target.value)}
          placeholder="Số nhà, đường, phường/xã, quận/huyện..."
          className="w-full rounded-full border-0 bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-on-primary-fixed"
        />
      </div>
    </section>
  )
}
