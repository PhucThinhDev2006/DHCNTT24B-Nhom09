import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  COOP_LOG_ACTIVITY_OPTIONS,
  INITIAL_COOP_BATCHES,
  INITIAL_COOP_CERTIFICATIONS,
  INITIAL_COOP_ORDERS,
  INITIAL_COOP_PRODUCTS,
  INITIAL_COOP_PROFILE,
} from '../data/cooperativeData'
import type {
  CoopBatchRecord,
  CoopCertificationRecord,
  CoopCertificationType,
  CoopLogActivityType,
  CoopOrderRecord,
  CoopOrderStatus,
  CoopProductItem,
  CoopProductMetadataEntry,
  CoopProfileInfo,
} from '../types/cooperative'

function useTransientToast() {
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      setToastMessage(null)
    }, 3200)
  }, [])

  return { toastMessage, showToast }
}

export function useCoopProfile() {
  const [profile, setProfile] = useState<CoopProfileInfo>(INITIAL_COOP_PROFILE)
  const [certifications, setCertifications] = useState<readonly CoopCertificationRecord[]>(
    INITIAL_COOP_CERTIFICATIONS,
  )
  const [certType, setCertType] = useState<CoopCertificationType>('GlobalGAP')
  const [certCode, setCertCode] = useState('')
  const [certExpiresAt, setCertExpiresAt] = useState('')
  const [certEvidenceUrl, setCertEvidenceUrl] = useState('')
  const { toastMessage, showToast } = useTransientToast()

  const handleUpdateField = useCallback(
    <K extends keyof CoopProfileInfo>(field: K, value: CoopProfileInfo[K]) => {
      setProfile((current) => ({ ...current, [field]: value }))
    },
    [],
  )

  const handleSaveProfile = useCallback(() => {
    if (!profile.name.trim() || !profile.taxCode.trim()) {
      showToast('Vui lòng nhập đầy đủ Tên Hợp tác xã và Mã số thuế.')
      return
    }
    showToast('Đã lưu cập nhật hồ sơ Hợp tác xã thành công!')
  }, [profile.name, profile.taxCode, showToast])

  const handleSubmitCertification = useCallback(() => {
    if (!certCode.trim() || !certExpiresAt.trim() || !certEvidenceUrl.trim()) {
      showToast('Vui lòng nhập số hiệu, ngày hết hạn và link minh chứng.')
      return
    }
    const newRecord: CoopCertificationRecord = {
      id: `cert-${Date.now()}`,
      type: certType,
      code: certCode.trim().toUpperCase(),
      issuedAt: '15/12/2026',
      expiresAt: certExpiresAt.trim(),
      daysRemaining: 365,
      evidenceUrl: certEvidenceUrl.trim(),
      status: 'Pending',
    }
    setCertifications((current) => [newRecord, ...current])
    setCertCode('')
    setCertExpiresAt('')
    setCertEvidenceUrl('')
    showToast(`Đã gửi hồ sơ chứng nhận ${certType} chờ Staff thẩm định!`)
  }, [certCode, certEvidenceUrl, certExpiresAt, certType, showToast])

  return {
    profile,
    certifications,
    certType,
    certCode,
    certExpiresAt,
    certEvidenceUrl,
    toastMessage,
    setCertType,
    setCertCode,
    setCertExpiresAt,
    setCertEvidenceUrl,
    handleUpdateField,
    handleSaveProfile,
    handleSubmitCertification,
  }
}

export interface ProductDraft {
  readonly id?: string
  readonly name: string
  readonly unitLabel: string
  readonly unitPrice: string
  readonly description: string
  readonly metadata: readonly CoopProductMetadataEntry[]
}

