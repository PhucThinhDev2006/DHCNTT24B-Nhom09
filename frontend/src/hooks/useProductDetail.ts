import { useCallback, useEffect, useRef, useState } from 'react'
import type { ProductDetailItem } from '../types/productDetail'

export function useProductDetail(product: ProductDetailItem) {
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [isZoomOpen, setIsZoomOpen] = useState(false)
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false)
  const [isTraceOpen, setIsTraceOpen] = useState(false)
  const [selectedBatchCode, setSelectedBatchCode] = useState(
    () => product.batches[0]?.batchCode ?? '',
  )
  const [quantity, setQuantity] = useState(() =>
    Math.min(2, product.batches[0]?.availableQuantity ?? 1),
  )
  const [cartCount, setCartCount] = useState(3)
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
      setQuantity((current) => Math.max(1, Math.min(current, nextBatch.availableQuantity)))
      setCartFeedback(null)
    },
    [product.batches],
  )

  const handleDecreaseQuantity = useCallback(() => {
    setQuantity((current) => Math.max(1, current - 1))
  }, [])

  const handleIncreaseQuantity = useCallback(() => {
    setQuantity((current) => Math.min(selectedBatch.availableQuantity, current + 1))
  }, [selectedBatch.availableQuantity])

  const openBatchModal = useCallback(() => {
    setIsBatchModalOpen(true)
  }, [])

  const closeBatchModal = useCallback(() => {
    setIsBatchModalOpen(false)
  }, [])

  const handleConfirmAddToCart = useCallback(() => {
    setCartCount((current) => current + 1)
    setIsBatchModalOpen(false)
    setCartFeedback(
      `Đã thêm ${quantity} ${selectedBatch.unitLabel} lô ${selectedBatch.batchCode} vào giỏ hàng.`,
    )
    if (cartTimerRef.current !== null) window.clearTimeout(cartTimerRef.current)
    cartTimerRef.current = window.setTimeout(() => {
      setCartFeedback(null)
    }, 3200)
  }, [quantity, selectedBatch.batchCode, selectedBatch.unitLabel])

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
