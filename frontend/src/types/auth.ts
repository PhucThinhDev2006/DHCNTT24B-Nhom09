import type { ImageSlot } from './home'

export type AccountRole = 'customer' | 'cooperative'

export interface AuthTestimonialStory {
  readonly id: string
  readonly quote: string
  readonly author: string
  readonly role: string
  readonly region: string
}

export interface AuthCarouselConfig {
  readonly photoSlot: ImageSlot
  readonly stories: readonly AuthTestimonialStory[]
}