export function useCoopProducts() {
  const [products, setProducts] = useState<readonly CoopProductItem[]>(INITIAL_COOP_PRODUCTS)
  const [searchQuery, setSearchQuery] = useState('')
  const [modalDraft, setModalDraft] = useState<ProductDraft | null>(null)
  const { toastMessage, showToast } = useTransientToast()

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return products
    return products.filter(
      (item) =>
        item.name.toLowerCase().includes(query) || item.sku.toLowerCase().includes(query),
    )
  }, [products, searchQuery])

  const openCreateModal = useCallback(() => {
    setModalDraft({
      name: '',
      unitLabel: 'kg',
      unitPrice: '85000',
      description: '',
      metadata: [
        { key: 'Năng lượng (100g)', value: '' },
        { key: 'Bảo quản', value: '' },
      ],
    })
  }, [])

  const openEditModal = useCallback((product: CoopProductItem) => {
    setModalDraft({
      id: product.id,
      name: product.name,
      unitLabel: product.unitLabel,
      unitPrice: String(product.unitPrice),
      description: product.description,
      metadata: product.metadata.length > 0 ? product.metadata : [{ key: '', value: '' }],
    })
  }, [])

  const closeModal = useCallback(() => setModalDraft(null), [])

  const updateDraftField = useCallback(
    <K extends keyof ProductDraft>(field: K, value: ProductDraft[K]) => {
      setModalDraft((current) => (current ? { ...current, [field]: value } : null))
    },
    [],
  )

  const updateMetadataRow = useCallback((index: number, field: 'key' | 'value', value: string) => {
    setModalDraft((current) => {
      if (!current) return null
      const next = current.metadata.map((row, idx) =>
        idx === index ? { ...row, [field]: value } : row,
      )
      return { ...current, metadata: next }
    })
  }, [])

  const addMetadataRow = useCallback(() => {
    setModalDraft((current) =>
      current ? { ...current, metadata: [...current.metadata, { key: '', value: '' }] } : null,
    )
  }, [])

  const removeMetadataRow = useCallback((index: number) => {
    setModalDraft((current) =>
      current
        ? { ...current, metadata: current.metadata.filter((_, idx) => idx !== index) }
        : null,
    )
  }, [])

  const handleSaveProduct = useCallback(() => {
    if (!modalDraft) return
    const parsedPrice = Number(modalDraft.unitPrice)
    if (!modalDraft.name.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      showToast('Vui lòng nhập tên sản phẩm và đơn giá hợp lệ.')
      return
    }
    const cleanMetadata = modalDraft.metadata.filter(
      (entry) => entry.key.trim() && entry.value.trim(),
    )

    if (modalDraft.id) {
      setProducts((current) =>
        current.map((item) =>
          item.id === modalDraft.id
            ? {
                ...item,
                name: modalDraft.name.trim(),
                unitLabel: modalDraft.unitLabel.trim() || 'kg',
                unitPrice: parsedPrice,
                description: modalDraft.description.trim(),
                metadata: cleanMetadata,
              }
            : item,
        ),
      )
      showToast(`Đã cập nhật sản phẩm "${modalDraft.name.trim()}"`)
    } else {
      const nextNum = products.length + 1
      const newProduct: CoopProductItem = {
        id: `sp-${Date.now()}`,
        sku: `SP-DT-00${nextNum}`,
        name: modalDraft.name.trim(),
        unitLabel: modalDraft.unitLabel.trim() || 'kg',
        unitPrice: parsedPrice,
        activeBatchCount: 0,
        totalStockKg: 0,
        isActive: true,
        description: modalDraft.description.trim(),
        metadata: cleanMetadata,
        imageSlot: {
          key: `coop-prod-${Date.now()}`,
          label: `Ảnh ${modalDraft.name.trim()}`,
          ratioHint: '1:1',
        },
      }
      setProducts((current) => [newProduct, ...current])
      showToast(`Đã thêm mới sản phẩm "${newProduct.name}"`)
    }
    setModalDraft(null)
  }, [modalDraft, products.length, showToast])

  const handleToggleActive = useCallback(
    (productId: string) => {
      setProducts((current) =>
        current.map((item) =>
          item.id === productId ? { ...item, isActive: !item.isActive } : item,
        ),
      )
      showToast('Đã cập nhật trạng thái hiển thị sản phẩm.')
    },
    [showToast],
  )

  return {
    products: filteredProducts,
    totalCount: products.length,
    searchQuery,
    modalDraft,
    toastMessage,
    setSearchQuery,
    openCreateModal,
    openEditModal,
    closeModal,
    updateDraftField,
    updateMetadataRow,
    addMetadataRow,
    removeMetadataRow,
    handleSaveProduct,
    handleToggleActive,
  }
}

