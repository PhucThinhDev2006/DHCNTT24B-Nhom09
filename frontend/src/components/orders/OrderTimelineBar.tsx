import { Box, ClipboardCheck, MapPin, Package, Truck } from 'lucide-react'
import { ORDER_TIMELINE_STEPS } from '../../data/ordersData'

export interface OrderTimelineBarProps {
  readonly activeStep: number
}

const STEP_ICONS = [Package, ClipboardCheck, Box, Truck, MapPin] as const

export function OrderTimelineBar({ activeStep }: OrderTimelineBarProps) {
  return (
    <div className="rounded-xl border border-outline-variant/25 bg-surface-container-lowest px-4 py-4 sm:px-6">
      <div className="flex items-center">
        {STEP_ICONS.map((Icon, index) => {
          const stepNum = index + 1
          const isReached = stepNum <= activeStep
          const isCurrent = stepNum === activeStep
          const isLast = index === STEP_ICONS.length - 1

          return (
            <div key={ORDER_TIMELINE_STEPS[index]} className={`flex items-center ${isLast ? '' : 'flex-1'}`}>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:h-11 sm:w-11 ${
                  isReached
                    ? 'bg-on-surface text-surface-container-lowest'
                    : 'bg-surface-container text-on-surface-variant'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>

              {!isLast && (
                <div
                  className={`h-1 flex-1 ${
                    stepNum < activeStep
                      ? 'bg-on-surface'
                      : isCurrent
                        ? 'bg-gradient-to-r from-on-surface to-outline-variant/30'
                        : 'bg-outline-variant/30'
                  }`}
                />
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-2 flex items-start justify-between text-center">
        {ORDER_TIMELINE_STEPS.map((label, index) => {
          const stepNum = index + 1
          const isReached = stepNum <= activeStep
          const isCurrent = stepNum === activeStep

          return (
            <span
              key={label}
              className={`w-14 text-[11px] sm:w-16 ${
                isCurrent
                  ? 'font-bold text-on-surface'
                  : isReached
                    ? 'font-medium text-on-surface'
                    : 'font-medium text-on-surface-variant'
              }`}
            >
              {label}
            </span>
          )
        })}
      </div>
    </div>
  )
}
