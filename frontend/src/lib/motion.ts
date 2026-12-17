import type { Variants } from 'motion/react'

export const ORGANIC_EASE = [0.22, 1, 0.36, 1] as const
export const FLIP_EASE = [0.65, 0, 0.35, 1] as const

export const AUTH_MORPH_TRANSITION = {
  duration: 0.52,
  ease: ORGANIC_EASE,
} as const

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

/**
 * Seamless 2-sided 3D Y-axis 180-degree page-flip variants for /auth <-> /register.
 * Uses symmetric FLIP_EASE (0.6s) without translateZ offset to preserve text sharpness.
 */
export const authFlipStageVariants: Variants = {
  login: {
    rotateY: 0,
    scale: [null, 0.95, 1],
    transition: {
      rotateY: { duration: 0.6, ease: FLIP_EASE },
      scale: { duration: 0.6, times: [0, 0.5, 1], ease: FLIP_EASE },
    },
  },
  register: {
    rotateY: 180,
    scale: [null, 0.95, 1],
    transition: {
      rotateY: { duration: 0.6, ease: FLIP_EASE },
      scale: { duration: 0.6, times: [0, 0.5, 1], ease: FLIP_EASE },
    },
  },
}

export const authFrontFaceVariants: Variants = {
  login: {
    rotateY: 0,
    opacity: 1,
    transition: {
      opacity: { duration: 0.32, delay: 0.27, ease: ORGANIC_EASE },
      layout: AUTH_MORPH_TRANSITION,
    },
  },
  register: {
    rotateY: 0,
    opacity: 0,
    transition: {
      opacity: { duration: 0.24, ease: ORGANIC_EASE },
      layout: AUTH_MORPH_TRANSITION,
    },
  },
}

export const authBackFaceVariants: Variants = {
  login: {
    rotateY: 180,
    opacity: 0,
    transition: {
      opacity: { duration: 0.24, ease: ORGANIC_EASE },
    },
  },
  register: {
    rotateY: 180,
    opacity: 1,
    transition: {
      opacity: { duration: 0.32, delay: 0.27, ease: ORGANIC_EASE },
    },
  },
}
