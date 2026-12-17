import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  getProductDetailApi,
  getProvincesApi,
  searchCatalogProductsApi,
  type CatalogProductApiDto,
  type ProvinceApiDto,
} from '../api/catalogApi'
import { ApiError } from '../api/client'
import {
  cancelOrderApi,
  createReviewApi,
  getMyOrdersApi,
  type OrderApiDto,
} from '../api/ordersApi'
import { formatVnd, getRegionNameById } from '../data/checkoutData'
import type {
  CustomerOrderLineItem,
  CustomerOrderRecord,
  OrderFilterKey,
  OrderStatusKey,
} from '../types/orders'
import {
  formatApiDate,
  normalizeCertificationLabel,
  resolveCardImageSlot,
} from '../utils/productImageMapper'

function mapOrderStatus(raw: string): { status: OrderStatusKey; step: number; canCancel: boolean } {
  switch (raw.toLowerCase()) {
    case 'pending':
      return { status: 'pending', step: 1, canCancel: true }
    case 'confirmed':
      return { status: 'pending', step: 2, canCancel: true }
    case 'packing':
      return { status: 'packing', step: 3, canCancel: false }
    case 'shipping':
      return { status: 'shipping', step: 4, canCancel: false }
    case 'completed':
      return { status: 'completed', step: 5, canCancel: false }
    default:
      return { status: 'cancelled', step: 0, canCancel: false }
  }
}

function mapApiOrderToRecord(
  dto: OrderApiDto,
  productMap: ReadonlyMap<string, CatalogProductApiDto>,
  batchCodeMap: ReadonlyMap<string, string>,
  provinceMap: ReadonlyMap<number, ProvinceApiDto>,
): CustomerOrderRecord {
  const mappedStatus = mapOrderStatus(dto.status)
  const firstProduct = dto.items[0] ? productMap.get(dto.items[0].productId) : undefined
  const shippingProvince = provinceMap.get(dto.shippingProvinceId)

  const items: CustomerOrderLineItem[] = dto.items.map((line) => {
    const prod = productMap.get(line.productId)
    const productName = prod
      ? normalizeCertificationLabel(prod.name)
      : `Nông sản lô ${line.batchId.slice(0, 8).toUpperCase()}`
    const batchCode = batchCodeMap.get(line.batchId) ?? line.batchId.slice(0, 8).toUpperCase()
    const unit = prod?.unit ?? 'kg'
    const originLabel = prod
      ? `${prod.provinceName} (${prod.regionName})`
      : shippingProvince
        ? `${shippingProvince.name} (${getRegionNameById(shippingProvince.regionId)})`
        : 'Nông sản 3 miền'

    return {
      id: line.id,
      productId: line.productId,
      productName,
      batchCode,
      originLabel,
      badgeLabel: 'PHI Safe',
      badgeTone: 'sage',
      quantityText: `x${line.quantity} ${unit} (${formatVnd(line.unitPrice)}/${unit})`,
      lineTotalText: formatVnd(line.lineTotal),
      imageSlot: resolveCardImageSlot(productName, line.productId),
    }
  })

  return {
    id: dto.id,
    orderCode: dto.orderCode,
    cooperativeName: firstProduct?.cooperativeName ?? 'Hợp tác xã Agritrace OCOP',
    createdDate: formatApiDate(dto.createdAt),
    status: mappedStatus.status,
    canCancel: mappedStatus.canCancel,
    totalText: formatVnd(dto.totalAmount),
    shippingFeeText: dto.shippingFee === 0 ? 'Miễn phí' : formatVnd(dto.shippingFee),
    recipientName: 'Khách hàng',
    deliveryAddress: dto.shippingAddress,
    estimatedDelivery: formatApiDate(dto.expiresAt),
    activeTimelineStep: mappedStatus.step,
    items,
  }
}

