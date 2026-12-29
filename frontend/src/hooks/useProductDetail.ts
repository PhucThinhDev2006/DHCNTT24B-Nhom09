import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/authContextStore'
import { useCart } from '../context/cartContextStore'
import { resolveRegionIdFromText } from '../data/checkoutData'
import type { ProductActionFeedback, ProductDetailItem } from '../types/productDetail'

function copyTextFallback(text: string): boolean {
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const copied = document.execCommand('copy')
    document.body.removeChild(textarea)
    return copied
  } catch {
    return false
  }
}

export function useProductDetail(product: ProductDetailItem) {
  const { items: cartItems, addItem, itemCount: cartCount } = useCart()
  const { user, isAuthenticated } = useAuth()

  const canPurchase = !isAuthenticated || user?.role === 'Customer'
  const purchaseDisabledReason = canPurchase
    ? null
    : 'Chế độ xem trước — chỉ tài khoản Khách hàng mới có thể thêm vào giỏ và đặt mua.'

  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [isZoomOpen, setIsZoomOpen] = useState(false)
  const [selectedBatchCode, setSelectedBatchCode] = useState(
    () => product.batches[0]?.batchCode ?? '',
  )
  const [quantity, setQuantity] = useState(1)
  const [cartFeedback, setCartFeedback] = useState<ProductActionFeedback | null>(null)
  const [shareFeedback, setShareFeedback] = useState<ProductActionFeedback | null>(null)

  const cartTimerRef = useRef<number | null>(null)
  const shareTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (cartTimerRef.current !== null) window.clearTimeout(cartTimerRef.current)
      if (shareTimerRef.current !== null) window.clearTimeout(shareTimerRef.current)
    }
  }, [])

  const selectedBatch =
    product.batches.find((batch) => batch.batchCode === selectedBatchCode) ?? product.batches[0]

  const totalImages = product.gallerySlots.length
  const activeSlot = product.gallerySlots[activeImageIndex] ?? product.gallerySlots[0]

  const showCartNotice = useCallback((notice: ProductActionFeedback) => {
    setCartFeedback(notice)
    if (cartTimerRef.current !== null) window.clearTimeout(cartTimerRef.current)
    cartTimerRef.current = window.setTimeout(() => {
      setCartFeedback(null)
    }, 6500)
  }, [])

  const dismissCartFeedback = useCallback(() => {
    if (cartTimerRef.current !== null) window.clearTimeout(cartTimerRef.current)
    setCartFeedback(null)
  }, [])

  const handleSelectImage = useCallback(
    (index: number) => {
      if (index < 0 || index >= totalImages) return
      setActiveImageIndex(index)
    },
    [totalImages],
  )

  const handlePrevImage = useCallback(() => {
    if (totalImages <= 1) return
    setActiveImageIndex((current) => (current - 1 + totalImages) % totalImages)
  }, [totalImages])

  const handleNextImage = useCallback(() => {
    if (totalImages <= 1) return
    setActiveImageIndex((current) => (current + 1) % totalImages)
  }, [totalImages])

  const handleSelectBatch = useCallback(
    (batchCode: string) => {
      const nextBatch = product.batches.find((batch) => batch.batchCode === batchCode)
      if (!nextBatch) return
      setSelectedBatchCode(batchCode)
      setQuantity((current) =>
        Math.max(1, Math.min(current, Math.max(1, Math.floor(nextBatch.availableQuantity)))),
      )
      setCartFeedback(null)
    },
    [product.batches],
  )

  const handleDecreaseQuantity = useCallback(() => {
    setQuantity((current) => Math.max(1, current - 1))
  }, [])

  const handleIncreaseQuantity = useCallback(() => {
    const maxQty = Math.max(1, Math.floor(selectedBatch.availableQuantity))
    setQuantity((current) => Math.min(maxQty, current + 1))
  }, [selectedBatch.availableQuantity])

  const handleAddToCart = useCallback((): boolean => {
    if (!canPurchase) {
      showCartNotice({
        tone: 'warning',
        message:
          purchaseDisabledReason ?? 'Chỉ tài khoản Khách hàng mới có thể thêm sản phẩm vào giỏ.',
      })
      return false
    }

    if (!selectedBatch.isSellable || !selectedBatch.batchId || selectedBatch.availableQuantity <= 0) {
      showCartNotice({
        tone: 'error',
        message: 'Lô hàng hiện tạm hết tồn kho để đặt mua.',
      })
      return false
    }

    const existingInCart = cartItems.find((entry) => entry.batchId === selectedBatch.batchId)
    const alreadyInCartQty = existingInCart?.quantity ?? 0
    const remainingCapacity = Math.max(
      0,
      Math.floor(selectedBatch.availableQuantity) - alreadyInCartQty,
    )

    if (remainingCapacity <= 0) {
      showCartNotice({
        tone: 'warning',
        message: `Giỏ hàng đã có đủ ${alreadyInCartQty} ${selectedBatch.unitLabel} — đạt tối đa tồn kho hiện có của lô ${selectedBatch.batchCode}.`,
        showCartLink: true,
      })
      return false
    }

    const actualAddedQty = Math.min(quantity, remainingCapacity)

    addItem({
      id: selectedBatch.batchId,
      batchId: selectedBatch.batchId,
      productId: product.id,
      productName: product.fullName,
      batchCode: selectedBatch.batchCode,
      originLabel: product.breadcrumbRegion,
      originRegionId: resolveRegionIdFromText(product.breadcrumbRegion),
      badgeLabel: selectedBatch.phiStatusLabel ? 'An toàn PHI' : 'Đạt chuẩn',
      badgeTone: 'sage',
      unitPrice: selectedBatch.unitPrice,
      unitLabel: selectedBatch.unitLabel,
      stockUnitLabel: selectedBatch.unitLabel,
      availableStock: selectedBatch.availableQuantity,
      quantity: actualAddedQty,
      imageSlot: product.gallerySlots[0],
    })

    if (actualAddedQty < quantity) {
      showCartNotice({
        tone: 'warning',
        message: `Chỉ còn thể thêm tối đa ${actualAddedQty} ${selectedBatch.unitLabel} cho lô ${selectedBatch.batchCode} (tổng trong giỏ đã chạm giới hạn tồn kho).`,
        showCartLink: true,
      })
      return true
    }

    // Clear any stale warning/error notice — success uses top-center toast + fly-to-cart animation
    dismissCartFeedback()
    return true
  }, [
    addItem,
    canPurchase,
    cartItems,
    dismissCartFeedback,
    product.breadcrumbRegion,
    product.fullName,
    product.gallerySlots,
    product.id,
    purchaseDisabledReason,
    quantity,
    selectedBatch,
    showCartNotice,
  ])

  const handleShare = useCallback(() => {
    const shareUrl = window.location.href
    const showNotice = (notice: ProductActionFeedback) => {
      setShareFeedback(notice)
      if (shareTimerRef.current !== null) window.clearTimeout(shareTimerRef.current)
      shareTimerRef.current = window.setTimeout(() => {
        setShareFeedback(null)
      }, 2800)
    }

    const onSuccess = () =>
      showNotice({ tone: 'success', message: 'Đã sao chép liên kết sản phẩm' })
    const onFailure = () =>
      showNotice({
        tone: 'error',
        message: 'Không thể tự động sao chép — bạn hãy copy liên kết trên thanh địa chỉ.',
      })

    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(shareUrl)
        .then(onSuccess)
        .catch(() => {
          if (copyTextFallback(shareUrl)) onSuccess()
          else onFailure()
        })
    } else if (copyTextFallback(shareUrl)) {
      onSuccess()
    } else {
      onFailure()
    }
  }, [])

  return {
    activeImageIndex,
    activeSlot,
    isZoomOpen,
    setIsZoomOpen,
    selectedBatch,
    quantity,
    cartCount,
    canPurchase,
    purchaseDisabledReason,
    cartFeedback,
    dismissCartFeedback,
    shareFeedback,
    handleSelectImage,
    handlePrevImage,
    handleNextImage,
    handleSelectBatch,
    handleDecreaseQuantity,
    handleIncreaseQuantity,
    handleAddToCart,
    handleShare,
  }
}
