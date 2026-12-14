import type { Variants } from 'motion/react'

export const ORGANIC_EASE = [0.22, 1, 0.36, 1] as const

export const SCROLL_VIEWPORT = {
  once: true,
  amount: 'some',
  margin: '0px 0px -100px 0px',
} as const

/**
 * Water-rise reveal: use inside an `overflow-hidden` wrapper while
 * `whileInView` is observed on the unclipped parent container.
 */
export const waterRiseVariants: Variants = {
  hidden: {
    opacity: 0,
    y: '110%',
  },
  visible: {
    opacity: 1,
    y: '0%',
    transition: {
      duration: 1.25,
      ease: ORGANIC_EASE,
    },
  },
}
