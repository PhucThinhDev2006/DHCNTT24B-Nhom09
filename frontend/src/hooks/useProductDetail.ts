import { useCallback, useEffect, useRef, useState } from 'react'
import { useCart } from '../context/cartContextStore'
import { resolveRegionIdFromText } from '../data/checkoutData'
import type { ProductDetailItem } from '../types/productDetail'

export function useProductDetail(product: ProductDetailItem) {
  const { addItem, itemCount: cartCount } = useCart()

  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [isZoomOpen, setIsZoomOpen] = useState(false)
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false)
  const [isTraceOpen, setIsTraceOpen] = useState(false)
  const [selectedBatchCode, setSelectedBatchCode] = useState(
    () => product.batches[0]?.batchCode ?? '',
  )
  const [quantity, setQuantity] = useState(() =>
    Math.min(2, Math.max(1, product.batches[0]?.availableQuantity ?? 1)),
  )
  const [cartFeedback, setCartFeedback] = useState<string | null>(null)
  const [shareFeedback, setShareFeedback] = useState<string | null>(null)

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

  const handleSelectImage = useCallback(
    (index: number) => {
      if (index < 0 || index >= totalImages) return
      setActiveImageIndex(index)
    },
    [totalImages],
  )

  const handlePrevImage = useCallback(() => {
    setActiveImageIndex((current) => (current - 1 + totalImages) % totalImages)
  }, [totalImages])

  const handleNextImage = useCallback(() => {
    setActiveImageIndex((current) => (current + 1) % totalImages)
  }, [totalImages])

  const handleSelectBatch = useCallback(
    (batchCode: string) => {
      const nextBatch = product.batches.find((batch) => batch.batchCode === batchCode)
      if (!nextBatch) return
      setSelectedBatchCode(batchCode)
      setQuantity((current) => Math.max(1, Math.min(current, Math.max(1, nextBatch.availableQuantity))))
      setCartFeedback(null)
    },
    [product.batches],
  )

  const handleDecreaseQuantity = useCallback(() => {
    setQuantity((current) => Math.max(1, current - 1))
  }, [])

  const handleIncreaseQuantity = useCallback(() => {
    setQuantity((current) => Math.min(Math.max(1, selectedBatch.availableQuantity), current + 1))
  }, [selectedBatch.availableQuantity])

  const openBatchModal = useCallback(() => {
    setIsBatchModalOpen(true)
  }, [])

  const closeBatchModal = useCallback(() => {
    setIsBatchModalOpen(false)
  }, [])

  const handleConfirmAddToCart = useCallback(() => {
    if (!selectedBatch.batchId || selectedBatch.availableQuantity <= 0) {
      setIsBatchModalOpen(false)
      setCartFeedback('Lô hàng hiện tạm hết tồn kho để đặt mua.')
      return
    }

    addItem({
      id: selectedBatch.batchId,
      batchId: selectedBatch.batchId,
      productId: product.id,
      productName: product.fullName,
      batchCode: selectedBatch.batchCode,
      originLabel: product.breadcrumbRegion,
      originRegionId: resolveRegionIdFromText(product.breadcrumbRegion),
      badgeLabel: 'PHI Safe',
      badgeTone: 'sage',
      unitPrice: selectedBatch.unitPrice,
      unitLabel: selectedBatch.unitLabel,
      stockUnitLabel: selectedBatch.unitLabel,
      availableStock: selectedBatch.availableQuantity,
      quantity,
      imageSlot: product.gallerySlots[0],
    })

    setIsBatchModalOpen(false)
    setCartFeedback(
      `Đã thêm ${quantity} ${selectedBatch.unitLabel} lô ${selectedBatch.batchCode} vào giỏ hàng.`,
    )
    if (cartTimerRef.current !== null) window.clearTimeout(cartTimerRef.current)
    cartTimerRef.current = window.setTimeout(() => {
      setCartFeedback(null)
    }, 3200)
  }, [addItem, product.breadcrumbRegion, product.fullName, product.gallerySlots, product.id, quantity, selectedBatch])

  const toggleTraceOpen = useCallback(() => {
    setIsTraceOpen((current) => !current)
  }, [])

  const openTracePanel = useCallback(() => {
    setIsTraceOpen(true)
  }, [])

  const handleShare = useCallback(() => {
    const shareUrl = window.location.href
    const showCopied = () => {
      setShareFeedback('Đã sao chép liên kết sản phẩm')
      if (shareTimerRef.current !== null) window.clearTimeout(shareTimerRef.current)
      shareTimerRef.current = window.setTimeout(() => {
        setShareFeedback(null)
      }, 2400)
    }

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).then(showCopied).catch(showCopied)
    } else {
      showCopied()
    }
  }, [])

  return {
    activeImageIndex,
    activeSlot,
    isZoomOpen,
    setIsZoomOpen,
    isBatchModalOpen,
    openBatchModal,
    closeBatchModal,
    isTraceOpen,
    toggleTraceOpen,
    openTracePanel,
    selectedBatch,
    quantity,
    cartCount,
    cartFeedback,
    shareFeedback,
    handleSelectImage,
    handlePrevImage,
    handleNextImage,
    handleSelectBatch,
    handleDecreaseQuantity,
    handleIncreaseQuantity,
    handleConfirmAddToCart,
    handleShare,
  }
}