export function useCoopBatches() {
  const [batches, setBatches] = useState<readonly CoopBatchRecord[]>(INITIAL_COOP_BATCHES)
  const [selectedBatchId, setSelectedBatchId] = useState(INITIAL_COOP_BATCHES[0]?.id ?? '')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isQrModalOpen, setIsQrModalOpen] = useState(false)

  // New batch form state
  const [newBatchProductId, setNewBatchProductId] = useState(INITIAL_COOP_PRODUCTS[0].id)
  const [newBatchParcel, setNewBatchParcel] = useState('Khu vườn D1 — 1.0 ha')
  const [newBatchQty, setNewBatchQty] = useState('120')

  // New log form state
  const [logActivityType, setLogActivityType] = useState<CoopLogActivityType>('Fertilizing')
  const [logMaterial, setLogMaterial] = useState('')
  const [logQuarantineDays, setLogQuarantineDays] = useState('0')
  const [logNote, setLogNote] = useState('')

  const { toastMessage, showToast } = useTransientToast()

  const selectedBatch = useMemo(
    () => batches.find((batch) => batch.id === selectedBatchId) ?? batches[0],
    [batches, selectedBatchId],
  )

  const handleCreateBatch = useCallback(() => {
    const product =
      INITIAL_COOP_PRODUCTS.find((item) => item.id === newBatchProductId) ?? INITIAL_COOP_PRODUCTS[0]
    const qty = Math.max(10, Number(newBatchQty) || 100)
    const nextCode = `DT-XOAI-00${batches.length + 1}`

    const created: CoopBatchRecord = {
      id: `batch-${Date.now()}`,
      batchCode: nextCode,
      productId: product.id,
      productName: product.name,
      parcelLabel: newBatchParcel.trim() || 'Khu vườn mới',
      status: 'Growing',
      plantedAt: '15/12/2026',
      safeHarvestDate: '15/12/2026',
      phiDaysRemaining: 0,
      initialQuantityKg: qty,
      availableQuantityKg: 0,
      scanCount: 0,
      logs: [
        {
          id: `log-init-${Date.now()}`,
          sequenceNo: 1,
          activityType: 'Seeding',
          activityLabel: 'Khởi tạo lô canh tác mới',
          materialName: newBatchParcel.trim() || 'Khu vườn Mỹ Xương',
          quarantineDays: 0,
          occurredAt: '15/12/2026',
          note: 'Bắt đầu theo dõi nhật ký vụ mùa.',
          isLocked: false,
        },
      ],
    }

    setBatches((current) => [created, ...current])
    setSelectedBatchId(created.id)
    setIsCreateModalOpen(false)
    showToast(`Đã tạo lô canh tác mới ${created.batchCode} (Growing)`)
  }, [batches.length, newBatchParcel, newBatchProductId, newBatchQty, showToast])

  const handleAddLog = useCallback(() => {
    if (!selectedBatch || selectedBatch.status !== 'Growing') return
    if (!logMaterial.trim()) {
      showToast('Vui lòng nhập tên vật tư / chế phẩm hoặc nội dung công đoạn.')
      return
    }
    const quarantine = Math.max(0, Number(logQuarantineDays) || 0)
    const activityOption = COOP_LOG_ACTIVITY_OPTIONS.find((opt) => opt.value === logActivityType)
    const nextSeq = selectedBatch.logs.length + 1

    setBatches((current) =>
      current.map((batch) => {
        if (batch.id !== selectedBatch.id) return batch
        const nextPhiDays = Math.max(batch.phiDaysRemaining, quarantine)
        const nextEntry = {
          id: `log-${Date.now()}`,
          sequenceNo: nextSeq,
          activityType: logActivityType,
          activityLabel: activityOption?.label.split(' (')[0] ?? 'Ghi nhật ký canh tác',
          materialName: logMaterial.trim(),
          quarantineDays: quarantine,
          occurredAt: '15/12/2026',
          note: logNote.trim() || 'Đã ghi nhận vào nhật ký canh tác của lô.',
          isLocked: false,
        }
        return {
          ...batch,
          phiDaysRemaining: nextPhiDays,
          safeHarvestDate:
            nextPhiDays > 0 ? `Sau ${nextPhiDays} ngày nữa` : batch.safeHarvestDate,
          logs: [nextEntry, ...batch.logs],
        }
      }),
    )
    setLogMaterial('')
    setLogQuarantineDays('0')
    setLogNote('')
    showToast(
      quarantine > 0
        ? `Đã ghi nhật ký #0${nextSeq} — tự động cộng mốc cách ly PHI ${quarantine} ngày!`
        : `Đã ghi bước nhật ký #0${nextSeq} cho lô ${selectedBatch.batchCode}.`,
    )
  }, [logActivityType, logMaterial, logNote, logQuarantineDays, selectedBatch, showToast])

  const handleLockLogs = useCallback(() => {
    if (!selectedBatch) return
    const unlockedCount = selectedBatch.logs.filter((entry) => !entry.isLocked).length
    if (unlockedCount === 0) {
      showToast('Toàn bộ nhật ký của lô này đã được chốt khóa trước đó.')
      return
    }
    setBatches((current) =>
      current.map((batch) =>
        batch.id === selectedBatch.id
          ? {
              ...batch,
              logs: batch.logs.map((entry) => ({ ...entry, isLocked: true })),
            }
          : batch,
      ),
    )
    showToast(`Đã chốt khóa bất biến ${unlockedCount} bản ghi nhật ký của lô ${selectedBatch.batchCode}!`)
  }, [selectedBatch, showToast])

  const handleHarvestBatch = useCallback(() => {
    if (!selectedBatch || selectedBatch.status !== 'Growing') return
    if (selectedBatch.phiDaysRemaining > 0) {
      showToast(
        `Chặn thu hoạch: Lô ${selectedBatch.batchCode} còn thiếu ${selectedBatch.phiDaysRemaining} ngày cách ly PHI!`,
      )
      return
    }
    const hasUnlocked = selectedBatch.logs.some((entry) => !entry.isLocked)
    if (hasUnlocked) {
      showToast('Vui lòng bấm Chốt nhật ký (Lock) trước khi thu hoạch & phát hành tem QR.')
      return
    }
    setBatches((current) =>
      current.map((batch) =>
        batch.id === selectedBatch.id
          ? {
              ...batch,
              status: 'Harvested',
              harvestDate: '15/12/2026',
              expiryDate: '25/12/2026',
              availableQuantityKg: batch.initialQuantityKg,
              qrIssuedAt: '15/12/2026 14:45',
            }
          : batch,
      ),
    )
    setIsQrModalOpen(true)
    showToast(`Đã thu hoạch lô ${selectedBatch.batchCode} & phát hành tem QR thành công!`)
  }, [selectedBatch, showToast])

  return {
    batches,
    selectedBatch,
    isCreateModalOpen,
    isQrModalOpen,
    newBatchProductId,
    newBatchParcel,
    newBatchQty,
    logActivityType,
    logMaterial,
    logQuarantineDays,
    logNote,
    toastMessage,
    setSelectedBatchId,
    setIsCreateModalOpen,
    setIsQrModalOpen,
    setNewBatchProductId,
    setNewBatchParcel,
    setNewBatchQty,
    setLogActivityType,
    setLogMaterial,
    setLogQuarantineDays,
    setLogNote,
    handleCreateBatch,
    handleAddLog,
    handleLockLogs,
    handleHarvestBatch,
    showToast,
  }
}

