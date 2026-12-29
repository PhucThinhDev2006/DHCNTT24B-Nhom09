export const CART_IMPACT_EVENT = 'agritrace:cart-impact'

export function dispatchCartImpactEvent(): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(CART_IMPACT_EVENT))
}

/**
 * Finds the currently visible TopNavBar cart destination button in viewport coordinates.
 * Works across standard top navbar, hero-glass navbar, expanded dock, and collapsed dock.
 */
export function resolveVisibleCartTargetRect(): DOMRect | null {
  if (typeof document === 'undefined') return null

  const prioritySelectors = [
    '[data-cart-target="dock-cart"]',
    '[data-cart-target="dock-collapsed"]',
    '[data-cart-target="primary"]',
  ]

  for (const selector of prioritySelectors) {
    const candidates = document.querySelectorAll<HTMLElement>(selector)
    for (const element of candidates) {
      const style = window.getComputedStyle(element)
      if (
        style.display === 'none' ||
        style.visibility === 'hidden' ||
        Number(style.opacity) < 0.2 ||
        style.pointerEvents === 'none'
      ) {
        continue
      }

      const rect = element.getBoundingClientRect()
      if (
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.top < window.innerHeight &&
        rect.right > 0 &&
        rect.left < window.innerWidth
      ) {
        return rect
      }
    }
  }

  return null
}
