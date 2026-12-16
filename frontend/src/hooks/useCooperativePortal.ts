import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  getCertificationsApi,
  getProvincesApi,
  type CertificationApiDto,
  type ProvinceApiDto,
} from '../api/catalogApi'
import {
  addFarmingLogApi,
  advanceCooperativeOrderApi,
  createBatchApi,
  createProductApi,
  getBatchLogsApi,
  getCooperativeOrdersApi,
  getMyBatchesApi,
  getMyCertificationsApi,
  getMyCooperativesApi,
  getMyProductsApi,
  harvestBatchApi,
  lockFarmingLogsApi,
  LOG_ACTIVITY_ENUM_VALUE,
  registerCooperativeApi,
  submitCertificationApi,
  updateCooperativeApi,
  updateFarmingLogApi,
  updateProductApi,
  type CooperativeApiDto,
  type CooperativeCertificationApiDto,
  type CoopProductApiDto,
  type FarmingLogApiDto,
  type HarvestBatchApiDto,
} from '../api/cooperativeApi'
import type { OrderApiDto } from '../api/ordersApi'
import { formatVnd } from '../data/checkoutData'
import { COOP_LOG_ACTIVITY_OPTIONS } from '../data/cooperativeData'
import type {
  CoopBatchRecord,
  CoopBatchStatus,
  CoopCertificationRecord,
  CoopFarmingLogEntry,
  CoopLogActivityType,
  CoopOrderRecord,
  CoopOrderStatus,
  CoopProductItem,
  CoopProductMetadataEntry,
  CoopVerificationStatus,
} from '../types/cooperative'
import {
  formatApiDate,
  formatApiDateTime,
  normalizeCertificationLabel,
  resolveCardImageSlot,
} from '../utils/productImageMapper'

function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message.trim()) return err.message
  return fallback
}

function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError'
}

function getTodayIso(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function addDaysIso(days: number): string {
  const target = new Date(Date.now() + days * 86_400_000)
  const y = target.getFullYear()
  const m = String(target.getMonth() + 1).padStart(2, '0')
  const d = String(target.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function normalizeToIsoDate(raw: string): string {
  const trimmed = raw.trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed
  const dmy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed)
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`
  return trimmed
}

function computeDaysRemaining(isoDate?: string | null): number {
  if (!isoDate) return 0
  const target = new Date(`${isoDate.slice(0, 10)}T23:59:59Z`).getTime()
  if (Number.isNaN(target)) return 0
  return Math.max(0, Math.ceil((target - Date.now()) / 86_400_000))
}

function computePhiDaysRemaining(safeHarvestDate?: string | null): number {
  if (!safeHarvestDate) return 0
  const safeMs = new Date(safeHarvestDate).getTime()
  if (Number.isNaN(safeMs)) return 0
  const diffMs = safeMs - Date.now()
  return diffMs > 0 ? Math.ceil(diffMs / 86_400_000) : 0
}

function extractImageUrlsFromMetadataJson(raw?: string | null): readonly string[] {
  if (!raw?.trim()) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const obj = parsed as Record<string, unknown>
      if (Array.isArray(obj.imageUrls)) {
        const list = obj.imageUrls
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim())
        if (list.length > 0) return list
      }
      if (typeof obj.imageUrl === 'string' && obj.imageUrl.trim()) {
        return [obj.imageUrl.trim()]
      }
    }
    return []
  } catch {
    return []
  }
}

function parseMetadataJson(raw?: string | null): readonly CoopProductMetadataEntry[] {
  if (!raw?.trim()) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return Object.entries(parsed as Record<string, unknown>)
        .filter(
          ([key, value]) =>
            key !== 'imageUrl' &&
            key !== 'imageUrls' &&
            value !== null &&
            value !== undefined &&
            String(value).trim() !== '',
        )
        .map(([key, value]) => ({ key, value: String(value) }))
    }
    return []
  } catch {
    return []
  }
}

function serializeMetadataJson(
  entries: readonly CoopProductMetadataEntry[],
  imageUrls?: readonly string[],
): string | null {
  const cleaned = entries.filter((row) => row.key.trim() && row.value.trim())
  const validUrls = (imageUrls ?? [])
    .map((url) => url.trim())
    .filter((url) => url.startsWith('data:image/') || /^https?:\/\//i.test(url))
  if (cleaned.length === 0 && validUrls.length === 0) return null
  const record: Record<string, unknown> = {}
  for (const row of cleaned) {
    record[row.key.trim()] = row.value.trim()
  }
  if (validUrls.length > 0) {
    record.imageUrl = validUrls[0]
    record.imageUrls = validUrls
  }
  return JSON.stringify(record)
}

function resolveProductImageSlotWithCustom(
  name: string,
  id: string,
  metadataJson?: string | null,
) {
  const urls = extractImageUrlsFromMetadataJson(metadataJson)
  if (urls[0]) {
    return {
      key: `custom-${id}`,
      label: `Ảnh ${name}`,
      ratioHint: '1:1',
      src: urls[0],
    }
  }
  return resolveCardImageSlot(name, id)
}

function compressImageFileToDataUrl(file: File, maxDimension = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Tệp không phải hình ảnh hợp lệ.'))
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height))
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(String(reader.result ?? ''))
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.src = String(reader.result ?? '')
    }
    reader.readAsDataURL(file)
  })
}

function pickPrimaryCooperative(coops: readonly CooperativeApiDto[]): CooperativeApiDto | undefined {
  return (
    coops.find((c) => c.name.toLowerCase().includes('xoài cao lãnh')) ??
    coops.find((c) => c.status === 'Approved') ??
    coops[0]
  )
}

function mapActivityLabel(activityType: string): string {
  const found = COOP_LOG_ACTIVITY_OPTIONS.find((opt) => opt.value === activityType)
  return found ? found.label.split(' (')[0] : activityType
}

function mapLogApiToEntry(log: FarmingLogApiDto): CoopFarmingLogEntry {
  const validActivity = (
    COOP_LOG_ACTIVITY_OPTIONS.some((opt) => opt.value === log.activityType)
      ? log.activityType
      : 'Inspection'
  ) as CoopLogActivityType
  return {
    id: log.id,
    sequenceNo: log.sequenceNo,
    activityType: validActivity,
    activityLabel: mapActivityLabel(log.activityType),
    materialName: log.materialName?.trim() || 'Canh tác tiêu chuẩn',
    quarantineDays: log.quarantineDays,
    occurredAt: formatApiDateTime(log.occurredAt),
    note: log.description,
    isLocked: log.isLocked,
  }
}

function mapCertificationApiToRecord(
  cert: CooperativeCertificationApiDto,
  certLookup: Map<number, CertificationApiDto>,
  coopNameMap: Map<string, string>,
): CoopCertificationRecord {
  const catalogCert = certLookup.get(cert.certificationId)
  const typeLabel = catalogCert
    ? normalizeCertificationLabel(catalogCert.name)
    : `Chứng nhận #${cert.certificationId}`
  const daysRemaining = computeDaysRemaining(cert.expiryDate)
  let status: CoopVerificationStatus
  if (cert.status === 'Approved') {
    status = daysRemaining <= 30 ? 'ExpiringSoon' : 'Approved'
  } else if (cert.status === 'Rejected') {
    status = 'Rejected'
  } else if (cert.status === 'Expired') {
    status = 'Expired'
  } else {
    status = 'Pending'
  }

  return {
    id: cert.id,
    cooperativeId: cert.cooperativeId,
    cooperativeName: coopNameMap.get(cert.cooperativeId),
    certificationId: cert.certificationId,
    type: typeLabel,
    code: cert.certificateNumber,
    issuedAt: formatApiDate(cert.issuedDate),
    expiresAt: formatApiDate(cert.expiryDate),
    daysRemaining,
    evidenceUrl: cert.evidenceUrl,
    status,
    rejectionReason: cert.rejectionReason ?? undefined,
  }
}

function mapBatchApiToRecord(
  batch: HarvestBatchApiDto,
  productNameMap: Map<string, string>,
  coopNameMap: Map<string, string>,
  logs: readonly CoopFarmingLogEntry[],
  qrOverride?: { readonly signedPayload: string; readonly issuedAt: string },
): CoopBatchRecord {
  const validStatus: CoopBatchStatus =
    batch.status === 'Growing' ||
    batch.status === 'Harvested' ||
    batch.status === 'SoldOut' ||
    batch.status === 'Expired' ||
    batch.status === 'Recall'
      ? batch.status
      : 'Growing'

  // Compute safeHarvestDate & PHI from logs if backend hasn't harvested yet
  let effectiveSafeIso = batch.safeHarvestDate ?? null
  if (!effectiveSafeIso && logs.length > 0) {
    // Batch DTO safeHarvestDate is set on Harvest; while Growing, approximate from latest safeDate if known
    effectiveSafeIso = null
  }
  const phiDaysRemaining =
    validStatus === 'Growing' ? computePhiDaysRemaining(effectiveSafeIso) : 0

  return {
    id: batch.id,
    cooperativeId: batch.cooperativeId,
    batchCode: batch.batchCode,
    productId: batch.productId,
    productName: productNameMap.get(batch.productId) ?? `Sản phẩm #${batch.productId.slice(0, 6)}`,
    parcelLabel: coopNameMap.get(batch.cooperativeId) ?? 'Vùng trồng HTX',
    status: validStatus,
    plantedAt: formatApiDate(batch.plantingDate),
    safeHarvestDate: effectiveSafeIso ? formatApiDate(effectiveSafeIso) : formatApiDate(batch.plantingDate),
    phiDaysRemaining,
    harvestDate: batch.harvestedAt ? formatApiDate(batch.harvestedAt) : undefined,
    expiryDate: batch.expiryDate ? formatApiDate(batch.expiryDate) : undefined,
    unitPrice: batch.unitPrice > 0 ? batch.unitPrice : undefined,
    initialQuantityKg: batch.initialQuantity,
    availableQuantityKg: batch.availableQuantity,
    qrIssuedAt: qrOverride
      ? formatApiDateTime(qrOverride.issuedAt)
      : batch.harvestedAt
        ? formatApiDateTime(batch.harvestedAt)
        : undefined,
    qrSignedPayload: qrOverride?.signedPayload,
    recallReason: batch.recallReason ?? undefined,
    scanCount: 0,
    logs,
  }
}

function mapOrderApiToRecord(
  order: OrderApiDto,
  productMap: Map<string, CoopProductApiDto>,
  batchCodeMap: Map<string, string>,
  provinceNameMap: Map<number, string>,
): CoopOrderRecord {
  const validStatus: CoopOrderStatus =
    order.status === 'Pending' ||
    order.status === 'Confirmed' ||
    order.status === 'Packing' ||
    order.status === 'Shipping' ||
    order.status === 'Completed' ||
    order.status === 'Cancelled'
      ? order.status
      : 'Pending'

  const provinceName = provinceNameMap.get(order.shippingProvinceId) ?? `Tỉnh #${order.shippingProvinceId}`

  return {
    id: order.id,
    orderCode: order.orderCode,
    customerName: `Khách hàng #${order.customerId.slice(0, 8).toUpperCase()}`,
    customerPhone: 'Liên hệ qua đơn hàng',
    destinationLabel: `${order.shippingAddress}, ${provinceName}`,
    createdAt: formatApiDateTime(order.createdAt),
    status: validStatus,
    totalText: formatVnd(order.totalAmount),
    items: order.items.map((item) => {
      const prod = productMap.get(item.productId)
      const unitLabel = prod?.unit ?? 'đv'
      return {
        productName: prod?.name ?? `Nông sản #${item.productId.slice(0, 6)}`,
        batchCode: batchCodeMap.get(item.batchId) ?? item.batchId.slice(0, 8).toUpperCase(),
        quantityText: `${item.quantity} ${unitLabel}`,
        lineTotalText: formatVnd(item.lineTotal),
      }
    }),
  }
}

function useTransientToast() {
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setToastMessage(null), 3600)
  }, [])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  return { toastMessage, showToast }
}