const NEXT_ORDER_STATUS: Partial<Record<CoopOrderStatus, { next: CoopOrderStatus; label: string }>> =
  {
    Pending: { next: 'Confirmed', label: 'Xác nhận đơn' },
    Confirmed: { next: 'Packing', label: 'Bắt đầu đóng gói' },
    Packing: { next: 'Shipping', label: 'Bàn giao vận chuyển' },
    Shipping: { next: 'Completed', label: 'Đánh dấu hoàn tất' },
  }

export function useCoopOrders() {
  const [orders, setOrders] = useState<readonly CoopOrderRecord[]>(INITIAL_COOP_ORDERS)
  const [statusFilter, setStatusFilter] = useState<'All' | CoopOrderStatus>('All')
  const { toastMessage, showToast } = useTransientToast()

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'All') return orders
    return orders.filter((order) => order.status === statusFilter)
  }, [orders, statusFilter])

  const counts = useMemo(() => {
    const map: Record<'All' | CoopOrderStatus, number> = {
      All: orders.length,
      Pending: 0,
      Confirmed: 0,
      Packing: 0,
      Shipping: 0,
      Completed: 0,
      Cancelled: 0,
    }
    for (const order of orders) {
      map[order.status] += 1
    }
    return map
  }, [orders])

  const handleAdvanceStatus = useCallback(
    (orderId: string) => {
      setOrders((current) =>
        current.map((order) => {
          if (order.id !== orderId) return order
          const step = NEXT_ORDER_STATUS[order.status]
          if (!step) return order
          showToast(`Đơn ${order.orderCode} đã chuyển sang trạng thái: ${step.next}`)
          return { ...order, status: step.next }
        }),
      )
    },
    [showToast],
  )

  return {
    orders: filteredOrders,
    statusFilter,
    counts,
    toastMessage,
    setStatusFilter,
    handleAdvanceStatus,
    getNextStepAction: (status: CoopOrderStatus) => NEXT_ORDER_STATUS[status],
  }
}
