import type { ProductNutritionMetric } from '../../types/productDetail'

export interface ProductNutritionSectionProps {
  readonly description: string
  readonly metrics: readonly ProductNutritionMetric[]
}

export function ProductNutritionSection({
  description,
  metrics,
}: ProductNutritionSectionProps) {
  return (
    <section
      aria-labelledby="product-nutrition-heading"
      className="grid grid-cols-1 gap-6 rounded-3xl border border-outline-variant/40 bg-surface-container-lowest p-6 sm:p-8 lg:grid-cols-12"
    >
      <div className="space-y-2.5 lg:col-span-5">
        <span className="text-xs font-bold uppercase tracking-widest text-secondary">
          Thông tin sản phẩm &amp; Dinh dưỡng
        </span>
        <h2
          id="product-nutrition-heading"
          className="text-xl font-extrabold tracking-tight text-on-primary-fixed sm:text-2xl"
        >
          Đặc tính &amp; Chỉ số chất lượng
        </h2>
        <p className="text-sm leading-relaxed text-on-surface-variant">{description}</p>
      </div>

      <div className="lg:col-span-7">
        <dl className="grid grid-cols-1 divide-y divide-outline-variant/35 rounded-2xl bg-surface-container-low/65 px-5 py-1 sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="flex flex-col justify-between gap-1 py-3 sm:border-b sm:border-outline-variant/30 sm:[&:nth-last-child(-n+2)]:border-b-0"
            >
              <dt className="text-xs font-semibold text-on-surface-variant">{metric.label}</dt>
              <dd className="text-sm font-bold text-on-primary-fixed">{metric.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
