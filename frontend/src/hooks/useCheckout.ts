import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getProvincesApi, type ProvinceApiDto } from '../api/catalogApi'
import { ApiError } from '../api/client'
import { placeOrderApi } from '../api/ordersApi'
import { useAuth } from '../context/authContextStore'
import { useCart } from '../context/cartContextStore'
import {
  INITIAL_SHIPPING_FORM,
  calculateShippingByRegionIds,
  getRegionNameById,
} from '../data/checkoutData'
import type { ShippingFormState } from '../types/checkout'

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `idem-${crypto.randomUUID()}`
  }
  return `idem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function useCheckout() {
  const { user } = useAuth()
  const { items, updateQuantity, removeItem, clearCart } = useCart()

  const [provinces, setProvinces] = useState<readonly ProvinceApiDto[]>([])
  const [shippingForm, setShippingForm] = useState<ShippingFormState>(() => ({
    ...INITIAL_SHIPPING_FORM,
    recipientName: user?.displayName ?? '',
  }))
  const [promoCode, setPromoCode] = useState('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [placedOrderCode, setPlacedOrderCode] = useState<string | null>(null)
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null)

  const toastTimerRef = useRef<number | null>(null)
  const activeIdempotencyKeyRef = useRef<string | null>(null)

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  // Load real 63 provinces from Backend
  useEffect(() => {
    const controller = new AbortController()
    getProvincesApi(undefined, controller.signal)
      .then((list) => {
        if (controller.signal.aborted) return
        setProvinces(list)
        setShippingForm((current) => {
          if (current.provinceId) return current
          const hcm =
            list.find((p) => p.name.toLowerCase().includes('hồ chí minh')) ?? list[0]
          if (!hcm) return current
          return {
            ...current,
            provinceId: String(hcm.id),
            province: `${hcm.name} — ${getRegionNameById(hcm.regionId)}`,
          }
        })
      })
      .catch(() => {
        // Ignore abort / offline errors
      })
    return () => controller.abort()
  }, [])

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null)
    }, 3400)
  }, [])

  const selectedProvince = useMemo(
    () => provinces.find((p) => String(p.id) === shippingForm.provinceId),
    [provinces, shippingForm.provinceId],
  )

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items],
  )

  const shippingQuote = useMemo(
    () =>
      calculateShippingByRegionIds(
        items[0]?.originRegionId,
        selectedProvince?.regionId,
        subtotal,
      ),
    [items, selectedProvince?.regionId, subtotal],
  )
  const shippingFee = shippingQuote.fee
  const grandTotal = subtotal + shippingFee

  const handleUpdateQuantity = useCallback(
    (itemId: string, delta: number) => {
      activeIdempotencyKeyRef.current = null
      updateQuantity(itemId, delta)
    },
    [updateQuantity],
  )

  const handleRemoveItem = useCallback(
    (itemId: string) => {
      activeIdempotencyKeyRef.current = null
      removeItem(itemId)
      showToast('Đã xóa lô sản phẩm khỏi giỏ hàng')
    },
    [removeItem, showToast],
  )

  const handleShippingFieldChange = useCallback(
    <K extends keyof ShippingFormState>(field: K, value: ShippingFormState[K]) => {
      setErrorMessage(null)
      setShippingForm((current) => {
        if (field === 'provinceId') {
          const match = provinces.find((p) => String(p.id) === String(value))
          return {
            ...current,
            provinceId: String(value),
            province: match ? `${match.name} — ${getRegionNameById(match.regionId)}` : '',
          }
        }
        return { ...current, [field]: value }
      })
    },
    [provinces],
  )

  const handleApplyPromo = useCallback(() => {
    const trimmed = promoCode.trim()
    if (!trimmed) {
      showToast('Vui lòng nhập ghi chú giao hàng hoặc mã ưu đãi HTX')
      return
    }
    showToast(`Đã đính kèm ghi chú đơn hàng: ${trimmed}`)
  }, [promoCode, showToast])

  const handleConfirmOrder = useCallback(async () => {
    if (isSubmitting) return
    setErrorMessage(null)

    if (items.length === 0) {
      setErrorMessage('Giỏ hàng đang trống. Vui lòng chọn ít nhất 1 lô sản phẩm từ Trang chủ.')
      return
    }
    if (!shippingForm.recipientName.trim() || !shippingForm.recipientPhone.trim()) {
      setErrorMessage('Vui lòng nhập đầy đủ họ tên và số điện thoại người nhận.')
      return
    }
    const provinceIdNum = Number(shippingForm.provinceId)
    if (!provinceIdNum || Number.isNaN(provinceIdNum)) {
      setErrorMessage('Vui lòng chọn Tỉnh / Thành phố nhận hàng.')
      return
    }
    if (!shippingForm.detailAddress.trim()) {
      setErrorMessage('Vui lòng nhập địa chỉ nhận hàng chi tiết.')
      return
    }

    const requestKey = activeIdempotencyKeyRef.current ?? generateIdempotencyKey()
    activeIdempotencyKeyRef.current = requestKey

    const fullAddress = [
      `${shippingForm.recipientName.trim()} (${shippingForm.recipientPhone.trim()})`,
      shippingForm.detailAddress.trim(),
      selectedProvince?.name,
      promoCode.trim() ? `Ghi chú: ${promoCode.trim()}` : null,
    ]
      .filter(Boolean)
      .join(' — ')

    setIsSubmitting(true)
    try {
      const created = await placeOrderApi(requestKey, {
        shippingProvinceId: provinceIdNum,
        shippingAddress: fullAddress,
        items: items.map((item) => ({
          batchId: item.batchId,
          quantity: item.quantity,
        })),
      })
      setIdempotencyKey(created.idempotencyKey)
      setPlacedOrderCode(created.orderCode)
      activeIdempotencyKeyRef.current = null
      clearCart()
      showToast(`Đặt hàng thành công! Mã đơn: ${created.orderCode}`)
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : 'Không thể tạo đơn hàng lúc này. Vui lòng thử lại.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }, [
    clearCart,
    isSubmitting,
    items,
    promoCode,
    selectedProvince?.name,
    shippingForm.detailAddress,
    shippingForm.provinceId,
    shippingForm.recipientName,
    shippingForm.recipientPhone,
    showToast,
  ])

  return {
    items,
    provinces,
    shippingForm,
    promoCode,
    subtotal,
    shippingFee,
    shippingDescription: shippingQuote.description,
    isFreeShipping: shippingQuote.isFree,
    grandTotal,
    toastMessage,
    errorMessage,
    isSubmitting,
    orderPlaced: placedOrderCode !== null,
    placedOrderCode,
    idempotencyKey,
    setPromoCode,
    handleUpdateQuantity,
    handleRemoveItem,
    handleShippingFieldChange,
    handleApplyPromo,
    handleConfirmOrder,
  }
}
