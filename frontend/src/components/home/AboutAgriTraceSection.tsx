import { BadgeCheck, Flower2, Leaf, Lock, Timer } from 'lucide-react'
import { motion } from 'motion/react'
import { ABOUT_SECTION } from '../../data/homeData'
import { ORGANIC_EASE, SCROLL_VIEWPORT } from '../../lib/motion'
import type { TechPillar } from '../../types/home'

export interface AboutAgriTraceSectionProps {
  readonly pillars?: readonly TechPillar[]
}

export function AboutAgriTraceSection({
  pillars = ABOUT_SECTION.pillars,
}: AboutAgriTraceSectionProps) {
  const renderPillarIcon = (iconName: TechPillar['iconName']) => {
    if (iconName === 'shield') return <Timer className="h-6 w-6 text-tertiary" />
    if (iconName === 'lock') return <Lock className="h-6 w-6 text-tertiary" />
    return <BadgeCheck className="h-6 w-6 text-tertiary" />
  }

  return (
    <section id="ve-he-thong" className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
      {/* Left Asymmetrical Stack: Left -> Right reveal */}
      <div className="flex flex-col gap-5 lg:col-span-4">
        <motion.div
          initial={{ opacity: 0, x: -44 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={SCROLL_VIEWPORT}
          transition={{ duration: 1.05, delay: 0.12, ease: ORGANIC_EASE }}
          className="flex flex-1 flex-col justify-center rounded-3xl bg-secondary-container p-8"
        >
          <span className="mb-2 text-xs font-bold uppercase tracking-widest text-on-secondary-fixed-variant">
            {ABOUT_SECTION.eyebrow}
          </span>
          <h2 className="text-3xl font-extrabold uppercase leading-tight tracking-tight text-on-primary-fixed sm:text-4xl">
            {ABOUT_SECTION.heading}
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -44 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={SCROLL_VIEWPORT}
          transition={{ duration: 1.05, delay: 0.32, ease: ORGANIC_EASE }}
          className="flex items-center justify-between rounded-3xl border border-outline-variant/40 bg-surface-container-low p-8"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-on-primary-fixed/25 bg-secondary-container/50">
            <Flower2 className="h-9 w-9 text-tertiary" />
          </div>
          <div className="text-right">
            <p className="text-2xl font-extrabold text-on-primary-fixed">{ABOUT_SECTION.statValue}</p>
            <p className="text-xs font-medium text-on-surface-variant">
              {ABOUT_SECTION.statCaption}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Right Wide Sage Card: Right -> Left reveal */}
      <motion.div
        initial={{ opacity: 0, x: 44 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={SCROLL_VIEWPORT}
        transition={{ duration: 1.15, delay: 0.22, ease: ORGANIC_EASE }}
        className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-secondary-container p-8 sm:p-12 lg:col-span-8"
      >
        <Leaf
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -right-10 h-64 w-64 select-none text-surface-container-lowest/35"
        />

        <div className="relative z-10 max-w-2xl space-y-6">
          <h3 className="text-2xl font-extrabold leading-snug text-on-primary-fixed sm:text-3xl">
            {ABOUT_SECTION.rightTitle}
          </h3>
          <p className="text-base leading-relaxed text-on-secondary-fixed">
            {ABOUT_SECTION.rightLead}
          </p>

          <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
            {pillars.map((pillar) => (
              <div
                key={pillar.id}
                className="space-y-2 rounded-2xl bg-surface-container-lowest/90 p-4"
              >
                {renderPillarIcon(pillar.iconName)}
                <h4 className="text-sm font-bold text-on-primary-fixed">{pillar.title}</h4>
                <p className="text-xs leading-relaxed text-on-surface-variant">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  )
}