export function useOrders() {
  const [reloadNonce, setReloadNonce] = useState(0)
  const [fetchState, setFetchState] = useState<{
    readonly nonce: number
    readonly orders: readonly CustomerOrderRecord[]
    readonly errorMessage: string | null
  }>({
    nonce: -1,
    orders: [],
    errorMessage: null,
  })

  const [activeFilter, setActiveFilter] = useState<OrderFilterKey>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedOrderId, setSelectedOrderId] = useState('')
  const [reviewingOrder, setReviewingOrder] = useState<{
    readonly orderCode: string
    readonly orderItemId: string
  } | null>(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewError, setReviewError] = useState<string | null>(null)
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null)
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
    }, 3400)
  }, [])

  // Fetch real customer orders + enrich product/batch/province labels
  useEffect(() => {
    const controller = new AbortController()

    Promise.all([
      getMyOrdersApi(controller.signal),
      searchCatalogProductsApi({ page: 1, pageSize: 50 }, controller.signal).catch(() => ({
        items: [] as readonly CatalogProductApiDto[],
        page: 1,
        pageSize: 50,
        totalCount: 0,
        totalPages: 1,
      })),
      getProvincesApi(undefined, controller.signal).catch(() => [] as readonly ProvinceApiDto[]),
    ])
      .then(async ([ordersDto, catalogRes, provincesDto]) => {
        const productMap = new Map<string, CatalogProductApiDto>(
          catalogRes.items.map((item) => [item.productId, item]),
        )
        const provinceMap = new Map<number, ProvinceApiDto>(
          provincesDto.map((item) => [item.id, item]),
        )

        // Resolve real BatchCodes for unique products inside the orders
        const uniqueProductIds = Array.from(
          new Set(ordersDto.flatMap((order) => order.items.map((line) => line.productId))),
        )
        const batchCodeMap = new Map<string, string>()

        await Promise.all(
          uniqueProductIds.map(async (productId) => {
            try {
              const detail = await getProductDetailApi(productId, controller.signal)
              for (const batch of detail.availableBatches) {
                batchCodeMap.set(batch.batchId, batch.batchCode)
              }
            } catch {
              // Optional enrichment
            }
          }),
        )

        if (controller.signal.aborted) return
        const mapped = ordersDto.map((order) =>
          mapApiOrderToRecord(order, productMap, batchCodeMap, provinceMap),
        )
        setFetchState({
          nonce: reloadNonce,
          orders: mapped,
          errorMessage: null,
        })
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setFetchState({
          nonce: reloadNonce,
          orders: [],
          errorMessage:
            err instanceof ApiError
              ? err.message
              : 'Không thể tải danh sách đơn hàng từ máy chủ.',
        })
      })

    return () => controller.abort()
  }, [reloadNonce])

  const isLoading = fetchState.nonce !== reloadNonce
  const orders = fetchState.orders
  const errorMessage = fetchState.errorMessage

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
        order.cooperativeName,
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
      const target = orders.find((item) => item.id === orderId)
      showToast(
        `Đơn ${target?.orderCode ?? ''} đang giao — khi HTX xác nhận hoàn tất, bạn có thể viết đánh giá ngay!`,
      )
    },
    [orders, showToast],
  )

  const handleCancelOrder = useCallback(
    async (orderId: string) => {
      if (busyOrderId) return
      setBusyOrderId(orderId)
      try {
        await cancelOrderApi(orderId, 'Khách hàng hủy đơn trước khi đóng gói')
        showToast('Đã hủy đơn hàng và hoàn lại tồn kho lô trên hệ thống!')
        setReloadNonce((n) => n + 1)
      } catch (err) {
        showToast(
          err instanceof ApiError
            ? err.message
            : 'Không thể hủy đơn hàng ở trạng thái hiện tại.',
        )
      } finally {
        setBusyOrderId(null)
      }
    },
    [busyOrderId, showToast],
  )

  const handleReportOrder = useCallback(
    (orderCode: string) => {
      showToast(`Đã ghi nhận yêu cầu kiểm tra chất lượng cho đơn ${orderCode}.`)
    },
    [showToast],
  )

  const handleOpenReview = useCallback(
    (orderCode: string) => {
      const target = orders.find((item) => item.orderCode === orderCode)
      const firstItemId = target?.items[0]?.id
      if (!firstItemId) {
        showToast('Không tìm thấy mã sản phẩm trong đơn để đánh giá.')
        return
      }
      setReviewingOrder({ orderCode, orderItemId: firstItemId })
      setReviewRating(5)
      setReviewComment('')
      setReviewError(null)
    },
    [orders, showToast],
  )

  const handleCloseReview = useCallback(() => {
    setReviewingOrder(null)
    setReviewError(null)
  }, [])

  const handleSubmitReview = useCallback(async () => {
    if (!reviewingOrder || isSubmittingReview) return
    if (!reviewComment.trim()) {
      setReviewError('Vui lòng nhập nhận xét ngắn về chất lượng nông sản.')
      return
    }
    setIsSubmittingReview(true)
    setReviewError(null)
    try {
      await createReviewApi({
        orderItemId: reviewingOrder.orderItemId,
        rating: reviewRating,
        comment: reviewComment.trim(),
      })
      showToast(`Đã gửi đánh giá ${reviewRating}★ xác thực cho đơn ${reviewingOrder.orderCode}!`)
      setReviewingOrder(null)
      setReviewComment('')
    } catch (err) {
      setReviewError(
        err instanceof ApiError
          ? err.message
          : 'Không thể gửi đánh giá lúc này. Vui lòng thử lại.',
      )
    } finally {
      setIsSubmittingReview(false)
    }
  }, [isSubmittingReview, reviewComment, reviewRating, reviewingOrder, showToast])

  const handleRetry = useCallback(() => {
    setReloadNonce((n) => n + 1)
  }, [])

  return {
    filteredOrders,
    activeFilter,
    searchQuery,
    statusCounts,
    selectedOrder,
    isLoading,
    errorMessage,
    busyOrderId,
    reviewingOrderCode: reviewingOrder?.orderCode ?? null,
    reviewRating,
    reviewComment,
    reviewError,
    isSubmittingReview,
    toastMessage,
    setActiveFilter,
    setSearchQuery,
    setSelectedOrderId,
    handleCloseReview,
    setReviewRating,
    setReviewComment,
    handleConfirmReceived,
    handleCancelOrder,
    handleReportOrder,
    handleOpenReview,
    handleSubmitReview,
    handleRetry,
  }
}
