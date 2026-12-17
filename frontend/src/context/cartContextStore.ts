import { createContext, useContext } from 'react'
import type { CheckoutCartItem } from '../types/checkout'

export interface CartContextValue {
  readonly items: readonly CheckoutCartItem[]
  readonly itemCount: number
  readonly addItem: (item: CheckoutCartItem) => void
  readonly updateQuantity: (itemId: string, delta: number) => void
  readonly removeItem: (itemId: string) => void
  readonly clearCart: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider')
  }
  return ctx
}
