import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  INITIAL_CHECKOUT_ITEMS,
  INITIAL_SHIPPING_FORM,
  calculateRegionalShipping,
} from '../data/checkoutData'
import type { CheckoutCartItem, ShippingFormState } from '../types/checkout'

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `idem_${crypto.randomUUID().slice(0, 12)}`
  }
  return `idem_${Date.now().toString(36)}`
}

export function useCheckout() {
  const [items, setItems] = useState<readonly CheckoutCartItem[]>(INITIAL_CHECKOUT_ITEMS)
  const [shippingForm, setShippingForm] = useState<ShippingFormState>(INITIAL_SHIPPING_FORM)
  const [promoCode, setPromoCode] = useState('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null)

  const toastTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null)
    }, 3000)
  }, [])

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items],
  )

  const shippingQuote = useMemo(
    () => calculateRegionalShipping(shippingForm.province, subtotal),
    [shippingForm.province, subtotal],
  )
  const shippingFee = shippingQuote.fee
  const grandTotal = subtotal + shippingFee

  const handleUpdateQuantity = useCallback((itemId: string, delta: number) => {
    setItems((current) =>
      current.map((item) => {
        if (item.id !== itemId) return item
        const nextQty = Math.max(1, Math.min(item.availableStock, item.quantity + delta))
        return { ...item, quantity: nextQty }
      }),
    )
  }, [])

  const handleRemoveItem = useCallback(
    (itemId: string) => {
      setItems((current) => current.filter((item) => item.id !== itemId))
      showToast('Đã xóa lô sản phẩm khỏi giỏ hàng')
    },
    [showToast],
  )

  const handleShippingFieldChange = useCallback(
    <K extends keyof ShippingFormState>(field: K, value: ShippingFormState[K]) => {
      setShippingForm((current) => ({ ...current, [field]: value }))
    },
    [],
  )

  const handleApplyPromo = useCallback(() => {
    const trimmed = promoCode.trim()
    if (!trimmed) {
      showToast('Vui lòng nhập mã ưu đãi HTX hoặc ghi chú')
      return
    }
    showToast(`Đã áp dụng ghi chú / mã ưu đãi: ${trimmed}`)
  }, [promoCode, showToast])

  const handleConfirmOrder = useCallback(() => {
    if (items.length === 0) {
      showToast('Giỏ hàng đang trống. Vui lòng chọn ít nhất 1 lô sản phẩm.')
      return
    }
    if (!shippingForm.recipientName.trim() || !shippingForm.recipientPhone.trim()) {
      showToast('Vui lòng nhập đầy đủ họ tên và số điện thoại người nhận.')
      return
    }
    const nextKey = idempotencyKey ?? generateIdempotencyKey()
    setIdempotencyKey(nextKey)
    setOrderPlaced(true)
    showToast('Đơn hàng đã được khóa tồn kho an toàn & gửi xác nhận!')
  }, [
    idempotencyKey,
    items.length,
    shippingForm.recipientName,
    shippingForm.recipientPhone,
    showToast,
  ])

  return {
    items,
    shippingForm,
    promoCode,
    subtotal,
    shippingFee,
    shippingDescription: shippingQuote.description,
    isFreeShipping: shippingQuote.isFree,
    grandTotal,
    toastMessage,
    orderPlaced,
    idempotencyKey,
    setPromoCode,
    handleUpdateQuantity,
    handleRemoveItem,
    handleShippingFieldChange,
    handleApplyPromo,
    handleConfirmOrder,
  }
}