// ============================================================================
// 0. Shell Summary Hook (live organization name + pending orders badge)
// ============================================================================

export function useCoopShellSummary() {
  const [organizationName, setOrganizationName] = useState<string>('Cổng Hợp tác xã AgriTrace')
  const [pendingOrderCount, setPendingOrderCount] = useState<number>(0)

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const [coops, provinces, orders] = await Promise.all([
          getMyCooperativesApi(controller.signal),
          getProvincesApi(undefined, controller.signal),
          getCooperativeOrdersApi(controller.signal),
        ])
        if (controller.signal.aborted) return
        const primary = pickPrimaryCooperative(coops)
        if (primary) {
          const province = provinces.find((p) => p.id === primary.provinceId)?.name
          setOrganizationName(province ? `${primary.name} · ${province}` : primary.name)
        }
        const actionable = orders.filter(
          (o) => o.status === 'Pending' || o.status === 'Confirmed',
        ).length
        setPendingOrderCount(actionable)
      } catch {
        // Keep graceful fallback labels when shell summary fails
      }
    })()
    return () => controller.abort()
  }, [])

  return { organizationName, pendingOrderCount }
}

// ============================================================================
// 1. Overview Hook (/cooperative)
// ============================================================================

export function useCoopOverview() {
  const [reloadToken, setReloadToken] = useState(0)
  const [loadedToken, setLoadedToken] = useState(-1)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [cooperatives, setCooperatives] = useState<readonly CooperativeApiDto[]>([])
  const [certifications, setCertifications] = useState<readonly CoopCertificationRecord[]>([])
  const [batches, setBatches] = useState<readonly CoopBatchRecord[]>([])
  const [orders, setOrders] = useState<readonly OrderApiDto[]>([])

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const [coopsRes, myCertsRes, certCatalogRes, productsRes, batchesRes, ordersRes] =
          await Promise.all([
            getMyCooperativesApi(controller.signal),
            getMyCertificationsApi(controller.signal),
            getCertificationsApi(controller.signal),
            getMyProductsApi(controller.signal),
            getMyBatchesApi(controller.signal),
            getCooperativeOrdersApi(controller.signal),
          ])
        if (controller.signal.aborted) return

        const certLookup = new Map(certCatalogRes.map((c) => [c.id, c]))
        const coopNameMap = new Map(coopsRes.map((c) => [c.id, c.name]))
        const productNameMap = new Map(productsRes.map((p) => [p.id, p.name]))

        setCooperatives(coopsRes)
        setCertifications(
          myCertsRes.map((c) => mapCertificationApiToRecord(c, certLookup, coopNameMap)),
        )
        setBatches(
          batchesRes.map((b) => mapBatchApiToRecord(b, productNameMap, coopNameMap, [])),
        )
        setOrders(ordersRes)
        setErrorMessage(null)
        setLoadedToken(reloadToken)
      } catch (err) {
        if (isAbortError(err)) return
        setErrorMessage(extractErrorMessage(err, 'Không thể tải dữ liệu tổng quan Hợp tác xã.'))
        setLoadedToken(reloadToken)
      }
    })()

    return () => controller.abort()
  }, [reloadToken])

  const reload = useCallback(() => setReloadToken((n) => n + 1), [])

  const activeSellingBatchesCount = useMemo(
    () => batches.filter((b) => b.status === 'Harvested').length,
    [batches],
  )
  const growingBatchesCount = useMemo(
    () => batches.filter((b) => b.status === 'Growing').length,
    [batches],
  )
  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'Pending' || o.status === 'Confirmed').length,
    [orders],
  )
  const completedRevenueVnd = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'Completed')
        .reduce((sum, o) => sum + o.subtotalAmount, 0),
    [orders],
  )
  const totalRevenueVnd = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((sum, o) => sum + o.subtotalAmount, 0),
    [orders],
  )

  return {
    isLoading: loadedToken !== reloadToken,
    errorMessage,
    cooperatives,
    certifications,
    batches,
    orders,
    activeSellingBatchesCount,
    growingBatchesCount,
    pendingOrdersCount,
    totalOrdersCount: orders.length,
    completedRevenueVnd,
    totalRevenueVnd,
    reload,
  }
}

