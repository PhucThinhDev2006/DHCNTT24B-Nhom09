import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { INITIAL_CUSTOMER_ORDERS } from '../data/ordersData'
import type { CustomerOrderRecord, OrderFilterKey } from '../types/orders'

export function useOrders() {
  const [orders, setOrders] = useState<readonly CustomerOrderRecord[]>(INITIAL_CUSTOMER_ORDERS)
  const [activeFilter, setActiveFilter] = useState<OrderFilterKey>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedOrderId, setSelectedOrderId] = useState(INITIAL_CUSTOMER_ORDERS[0]?.id ?? '')
  const [reviewingOrderCode, setReviewingOrderCode] = useState<string | null>(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)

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

  const statusCounts = useMemo(() => {
    const counts: Record<OrderFilterKey, number> = {
      all: orders.length,
      pending: 0,
      packing: 0,
      shipping: 0,
      completed: 0,
      cancelled: 0,
    }
    for (const order of orders) {
      counts[order.status] += 1
    }
    return counts
  }, [orders])

  const filteredOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return orders.filter((order) => {
      const matchesStatus = activeFilter === 'all' || order.status === activeFilter
      if (!matchesStatus) return false
      if (!query) return true

      const searchable = [
        order.orderCode,
        ...order.items.flatMap((item) => [item.batchCode, item.productName, item.originLabel]),
      ]
        .join(' ')
        .toLowerCase()

      return searchable.includes(query)
    })
  }, [activeFilter, orders, searchQuery])

  const selectedOrder =
    orders.find((order) => order.id === selectedOrderId) ?? filteredOrders[0] ?? orders[0]

  const handleConfirmReceived = useCallback(
    (orderId: string) => {
      setOrders((current) =>
        current.map((order) =>
          order.id === orderId
            ? { ...order, status: 'completed', activeTimelineStep: 5 }
            : order,
        ),
      )
      showToast('Đã xác nhận nhận hàng thành công! Bạn có thể viết đánh giá xác thực theo lô.')
    },
    [showToast],
  )

  const handleCancelOrder = useCallback(
    (orderId: string) => {
      setOrders((current) =>
        current.map((order) => (order.id === orderId ? { ...order, status: 'cancelled' } : order)),
      )
      showToast('Đã hủy đơn hàng và hoàn lại tồn kho lô.')
    },
    [showToast],
  )

  const handleReportOrder = useCallback(
    (orderCode: string) => {
      showToast(`Đã ghi nhận báo cáo kiểm tra chất lượng cho đơn ${orderCode}.`)
    },
    [showToast],
  )

  const handleOpenReview = useCallback((orderCode: string) => {
    setReviewingOrderCode(orderCode)
    setReviewRating(5)
    setReviewComment('')
  }, [])

  const handleSubmitReview = useCallback(() => {
    if (!reviewingOrderCode) return
    showToast(`Cảm ơn bạn đã gửi đánh giá ${reviewRating}★ cho đơn ${reviewingOrderCode}!`)
    setReviewingOrderCode(null)
    setReviewComment('')
  }, [reviewRating, reviewingOrderCode, showToast])

  return {
    filteredOrders,
    activeFilter,
    searchQuery,
    statusCounts,
    selectedOrder,
    reviewingOrderCode,
    reviewRating,
    reviewComment,
    toastMessage,
    setActiveFilter,
    setSearchQuery,
    setSelectedOrderId,
    setReviewingOrderCode,
    setReviewRating,
    setReviewComment,
    handleConfirmReceived,
    handleCancelOrder,
    handleReportOrder,
    handleOpenReview,
    handleSubmitReview,
  }
}
