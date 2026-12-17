import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { CheckoutCartItem } from '../types/checkout'
import { CartContext } from './cartContextStore'

const CART_STORAGE_KEY = 'agritrace.cart.items.v1'

function readStoredCart(): readonly CheckoutCartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    // Only keep items that have a valid backend batchId UUID
    return parsed.filter(
      (entry): entry is CheckoutCartItem =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as CheckoutCartItem).batchId === 'string' &&
        (entry as CheckoutCartItem).batchId.length >= 32,
    )
  } catch {
    return []
  }
}

export function CartProvider({ children }: { readonly children: ReactNode }) {
  const [items, setItems] = useState<readonly CheckoutCartItem[]>(readStoredCart)

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore storage quota errors
    }
  }, [items])

  const addItem = useCallback((incoming: CheckoutCartItem) => {
    setItems((current) => {
      const existing = current.find((entry) => entry.batchId === incoming.batchId)
      if (existing) {
        return current.map((entry) =>
          entry.batchId === incoming.batchId
            ? {
                ...entry,
                availableStock: incoming.availableStock,
                unitPrice: incoming.unitPrice,
                quantity: Math.min(incoming.availableStock, entry.quantity + incoming.quantity),
              }
            : entry,
        )
      }
      return [incoming, ...current]
    })
  }, [])

  const updateQuantity = useCallback((itemId: string, delta: number) => {
    setItems((current) =>
      current.map((entry) => {
        if (entry.id !== itemId) return entry
        const nextQty = Math.max(1, Math.min(entry.availableStock, entry.quantity + delta))
        return { ...entry, quantity: nextQty }
      }),
    )
  }, [])

  const removeItem = useCallback((itemId: string) => {
    setItems((current) => current.filter((entry) => entry.id !== itemId))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const value = useMemo(
    () => ({
      items,
      itemCount: items.length,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [addItem, clearCart, items, removeItem, updateQuantity],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