// ============================================================================
// 2. Profile & Certifications Hook (/cooperative/profile)
// ============================================================================

export function useCoopProfile() {
  const [reloadToken, setReloadToken] = useState(0)
  const [loadedToken, setLoadedToken] = useState(-1)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false)
  const [isRegisteringNewCoop, setIsRegisteringNewCoop] = useState(false)
  const [isSubmittingCert, setIsSubmittingCert] = useState(false)

  const [cooperatives, setCooperatives] = useState<readonly CooperativeApiDto[]>([])
  const [selectedCoopId, setSelectedCoopId] = useState<string>('')
  const [provinces, setProvinces] = useState<readonly ProvinceApiDto[]>([])
  const [certCatalog, setCertCatalog] = useState<readonly CertificationApiDto[]>([])
  const [rawCertifications, setRawCertifications] = useState<readonly CooperativeCertificationApiDto[]>([])

  // Inline existing cooperative edit draft
  const [coopName, setCoopName] = useState('')
  const [coopTaxCode, setCoopTaxCode] = useState('')
  const [coopProvinceId, setCoopProvinceId] = useState<number>(52) // Đồng Tháp default
  const [coopAddress, setCoopAddress] = useState('')

  // Register new cooperative modal draft
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false)
  const [newCoopName, setNewCoopName] = useState('')
  const [newCoopTaxCode, setNewCoopTaxCode] = useState('')
  const [newCoopProvinceId, setNewCoopProvinceId] = useState<number>(52)
  const [newCoopAddress, setNewCoopAddress] = useState('')

  // Submit certification form draft
  const [certTypeId, setCertTypeId] = useState<number>(5) // GlobalGAP
  const [certCode, setCertCode] = useState('')
  const [certIssuedAt, setCertIssuedAt] = useState(getTodayIso())
  const [certExpiresAt, setCertExpiresAt] = useState(addDaysIso(365 * 2))
  const [certEvidenceUrl, setCertEvidenceUrl] = useState('')

  const { toastMessage, showToast } = useTransientToast()

  const applyCoopToForm = useCallback((coop: CooperativeApiDto) => {
    setSelectedCoopId(coop.id)
    setCoopName(coop.name)
    setCoopTaxCode(coop.taxCode)
    setCoopProvinceId(coop.provinceId)
    setCoopAddress(coop.address)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const [coopsRes, certsRes, provincesRes, certCatalogRes] = await Promise.all([
          getMyCooperativesApi(controller.signal),
          getMyCertificationsApi(controller.signal),
          getProvincesApi(undefined, controller.signal),
          getCertificationsApi(controller.signal),
        ])
        if (controller.signal.aborted) return

        setCooperatives(coopsRes)
        setRawCertifications(certsRes)
        setProvinces(provincesRes)
        setCertCatalog(certCatalogRes)

        if (coopsRes.length > 0) {
          const target =
            coopsRes.find((c) => c.id === selectedCoopId) ?? pickPrimaryCooperative(coopsRes) ?? coopsRes[0]
          setSelectedCoopId(target.id)
          setCoopName(target.name)
          setCoopTaxCode(target.taxCode)
          setCoopProvinceId(target.provinceId)
          setCoopAddress(target.address)
        } else {
          setSelectedCoopId('')
        }

        setErrorMessage(null)
        setLoadedToken(reloadToken)
      } catch (err) {
        if (isAbortError(err)) return
        setErrorMessage(extractErrorMessage(err, 'Không thể tải hồ sơ Hợp tác xã & chứng nhận.'))
        setLoadedToken(reloadToken)
      }
    })()

    return () => controller.abort()
  }, [reloadToken]) // eslint-disable-line react-hooks/exhaustive-deps

  const reload = useCallback(() => setReloadToken((n) => n + 1), [])

  const selectedCoop = useMemo(
    () => cooperatives.find((c) => c.id === selectedCoopId) ?? null,
    [cooperatives, selectedCoopId],
  )

  const handleSelectCoop = useCallback(
    (coopId: string) => {
      const target = cooperatives.find((c) => c.id === coopId)
      if (target) applyCoopToForm(target)
    },
    [applyCoopToForm, cooperatives],
  )

  const openRegisterModal = useCallback(() => {
    setNewCoopName('')
    setNewCoopTaxCode('')
    setNewCoopProvinceId(52)
    setNewCoopAddress('')
    setIsRegisterModalOpen(true)
  }, [])

  const closeRegisterModal = useCallback(() => {
    setIsRegisterModalOpen(false)
  }, [])

  const certifications = useMemo<readonly CoopCertificationRecord[]>(() => {
    const certLookup = new Map(certCatalog.map((c) => [c.id, c]))
    const coopNameMap = new Map(cooperatives.map((c) => [c.id, c.name]))
    const filtered = selectedCoopId
      ? rawCertifications.filter((c) => c.cooperativeId === selectedCoopId)
      : rawCertifications
    return filtered.map((c) => mapCertificationApiToRecord(c, certLookup, coopNameMap))
  }, [certCatalog, cooperatives, rawCertifications, selectedCoopId])

  const handleSaveProfile = useCallback(async () => {
    if (!selectedCoopId) {
      openRegisterModal()
      return
    }
    if (!coopName.trim() || !coopAddress.trim()) {
      showToast('Vui lòng nhập đầy đủ Tên Hợp tác xã và Địa chỉ vùng trồng.')
      return
    }
    setIsSubmittingProfile(true)
    try {
      const updated = await updateCooperativeApi(selectedCoopId, {
        provinceId: coopProvinceId,
        name: coopName.trim(),
        address: coopAddress.trim(),
      })
      setCooperatives((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
      applyCoopToForm(updated)
      showToast(`Đã cập nhật hồ sơ "${updated.name}" thành công!`)
    } catch (err) {
      showToast(extractErrorMessage(err, 'Không thể lưu hồ sơ Hợp tác xã.'))
    } finally {
      setIsSubmittingProfile(false)
    }
  }, [
    applyCoopToForm,
    coopAddress,
    coopName,
    coopProvinceId,
    openRegisterModal,
    selectedCoopId,
    showToast,
  ])

  const handleRegisterNewCoop = useCallback(async () => {
    if (!newCoopName.trim() || !newCoopTaxCode.trim() || !newCoopAddress.trim()) {
      showToast('Vui lòng nhập đầy đủ Tên Hợp tác xã, Mã số thuế (MST) và Địa chỉ vùng trồng.')
      return
    }
    setIsRegisteringNewCoop(true)
    try {
      const created = await registerCooperativeApi({
        provinceId: newCoopProvinceId,
        name: newCoopName.trim(),
        taxCode: newCoopTaxCode.trim(),
        address: newCoopAddress.trim(),
      })
      setCooperatives((prev) => [created, ...prev])
      applyCoopToForm(created)
      setIsRegisterModalOpen(false)
      showToast(`Đã đăng ký hồ sơ "${created.name}" — đang chờ Staff thẩm định!`)
    } catch (err) {
      showToast(extractErrorMessage(err, 'Không thể đăng ký Hợp tác xã mới.'))
    } finally {
      setIsRegisteringNewCoop(false)
    }
  }, [
    applyCoopToForm,
    newCoopAddress,
    newCoopName,
    newCoopProvinceId,
    newCoopTaxCode,
    showToast,
  ])

  const handleSubmitCertification = useCallback(async () => {
    if (!selectedCoopId) {
      showToast('Vui lòng đăng ký hồ sơ Hợp tác xã trước khi nộp chứng nhận.')
      return
    }
    if (!certCode.trim() || !certIssuedAt.trim() || !certExpiresAt.trim() || !certEvidenceUrl.trim()) {
      showToast('Vui lòng điền đầy đủ Số hiệu, Ngày cấp, Ngày hết hạn và Link minh chứng.')
      return
    }
    setIsSubmittingCert(true)
    try {
      const created = await submitCertificationApi(selectedCoopId, {
        certificationId: certTypeId,
        certificateNumber: certCode.trim().toUpperCase(),
        issuedDate: normalizeToIsoDate(certIssuedAt),
        expiryDate: normalizeToIsoDate(certExpiresAt),
        evidenceUrl: certEvidenceUrl.trim(),
      })
      setRawCertifications((prev) => [created, ...prev])
      setCertCode('')
      setCertEvidenceUrl('')
      showToast(`Đã nộp chứng nhận ${created.certificateNumber} — chuyển sang hàng đợi thẩm định!`)
    } catch (err) {
      showToast(extractErrorMessage(err, 'Không thể nộp hồ sơ chứng nhận.'))
    } finally {
      setIsSubmittingCert(false)
    }
  }, [
    certCode,
    certEvidenceUrl,
    certExpiresAt,
    certIssuedAt,
    certTypeId,
    selectedCoopId,
    showToast,
  ])

  return {
    isLoading: loadedToken !== reloadToken,
    errorMessage,
    isSubmittingProfile,
    isRegisteringNewCoop,
    isSubmittingCert,
    cooperatives,
    selectedCoop,
    selectedCoopId,
    isRegisterModalOpen,
    provinces,
    certCatalog: certCatalog.map((c) => ({
      ...c,
      name: normalizeCertificationLabel(c.name),
    })),
    coopName,
    coopTaxCode,
    coopProvinceId,
    coopAddress,
    newCoopName,
    newCoopTaxCode,
    newCoopProvinceId,
    newCoopAddress,
    certifications,
    certTypeId,
    certCode,
    certIssuedAt,
    certExpiresAt,
    certEvidenceUrl,
    toastMessage,
    setCoopName,
    setCoopTaxCode,
    setCoopProvinceId,
    setCoopAddress,
    setNewCoopName,
    setNewCoopTaxCode,
    setNewCoopProvinceId,
    setNewCoopAddress,
    setCertTypeId,
    setCertCode,
    setCertIssuedAt,
    setCertExpiresAt,
    setCertEvidenceUrl,
    handleSelectCoop,
    openRegisterModal,
    closeRegisterModal,
    handleSaveProfile,
    handleRegisterNewCoop,
    handleSubmitCertification,
    reload,
  }
}

// ============================================================================
// 3. Products Hook (/cooperative/products)
// ============================================================================

export interface ProductDraft {
  readonly id?: string
  readonly cooperativeId: string
  readonly category: string
  readonly name: string
  readonly unitLabel: string
  readonly unitPrice: string
  readonly description: string
  readonly imageUrls: readonly string[]
  readonly metadata: readonly CoopProductMetadataEntry[]
}

export function useCoopProducts() {
  const [reloadToken, setReloadToken] = useState(0)
  const [loadedToken, setLoadedToken] = useState(-1)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const [cooperatives, setCooperatives] = useState<readonly CooperativeApiDto[]>([])
  const [products, setProducts] = useState<readonly CoopProductItem[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [modalDraft, setModalDraft] = useState<ProductDraft | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const { toastMessage, showToast } = useTransientToast()

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const [coopsRes, productsRes, batchesRes] = await Promise.all([
          getMyCooperativesApi(controller.signal),
          getMyProductsApi(controller.signal),
          getMyBatchesApi(controller.signal),
        ])
        if (controller.signal.aborted) return

        const coopNameMap = new Map(coopsRes.map((c) => [c.id, c.name]))
        const batchStatsByProduct = new Map<string, { count: number; stock: number }>()
        for (const batch of batchesRes) {
          const prev = batchStatsByProduct.get(batch.productId) ?? { count: 0, stock: 0 }
          batchStatsByProduct.set(batch.productId, {
            count: prev.count + (batch.status === 'Harvested' ? 1 : 0),
            stock: prev.stock + (batch.status === 'Harvested' ? batch.availableQuantity : 0),
          })
        }

        setCooperatives(coopsRes)
        setProducts(
          productsRes.map((p, idx) => {
            const stats = batchStatsByProduct.get(p.id) ?? { count: 0, stock: 0 }
            return {
              id: p.id,
              cooperativeId: p.cooperativeId,
              cooperativeName: coopNameMap.get(p.cooperativeId),
              sku: `SP-${String(idx + 1).padStart(3, '0')}`,
              category: p.category,
              name: p.name,
              unitLabel: p.unit,
              unitPrice: p.basePrice,
              activeBatchCount: stats.count,
              totalStockKg: stats.stock,
              isActive: p.isActive,
              description: p.description,
              metadata: parseMetadataJson(p.metadataJson),
              imageSlot: resolveProductImageSlotWithCustom(p.name, p.id, p.metadataJson),
              galleryUrls: extractImageUrlsFromMetadataJson(p.metadataJson),
            }
          }),
        )
        setErrorMessage(null)
        setLoadedToken(reloadToken)
      } catch (err) {
        if (isAbortError(err)) return
        setErrorMessage(extractErrorMessage(err, 'Không thể tải danh mục sản phẩm Hợp tác xã.'))
        setLoadedToken(reloadToken)
      }
    })()

    return () => controller.abort()
  }, [reloadToken])

  const reload = useCallback(() => setReloadToken((n) => n + 1), [])

  const approvedCooperatives = useMemo(
    () => cooperatives.filter((c) => c.status === 'Approved'),
    [cooperatives],
  )

  const filteredProducts = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase()
    if (!keyword) return products
    return products.filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        item.category.toLowerCase().includes(keyword) ||
        item.sku.toLowerCase().includes(keyword) ||
        (item.cooperativeName?.toLowerCase().includes(keyword) ?? false),
    )
  }, [products, searchQuery])

  const openCreateModal = useCallback(() => {
    const defaultCoop = pickPrimaryCooperative(approvedCooperatives) ?? cooperatives[0]
    if (!defaultCoop) {
      showToast('Bạn cần đăng ký & được duyệt Hợp tác xã trước khi tạo sản phẩm.')
      return
    }
    setImageError(null)
    setModalDraft({
      cooperativeId: defaultCoop.id,
      category: 'Trái cây',
      name: '',
      unitLabel: 'kg',
      unitPrice: '85000',
      description: '',
      imageUrls: [],
      metadata: [
        { key: 'Xuất xứ', value: 'Việt Nam' },
        { key: 'Bảo quản', value: '' },
      ],
    })
  }, [approvedCooperatives, cooperatives, showToast])

  const openEditModal = useCallback((product: CoopProductItem) => {
    setImageError(null)
    const existingImages =
      product.galleryUrls && product.galleryUrls.length > 0
        ? product.galleryUrls
        : product.imageSlot.src
          ? [product.imageSlot.src]
          : []
    setModalDraft({
      id: product.id,
      cooperativeId: product.cooperativeId ?? '',
      category: product.category,
      name: product.name,
      unitLabel: product.unitLabel,
      unitPrice: String(product.unitPrice),
      description: product.description,
      imageUrls: existingImages,
      metadata: product.metadata.length > 0 ? product.metadata : [{ key: '', value: '' }],
    })
  }, [])

  const closeModal = useCallback(() => {
    setImageError(null)
    setModalDraft(null)
  }, [])

  const updateDraftField = useCallback(
    <K extends keyof ProductDraft>(field: K, value: ProductDraft[K]) => {
      if (field === 'imageUrls') setImageError(null)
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

  const handleUploadProductImages = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return
      const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
      const validFiles: File[] = []
      let hasInvalidFormat = false
      let hasOversize = false

      for (const file of Array.from(files)) {
        const hasAllowedExtension = /\.(jpe?g|png|webp)$/i.test(file.name)
        if (!allowedMimeTypes.has(file.type) || !hasAllowedExtension) {
          hasInvalidFormat = true
          continue
        }
        if (file.size > 10 * 1024 * 1024) {
          hasOversize = true
          continue
        }
        validFiles.push(file)
      }

      if (hasInvalidFormat) {
        setImageError('Chỉ hỗ trợ định dạng JPG, PNG, WebP')
      } else if (hasOversize) {
        setImageError('Kích thước ảnh tối đa 10 MB')
      } else {
        setImageError(null)
      }

      if (validFiles.length === 0) return

      try {
        const compressed = await Promise.all(
          validFiles.map((file) => compressImageFileToDataUrl(file)),
        )
        setModalDraft((current) => {
          if (!current) return null
          const nextUrls = [...current.imageUrls, ...compressed].slice(0, 8)
          return { ...current, imageUrls: nextUrls }
        })
        showToast(
          compressed.length > 1
            ? `Đã thêm ${compressed.length} ảnh sản phẩm.`
            : 'Đã thêm ảnh sản phẩm.',
        )
      } catch (err) {
        setImageError(extractErrorMessage(err, 'Chỉ hỗ trợ định dạng JPG, PNG, WebP'))
      }
    },
    [showToast],
  )

  const handleAddProductImageUrl = useCallback((rawUrl: string) => {
    const trimmed = rawUrl.trim()
    if (!trimmed) return false
    if (!/^https?:\/\//i.test(trimmed)) {
      setImageError('Đường dẫn ảnh phải bắt đầu bằng http:// hoặc https://')
      return false
    }
    setImageError(null)
    setModalDraft((current) => {
      if (!current) return null
      if (current.imageUrls.includes(trimmed)) return current
      return { ...current, imageUrls: [...current.imageUrls, trimmed].slice(0, 8) }
    })
    return true
  }, [])

  const handleRemoveProductImage = useCallback((index: number) => {
    setModalDraft((current) => {
      if (!current) return null
      return {
        ...current,
        imageUrls: current.imageUrls.filter((_, idx) => idx !== index),
      }
    })
  }, [])

  const handleSaveProduct = useCallback(async () => {
    if (!modalDraft) return
    const parsedPrice = Number(modalDraft.unitPrice)
    if (!modalDraft.name.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      showToast('Vui lòng nhập tên sản phẩm và đơn giá hợp lệ.')
      return
    }

    const metadataJson = serializeMetadataJson(modalDraft.metadata, modalDraft.imageUrls)
    setIsSaving(true)
    try {
      if (modalDraft.id) {
        const updated = await updateProductApi(modalDraft.id, {
          name: modalDraft.name.trim(),
          description: modalDraft.description.trim() || `Đặc sản nông sản đạt chuẩn`,
          basePrice: parsedPrice,
          metadataJson,
        })
        setProducts((prev) =>
          prev.map((item) =>
            item.id === updated.id
              ? {
                  ...item,
                  name: updated.name,
                  description: updated.description,
                  unitPrice: updated.basePrice,
                  metadata: parseMetadataJson(updated.metadataJson),
                  imageSlot: resolveProductImageSlotWithCustom(
                    updated.name,
                    updated.id,
                    updated.metadataJson,
                  ),
                  galleryUrls: extractImageUrlsFromMetadataJson(updated.metadataJson),
                }
              : item,
          ),
        )
        showToast(`Đã cập nhật sản phẩm "${updated.name}"!`)
      } else {
        const created = await createProductApi({
          cooperativeId: modalDraft.cooperativeId,
          category: modalDraft.category.trim() || 'Trái cây',
          name: modalDraft.name.trim(),
          description: modalDraft.description.trim() || `Đặc sản đạt chuẩn vùng miền`,
          unit: modalDraft.unitLabel.trim() || 'kg',
          basePrice: parsedPrice,
          metadataJson,
        })
        const coopName = cooperatives.find((c) => c.id === created.cooperativeId)?.name
        const mapped: CoopProductItem = {
          id: created.id,
          cooperativeId: created.cooperativeId,
          cooperativeName: coopName,
          sku: `SP-${String(products.length + 1).padStart(3, '0')}`,
          category: created.category,
          name: created.name,
          unitLabel: created.unit,
          unitPrice: created.basePrice,
          activeBatchCount: 0,
          totalStockKg: 0,
          isActive: created.isActive,
          description: created.description,
          metadata: parseMetadataJson(created.metadataJson),
          imageSlot: resolveProductImageSlotWithCustom(
            created.name,
            created.id,
            created.metadataJson,
          ),
          galleryUrls: extractImageUrlsFromMetadataJson(created.metadataJson),
        }
        setProducts((prev) => [mapped, ...prev])
        showToast(`Đã tạo mới sản phẩm "${created.name}" thành công!`)
      }
      setModalDraft(null)
    } catch (err) {
      showToast(extractErrorMessage(err, 'Không thể lưu sản phẩm.'))
    } finally {
      setIsSaving(false)
    }
  }, [cooperatives, modalDraft, products.length, showToast])

  return {
    isLoading: loadedToken !== reloadToken,
    errorMessage,
    isSaving,
    cooperatives: approvedCooperatives.length > 0 ? approvedCooperatives : cooperatives,
    products: filteredProducts,
    totalCount: products.length,
    searchQuery,
    modalDraft,
    imageError,
    toastMessage,
    setSearchQuery,
    openCreateModal,
    openEditModal,
    closeModal,
    updateDraftField,
    updateMetadataRow,
    addMetadataRow,
    removeMetadataRow,
    handleUploadProductImages,
    handleAddProductImageUrl,
    handleRemoveProductImage,
    handleSaveProduct,
    reload,
  }
}

// ============================================================================
// 4. Batches, Farming Logs & QR Hook (/cooperative/batches)
// ============================================================================

export function useCoopBatches() {
  const [reloadToken, setReloadToken] = useState(0)
  const [loadedToken, setLoadedToken] = useState(-1)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)

  const [products, setProducts] = useState<readonly CoopProductApiDto[]>([])
  const [rawBatches, setRawBatches] = useState<readonly HarvestBatchApiDto[]>([])
  const [coopNameMap, setCoopNameMap] = useState<Map<string, string>>(() => new Map())
  const [logsByBatchId, setLogsByBatchId] = useState<Record<string, readonly FarmingLogApiDto[]>>({})
  const [loadedLogBatchId, setLoadedLogBatchId] = useState<string | null>(null)
  const [qrOverrideByBatchId, setQrOverrideByBatchId] = useState<
    Record<string, { readonly signedPayload: string; readonly issuedAt: string }>
  >({})

  const [selectedBatchId, setSelectedBatchId] = useState<string>('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isHarvestModalOpen, setIsHarvestModalOpen] = useState(false)
  const [isQrModalOpen, setIsQrModalOpen] = useState(false)

  // New batch form state (CreateBatchRequest)
  const [newBatchProductId, setNewBatchProductId] = useState('')
  const [newBatchCode, setNewBatchCode] = useState('')
  const [newBatchPlantingDate, setNewBatchPlantingDate] = useState(getTodayIso())
  const [newBatchParcel, setNewBatchParcel] = useState('')

  // New log form state (CreateFarmingLogRequest)
  const [logActivityType, setLogActivityType] = useState<CoopLogActivityType>('Fertilizing')
  const [logMaterial, setLogMaterial] = useState('')
  const [logQuarantineDays, setLogQuarantineDays] = useState('0')
  const [logNote, setLogNote] = useState('')

  // Edit unlocked draft log state (UpdateFarmingLogRequest)
  const [editingLogId, setEditingLogId] = useState<string | null>(null)
  const [editLogMaterial, setEditLogMaterial] = useState('')
  const [editLogQuarantineDays, setEditLogQuarantineDays] = useState('0')
  const [editLogNote, setEditLogNote] = useState('')

  // Harvest modal state (HarvestBatchRequest)
  const [harvestActualQty, setHarvestActualQty] = useState('150')
  const [harvestUnitPrice, setHarvestUnitPrice] = useState('75000')
  const [harvestExpiryDate, setHarvestExpiryDate] = useState(addDaysIso(30))

  const { toastMessage, showToast } = useTransientToast()

  // Initial load of batches, products, coops
  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const [coopsRes, productsRes, batchesRes] = await Promise.all([
          getMyCooperativesApi(controller.signal),
          getMyProductsApi(controller.signal),
          getMyBatchesApi(controller.signal),
        ])
        if (controller.signal.aborted) return

        setCoopNameMap(new Map(coopsRes.map((c) => [c.id, c.name])))
        setProducts(productsRes)
        setRawBatches(batchesRes)
        if (productsRes.length > 0) {
          setNewBatchProductId((curr) => curr || productsRes[0].id)
        }
        if (batchesRes.length > 0) {
          setSelectedBatchId((curr) =>
            batchesRes.some((b) => b.id === curr) ? curr : batchesRes[0].id,
          )
        }
        setErrorMessage(null)
        setLoadedToken(reloadToken)
      } catch (err) {
        if (isAbortError(err)) return
        setErrorMessage(extractErrorMessage(err, 'Không thể tải danh sách lô canh tác.'))
        setLoadedToken(reloadToken)
      }
    })()

    return () => controller.abort()
  }, [reloadToken])

  // Load farming logs for currently selected batch
  useEffect(() => {
    if (!selectedBatchId) return
    const controller = new AbortController()
    void (async () => {
      try {
        const logs = await getBatchLogsApi(selectedBatchId, controller.signal)
        if (controller.signal.aborted) return
        setLogsByBatchId((prev) => ({ ...prev, [selectedBatchId]: logs }))
        setLoadedLogBatchId(selectedBatchId)
      } catch (err) {
        if (isAbortError(err)) return
        setLoadedLogBatchId(selectedBatchId)
        showToast(extractErrorMessage(err, 'Không thể tải nhật ký canh tác của lô.'))
      }
    })()
    return () => controller.abort()
  }, [selectedBatchId, showToast])

  const reload = useCallback(() => setReloadToken((n) => n + 1), [])

  const productNameMap = useMemo(
    () => new Map(products.map((p) => [p.id, p.name])),
    [products],
  )

  const batches = useMemo<readonly CoopBatchRecord[]>(() => {
    return rawBatches.map((batch) => {
      const apiLogs = logsByBatchId[batch.id] ?? []
      const mappedLogs = [...apiLogs]
        .sort((a, b) => b.sequenceNo - a.sequenceNo)
        .map(mapLogApiToEntry)

      // Derive live PHI safeDate from logs while batch is Growing
      let latestSafeIso = batch.safeHarvestDate ?? null
      if (batch.status === 'Growing' && apiLogs.length > 0) {
        let maxSafeMs = 0
        for (const l of apiLogs) {
          const ms = new Date(l.safeDate).getTime()
          if (!Number.isNaN(ms) && ms > maxSafeMs) {
            maxSafeMs = ms
            latestSafeIso = l.safeDate
          }
        }
      }

      const record = mapBatchApiToRecord(
        { ...batch, safeHarvestDate: latestSafeIso },
        productNameMap,
        coopNameMap,
        mappedLogs,
        qrOverrideByBatchId[batch.id],
      )
      return record
    })
  }, [coopNameMap, logsByBatchId, productNameMap, qrOverrideByBatchId, rawBatches])

  const selectedBatch = useMemo(
    () => batches.find((batch) => batch.id === selectedBatchId) ?? batches[0],
    [batches, selectedBatchId],
  )

  const isLoadingLogs = Boolean(selectedBatchId) && loadedLogBatchId !== selectedBatchId

  const handleCreateBatch = useCallback(async () => {
    const product = products.find((p) => p.id === newBatchProductId) ?? products[0]
    if (!product) {
      showToast('Bạn cần có ít nhất 1 sản phẩm trước khi khởi tạo lô canh tác.')
      return
    }
    const code =
      newBatchCode.trim().toUpperCase() ||
      `LOT-${Date.now().toString().slice(-5)}`

    setIsBusy(true)
    try {
      const created = await createBatchApi({
        productId: product.id,
        batchCode: code,
        plantingDate: normalizeToIsoDate(newBatchPlantingDate) || getTodayIso(),
        metadataJson: newBatchParcel.trim()
          ? JSON.stringify({ parcel: newBatchParcel.trim() })
          : null,
      })
      setRawBatches((prev) => [created, ...prev])
      setLogsByBatchId((prev) => ({ ...prev, [created.id]: [] }))
      setSelectedBatchId(created.id)
      setLoadedLogBatchId(created.id)
      setNewBatchCode('')
      setNewBatchParcel('')
      setIsCreateModalOpen(false)
      showToast(`Đã khởi tạo lô canh tác mới ${created.batchCode} (Growing)!`)
    } catch (err) {
      showToast(extractErrorMessage(err, 'Không thể tạo lô canh tác mới.'))
    } finally {
      setIsBusy(false)
    }
  }, [newBatchCode, newBatchParcel, newBatchPlantingDate, newBatchProductId, products, showToast])

  const handleAddLog = useCallback(async () => {
    if (!selectedBatch || selectedBatch.status !== 'Growing') return
    if (!logNote.trim() && !logMaterial.trim()) {
      showToast('Vui lòng nhập vật tư / chế phẩm hoặc ghi chú kỹ thuật.')
      return
    }
    const quarantine = Math.max(0, Number(logQuarantineDays) || 0)
    setIsBusy(true)
    try {
      const created = await addFarmingLogApi(selectedBatch.id, {
        activityType: LOG_ACTIVITY_ENUM_VALUE[logActivityType],
        description: logNote.trim() || `Thực hiện ${mapActivityLabel(logActivityType)}`,
        materialName: logMaterial.trim() || null,
        quarantineDays: quarantine,
        occurredAt: new Date().toISOString(),
      })
      setLogsByBatchId((prev) => ({
        ...prev,
        [selectedBatch.id]: [...(prev[selectedBatch.id] ?? []), created],
      }))
      setLogMaterial('')
      setLogQuarantineDays('0')
      setLogNote('')
      showToast(
        quarantine > 0
          ? `Đã ghi nhật ký #0${created.sequenceNo} — tự động cộng cách ly PHI ${quarantine} ngày!`
          : `Đã ghi bước nhật ký #0${created.sequenceNo} cho lô ${selectedBatch.batchCode}.`,
      )
    } catch (err) {
      showToast(extractErrorMessage(err, 'Không thể ghi nhật ký canh tác.'))
    } finally {
      setIsBusy(false)
    }
  }, [logActivityType, logMaterial, logNote, logQuarantineDays, selectedBatch, showToast])

  const handleLockLogs = useCallback(async () => {
    if (!selectedBatch) return
    const unlockedCount = selectedBatch.logs.filter((entry) => !entry.isLocked).length
    if (unlockedCount === 0) {
      showToast('Toàn bộ nhật ký của lô này đã được chốt khóa trước đó.')
      return
    }
    setIsBusy(true)
    try {
      const lockedLogs = await lockFarmingLogsApi(selectedBatch.id)
      setLogsByBatchId((prev) => ({ ...prev, [selectedBatch.id]: lockedLogs }))
      showToast(`Đã chốt khóa bất biến ${unlockedCount} bản ghi nhật ký của lô ${selectedBatch.batchCode}!`)
    } catch (err) {
      showToast(extractErrorMessage(err, 'Không thể chốt khóa nhật ký.'))
    } finally {
      setIsBusy(false)
    }
  }, [selectedBatch, showToast])

  const openEditLogModal = useCallback(
    (logId: string) => {
      if (!selectedBatch) return
      const target = selectedBatch.logs.find((entry) => entry.id === logId)
      if (!target || target.isLocked) {
        showToast('Bản ghi nhật ký đã chốt khóa bất biến, không thể chỉnh sửa!')
        return
      }
      setEditingLogId(target.id)
      setEditLogMaterial(target.materialName === 'Canh tác tiêu chuẩn' ? '' : target.materialName)
      setEditLogQuarantineDays(String(target.quarantineDays))
      setEditLogNote(target.note)
    },
    [selectedBatch, showToast],
  )

  const closeEditLogModal = useCallback(() => setEditingLogId(null), [])

  const handleSaveEditedLog = useCallback(async () => {
    if (!selectedBatch || !editingLogId) return
    if (!editLogNote.trim()) {
      showToast('Vui lòng nhập ghi chú / mô tả công đoạn canh tác.')
      return
    }
    const quarantine = Math.max(0, Number(editLogQuarantineDays) || 0)
    setIsBusy(true)
    try {
      const updated = await updateFarmingLogApi(selectedBatch.id, editingLogId, {
        description: editLogNote.trim(),
        materialName: editLogMaterial.trim() || null,
        quarantineDays: quarantine,
      })
      setLogsByBatchId((prev) => ({
        ...prev,
        [selectedBatch.id]: (prev[selectedBatch.id] ?? []).map((entry) =>
          entry.id === updated.id ? updated : entry,
        ),
      }))
      setEditingLogId(null)
      showToast('Đã cập nhật bản nháp nhật ký canh tác!')
    } catch (err) {
      showToast(extractErrorMessage(err, 'Không thể sửa nhật ký (chỉ được sửa bản ghi cuối cùng chưa khóa).'))
    } finally {
      setIsBusy(false)
    }
  }, [editLogMaterial, editLogNote, editLogQuarantineDays, editingLogId, selectedBatch, showToast])

  const handleHarvestBatch = useCallback(() => {
    if (!selectedBatch || selectedBatch.status !== 'Growing') return
    if (selectedBatch.logs.length === 0) {
      showToast('Cần ghi và chốt ít nhất 1 bước nhật ký canh tác trước khi thu hoạch.')
      return
    }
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
    const product = products.find((item) => item.id === selectedBatch.productId)
    setHarvestActualQty(String(selectedBatch.initialQuantityKg > 0 ? selectedBatch.initialQuantityKg : 150))
    setHarvestUnitPrice(String(product?.basePrice ?? 75000))
    setHarvestExpiryDate(addDaysIso(30))
    setIsHarvestModalOpen(true)
  }, [products, selectedBatch, showToast])

  const handleConfirmHarvest = useCallback(async () => {
    if (!selectedBatch || selectedBatch.status !== 'Growing') return
    const actualQty = Number(harvestActualQty)
    const unitPrice = Number(harvestUnitPrice)
    if (Number.isNaN(actualQty) || actualQty <= 0 || Number.isNaN(unitPrice) || unitPrice <= 0) {
      showToast('Vui lòng nhập sản lượng thực tế và đơn giá bán hợp lệ.')
      return
    }
    setIsBusy(true)
    try {
      const result = await harvestBatchApi(selectedBatch.id, {
        actualQuantity: actualQty,
        unitPrice,
        expiryDate: normalizeToIsoDate(harvestExpiryDate) || addDaysIso(30),
      })
      setRawBatches((prev) => prev.map((b) => (b.id === result.batch.id ? result.batch : b)))
      setQrOverrideByBatchId((prev) => ({
        ...prev,
        [result.batch.id]: {
          signedPayload: result.qrStamp.signedPayload,
          issuedAt: result.qrStamp.issuedAt,
        },
      }))
      setIsHarvestModalOpen(false)
      setIsQrModalOpen(true)
      showToast(`Đã thu hoạch ${actualQty} kg lô ${result.batch.batchCode} & phát hành tem QR!`)
    } catch (err) {
      showToast(extractErrorMessage(err, 'Không thể thu hoạch lô hàng.'))
    } finally {
      setIsBusy(false)
    }
  }, [harvestActualQty, harvestExpiryDate, harvestUnitPrice, selectedBatch, showToast])

  return {
    isLoading: loadedToken !== reloadToken,
    isLoadingLogs,
    isBusy,
    errorMessage,
    products,
    batches,
    selectedBatch,
    isCreateModalOpen,
    isHarvestModalOpen,
    isQrModalOpen,
    newBatchProductId,
    newBatchCode,
    newBatchPlantingDate,
    newBatchParcel,
    logActivityType,
    logMaterial,
    logQuarantineDays,
    logNote,
    editingLogId,
    editLogMaterial,
    editLogQuarantineDays,
    editLogNote,
    harvestActualQty,
    harvestUnitPrice,
    harvestExpiryDate,
    toastMessage,
    setSelectedBatchId,
    setIsCreateModalOpen,
    setIsHarvestModalOpen,
    setIsQrModalOpen,
    setNewBatchProductId,
    setNewBatchCode,
    setNewBatchPlantingDate,
    setNewBatchParcel,
    setLogActivityType,
    setLogMaterial,
    setLogQuarantineDays,
    setLogNote,
    setEditLogMaterial,
    setEditLogQuarantineDays,
    setEditLogNote,
    setHarvestActualQty,
    setHarvestUnitPrice,
    setHarvestExpiryDate,
    openEditLogModal,
    closeEditLogModal,
    handleSaveEditedLog,
    handleCreateBatch,
    handleAddLog,
    handleLockLogs,
    handleHarvestBatch,
    handleConfirmHarvest,
    showToast,
    reload,
  }
}

// ============================================================================
// 5. Cooperative Orders Hook (/cooperative/orders)
// ============================================================================

const NEXT_ORDER_STATUS: Partial<Record<CoopOrderStatus, { next: CoopOrderStatus; label: string }>> =
  {
    Pending: { next: 'Confirmed', label: 'Xác nhận đơn' },
    Confirmed: { next: 'Packing', label: 'Bắt đầu đóng gói' },
    Packing: { next: 'Shipping', label: 'Bàn giao vận chuyển' },
    Shipping: { next: 'Completed', label: 'Đánh dấu hoàn tất' },
  }

export function useCoopOrders() {
  const [reloadToken, setReloadToken] = useState(0)
  const [loadedToken, setLoadedToken] = useState(-1)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [advancingOrderId, setAdvancingOrderId] = useState<string | null>(null)

  const [orders, setOrders] = useState<readonly CoopOrderRecord[]>([])
  const [statusFilter, setStatusFilter] = useState<'All' | CoopOrderStatus>('All')
  const { toastMessage, showToast } = useTransientToast()

  const mapsRef = useRef<{
    productMap: Map<string, CoopProductApiDto>
    batchCodeMap: Map<string, string>
    provinceNameMap: Map<number, string>
  }>({
    productMap: new Map(),
    batchCodeMap: new Map(),
    provinceNameMap: new Map(),
  })

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const [ordersRes, productsRes, batchesRes, provincesRes] = await Promise.all([
          getCooperativeOrdersApi(controller.signal),
          getMyProductsApi(controller.signal),
          getMyBatchesApi(controller.signal),
          getProvincesApi(undefined, controller.signal),
        ])
        if (controller.signal.aborted) return

        const productMap = new Map(productsRes.map((p) => [p.id, p]))
        const batchCodeMap = new Map(batchesRes.map((b) => [b.id, b.batchCode]))
        const provinceNameMap = new Map(provincesRes.map((p) => [p.id, p.name]))
        mapsRef.current = { productMap, batchCodeMap, provinceNameMap }

        setOrders(
          ordersRes.map((o) => mapOrderApiToRecord(o, productMap, batchCodeMap, provinceNameMap)),
        )
        setErrorMessage(null)
        setLoadedToken(reloadToken)
      } catch (err) {
        if (isAbortError(err)) return
        setErrorMessage(extractErrorMessage(err, 'Không thể tải danh sách đơn hàng của Hợp tác xã.'))
        setLoadedToken(reloadToken)
      }
    })()
    return () => controller.abort()
  }, [reloadToken])

  const reload = useCallback(() => setReloadToken((n) => n + 1), [])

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
    async (orderId: string) => {
      const target = orders.find((o) => o.id === orderId)
      if (!target) return
      const step = NEXT_ORDER_STATUS[target.status]
      if (!step) return

      setAdvancingOrderId(orderId)
      try {
        const updatedApi = await advanceCooperativeOrderApi(orderId, step.next)
        const { productMap, batchCodeMap, provinceNameMap } = mapsRef.current
        const updated = mapOrderApiToRecord(updatedApi, productMap, batchCodeMap, provinceNameMap)
        setOrders((current) => current.map((o) => (o.id === updated.id ? updated : o)))
        showToast(`Đơn ${updated.orderCode} đã chuyển sang trạng thái: ${step.next}`)
      } catch (err) {
        showToast(extractErrorMessage(err, 'Không thể cập nhật trạng thái đơn hàng.'))
      } finally {
        setAdvancingOrderId(null)
      }
    },
    [orders, showToast],
  )

  return {
    isLoading: loadedToken !== reloadToken,
    errorMessage,
    advancingOrderId,
    orders: filteredOrders,
    statusFilter,
    counts,
    toastMessage,
    setStatusFilter,
    handleAdvanceStatus,
    getNextStepAction: (status: CoopOrderStatus) => NEXT_ORDER_STATUS[status],
    reload,
  }
}
