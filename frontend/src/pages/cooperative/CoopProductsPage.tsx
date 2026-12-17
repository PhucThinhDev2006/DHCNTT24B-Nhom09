import { useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { ImagePlaceholder } from '../../components/common/ImagePlaceholder'
import { CooperativePortalShell } from '../../components/cooperative/CooperativePortalShell'
import { formatVnd } from '../../data/checkoutData'
import { COOP_PRODUCT_CATEGORIES } from '../../data/cooperativeData'
import { useCoopProducts } from '../../hooks/useCooperativePortal'
import { ORGANIC_EASE } from '../../lib/motion'

const PAGE_SIZE = 10

export function CoopProductsPage() {
  const {
    isLoading,
    errorMessage,
    isSaving,
    cooperatives,
    products,
    totalCount,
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
  } = useCoopProducts()
  const imageInputRef = useRef<HTMLInputElement | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isGalleryExpanded, setIsGalleryExpanded] = useState(false)
  const [imageUrlInput, setImageUrlInput] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const handleCloseModal = () => {
    setIsGalleryExpanded(false)
    setImageUrlInput('')
    closeModal()
  }

  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * PAGE_SIZE
  const paginatedProducts = products.slice(startIndex, startIndex + PAGE_SIZE)
  const rangeStart = products.length === 0 ? 0 : startIndex + 1
  const rangeEnd = Math.min(startIndex + PAGE_SIZE, products.length)

  const handleOpenSearch = () => {
    setIsSearchOpen(true)
    window.setTimeout(() => {
      searchInputRef.current?.focus()
    }, 60)
  }

  return (
    <CooperativePortalShell
      pageTitle="Quản lý Sản phẩm HTX"
      pageSubtitle="Danh mục nông sản đạt chuẩn của Hợp tác xã kèm giá bán, đơn vị tính và chỉ số dinh dưỡng (Metadata)."
      headerRight={
        <div
          className={`relative flex h-10 items-center overflow-hidden rounded-full border bg-surface-container-low transition-all duration-300 ease-out ${
            isSearchOpen || searchQuery
              ? 'w-64 border-on-primary-fixed bg-surface-container-lowest pr-2'
              : 'w-10 border-outline-variant/60 hover:border-on-primary-fixed'
          }`}
        >
          <button
            type="button"
            onClick={handleOpenSearch}
            aria-label="Mở tìm kiếm sản phẩm"
            aria-expanded={isSearchOpen || Boolean(searchQuery)}
            title="Tìm sản phẩm"
            className={`flex h-full shrink-0 items-center justify-center text-on-surface-variant transition-colors hover:text-on-primary-fixed focus:outline-none ${
              isSearchOpen || searchQuery ? 'w-10' : 'w-full'
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(event.target.value)
              setCurrentPage(1)
            }}
            onBlur={() => {
              if (!searchQuery.trim()) setIsSearchOpen(false)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setSearchQuery('')
                setCurrentPage(1)
                setIsSearchOpen(false)
                searchInputRef.current?.blur()
              }
            }}
            placeholder="Tìm tên sản phẩm, danh mục..."
            aria-label="Tìm sản phẩm của HTX"
            tabIndex={isSearchOpen || searchQuery ? 0 : -1}
            className={`min-w-0 flex-1 bg-transparent text-xs text-on-surface placeholder:text-outline focus:outline-none sm:text-sm ${
              isSearchOpen || searchQuery ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          />

          {(isSearchOpen || searchQuery) && (
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                setSearchQuery('')
                setCurrentPage(1)
                setIsSearchOpen(false)
              }}
              aria-label="Đóng tìm kiếm"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-primary-fixed"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      }
    >
      {errorMessage && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-error/30 bg-error-container/50 px-5 py-4 text-sm text-error"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="font-medium">{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={reload}
            className="inline-flex items-center gap-1.5 rounded-full border border-error bg-surface-container-lowest px-4 py-1.5 text-xs font-bold text-error transition-colors hover:bg-error hover:text-surface-container-lowest"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Thử lại</span>
          </button>
        </div>
      )}

      {/* Products Table Card */}
      <section className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold tracking-wider text-secondary">Catalog</span>
            <h2 className="text-lg font-bold text-on-primary-fixed">Danh mục nông sản</h2>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="h-16 animate-pulse rounded-xl bg-surface-container-low" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-outline-variant/60 p-10 text-center text-sm text-on-surface-variant">
            {totalCount === 0
              ? 'Chưa có nông sản nào trong danh mục. Hãy bấm "Thêm sản phẩm" để đăng ký nông sản mới.'
              : 'Không tìm thấy sản phẩm khớp từ khóa tìm kiếm.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-outline-variant/40 text-xs font-semibold text-on-surface-variant">
                  <th className="pb-3 pr-4">Sản phẩm</th>
                  <th className="pb-3 pr-4">Đơn giá &amp; Đơn vị</th>
                  <th className="pb-3 pr-4">Metadata dinh dưỡng</th>
                  <th className="pb-3 pr-4 text-right">Lô / Tồn kho</th>
                  <th className="pb-3 pr-4">Trạng thái</th>
                  <th className="pb-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {paginatedProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-surface-container-low/50">
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-3.5">
                        <ImagePlaceholder
                          slot={product.imageSlot}
                          compact
                          className="h-14 w-14 shrink-0 rounded-xl border border-outline-variant/40"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono-tech text-[11px] font-semibold text-on-surface-variant">
                              {product.sku}
                            </span>
                            <span className="rounded-full bg-surface-container-low px-2 py-0.5 text-[10px] font-semibold text-tertiary">
                              {product.category}
                            </span>
                          </div>
                          <p className="font-bold text-on-primary-fixed">{product.name}</p>
                          <p className="line-clamp-1 max-w-xs text-xs text-on-surface-variant">
                            {product.cooperativeName ?? product.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 pr-4">
                      <p className="font-bold text-tertiary">{formatVnd(product.unitPrice)}</p>
                      <p className="text-xs text-on-surface-variant">/ {product.unitLabel}</p>
                    </td>
                    <td className="py-4 pr-4">
                      <div className="flex flex-wrap gap-1.5">
                        {product.metadata.length > 0 ? (
                          product.metadata.map((entry) => (
                            <span
                              key={entry.key}
                              className="rounded-lg bg-surface-container-low px-2 py-0.5 text-[11px] text-on-surface-variant"
                            >
                              <strong className="text-on-surface">{entry.key}:</strong> {entry.value}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-outline">Chưa nhập</span>
                        )}
                      </div>
                    </td>
                    <td className="font-mono-tech py-4 pr-4 text-right text-xs">
                      <p className="font-bold text-on-primary-fixed">{product.activeBatchCount} lô</p>
                      <p className="text-on-surface-variant">{product.totalStockKg} {product.unitLabel}</p>
                    </td>
                    <td className="py-4 pr-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                          product.isActive
                            ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                            : 'bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        {product.isActive ? 'Đang mở bán' : 'Tạm ngưng'}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        aria-label={`Sửa sản phẩm ${product.name}`}
                        title="Sửa sản phẩm"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-primary-fixed transition-colors hover:border-on-primary-fixed hover:bg-on-primary-fixed hover:text-surface-container-lowest"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Bottom-Left Pagination */}
        {!isLoading && products.length > 0 && (
          <div className="flex flex-wrap items-center justify-start gap-3 border-t border-outline-variant/35 pt-4">
            <nav aria-label="Phân trang danh mục nông sản" className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                aria-label="Trang trước"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-outline-variant/60 bg-surface-container-lowest text-on-primary-fixed transition-colors hover:border-on-primary-fixed disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => {
                const isActive = page === safePage
                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`font-mono-tech inline-flex h-8 min-w-8 items-center justify-center rounded-full border px-2.5 text-xs font-bold transition-colors ${
                      isActive
                        ? 'border-on-primary-fixed bg-on-primary-fixed text-surface-container-lowest'
                        : 'border-outline-variant/60 bg-surface-container-lowest text-on-surface-variant hover:border-on-primary-fixed hover:text-on-primary-fixed'
                    }`}
                  >
                    {page}
                  </button>
                )
              })}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                aria-label="Trang sau"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-outline-variant/60 bg-surface-container-lowest text-on-primary-fixed transition-colors hover:border-on-primary-fixed disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>

            <span className="font-mono-tech text-xs font-medium text-on-surface-variant">
              {rangeStart}–{rangeEnd} of {products.length}
            </span>
          </div>
        )}
      </section>

      {/* Add / Edit Product Modal */}
      {modalDraft && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="coop-product-modal-title"
          onClick={handleCloseModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-primary-fixed/55 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl bg-surface-container-lowest shadow-2xl"
          >
            {/* Fixed Modal Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 px-6 pb-3 pt-6 sm:px-7 sm:pt-7">
              <h2
                id="coop-product-modal-title"
                className="text-lg font-extrabold text-on-primary-fixed"
              >
                {modalDraft.id ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'}
              </h2>
              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Đóng hộp thoại"
                className="p-1 text-on-surface-variant hover:text-on-primary-fixed"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Inner Scrollable Modal Body (Scrollbar Stays Inside Rounded Frame) */}
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-2 sm:px-7">
              {/* Product Multi-Image Stacked Deck & Expandable Gallery */}
              <div className="space-y-3 rounded-2xl border border-outline-variant/45 bg-surface-container-low/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-bold text-on-primary-fixed">
                    Ảnh sản phẩm
                  </label>
                  {modalDraft.imageUrls.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setIsGalleryExpanded((prev) => !prev)}
                      className="text-[11px] font-semibold text-tertiary hover:underline"
                    >
                      {isGalleryExpanded
                        ? 'Thu gọn ảnh'
                        : `Xem tất cả (${modalDraft.imageUrls.length})`}
                    </button>
                  )}
                </div>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  {/* Interactive Stacked Photo Deck Preview */}
                  <button
                    type="button"
                    onClick={() => {
                      if (modalDraft.imageUrls.length > 0) {
                        setIsGalleryExpanded((prev) => !prev)
                      } else {
                        imageInputRef.current?.click()
                      }
                    }}
                    aria-label={
                      modalDraft.imageUrls.length > 0
                        ? `Xem danh sách ${modalDraft.imageUrls.length} ảnh đã chọn`
                        : 'Chọn ảnh sản phẩm'
                    }
                    title={
                      modalDraft.imageUrls.length > 0
                        ? 'Bấm để xổ toàn bộ ảnh đã chọn'
                        : 'Bấm để chọn ảnh'
                    }
                    className="group relative flex h-24 w-24 shrink-0 items-center justify-center focus:outline-none"
                  >
                    {modalDraft.imageUrls.length === 0 ? (
                      <span className="flex h-full w-full items-center justify-center rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest transition-colors group-hover:border-on-primary-fixed">
                        <ImagePlus className="h-6 w-6 text-outline" aria-hidden="true" />
                      </span>
                    ) : (
                      <>
                        {/* Background Stacked Card #3 (when 3+ photos) */}
                        {modalDraft.imageUrls.length >= 3 && (
                          <motion.div
                            initial={{ opacity: 0, rotate: 0, scale: 0.9 }}
                            animate={{ opacity: 0.85, rotate: 7, x: 5, y: -2, scale: 0.94 }}
                            transition={{ duration: 0.25, ease: ORGANIC_EASE }}
                            className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl border border-outline-variant/60 bg-surface-container-lowest shadow-sm"
                          >
                            <img
                              src={modalDraft.imageUrls[modalDraft.imageUrls.length - 3]}
                              alt=""
                              aria-hidden="true"
                              className="h-full w-full object-cover"
                            />
                          </motion.div>
                        )}

                        {/* Background Stacked Card #2 (tilted slightly behind top photo) */}
                        {modalDraft.imageUrls.length >= 2 && (
                          <motion.div
                            initial={{ opacity: 0, rotate: 0, scale: 0.92 }}
                            animate={{ opacity: 0.92, rotate: -7, x: -5, y: -3, scale: 0.96 }}
                            transition={{ duration: 0.25, ease: ORGANIC_EASE }}
                            className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm"
                          >
                            <img
                              src={modalDraft.imageUrls[modalDraft.imageUrls.length - 2]}
                              alt=""
                              aria-hidden="true"
                              className="h-full w-full object-cover"
                            />
                          </motion.div>
                        )}

                        {/* Front Top Card */}
                        <motion.div
                          key={modalDraft.imageUrls[modalDraft.imageUrls.length - 1]}
                          initial={{ scale: 0.94, opacity: 0.6 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.25, ease: ORGANIC_EASE }}
                          className="relative z-10 h-full w-full overflow-hidden rounded-2xl border-2 border-surface-container-lowest bg-surface-container-lowest shadow-md ring-1 ring-outline-variant/50 transition-transform duration-200 group-hover:scale-[1.03]"
                        >
                          <img
                            src={modalDraft.imageUrls[modalDraft.imageUrls.length - 1]}
                            alt={modalDraft.name || 'Ảnh xem trước sản phẩm'}
                            className="h-full w-full object-cover"
                          />
                        </motion.div>

                        {/* Count Badge When Multiple Photos Stacked */}
                        {modalDraft.imageUrls.length > 1 && (
                          <span className="font-mono-tech absolute -right-1.5 -top-1.5 z-20 flex h-6 min-w-6 items-center justify-center rounded-full bg-on-primary-fixed px-1.5 text-[11px] font-extrabold text-surface-container-lowest shadow ring-2 ring-surface-container-lowest">
                            {modalDraft.imageUrls.length}
                          </span>
                        )}
                      </>
                    )}
                  </button>

                  <div className="min-w-0 flex-1 space-y-2">
                    <input
                      ref={imageInputRef}
                      type="file"
                      multiple
                      className="hidden"
                      onChange={(event) => {
                        void handleUploadProductImages(event.target.files)
                        event.target.value = ''
                      }}
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => imageInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-full border border-on-primary-fixed bg-surface-container-lowest px-4 py-1.5 text-xs font-bold text-on-primary-fixed transition-colors hover:bg-on-primary-fixed hover:text-surface-container-lowest"
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Chọn tệp</span>
                      </button>
                      {imageError && (
                        <span role="alert" className="text-xs font-semibold text-error">
                          {imageError}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="url"
                        value={imageUrlInput}
                        onChange={(event) => setImageUrlInput(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault()
                            if (handleAddProductImageUrl(imageUrlInput)) setImageUrlInput('')
                          }
                        }}
                        placeholder="Hoặc dán URL ảnh (https://...)"
                        className="min-w-0 flex-1 rounded-xl border border-outline-variant/60 bg-surface-container-lowest px-3.5 py-2 text-xs text-on-surface placeholder:text-outline focus:border-on-primary-fixed focus:outline-none"
                      />
                      {imageUrlInput.trim() && (
                        <button
                          type="button"
                          onClick={() => {
                            if (handleAddProductImageUrl(imageUrlInput)) setImageUrlInput('')
                          }}
                          className="shrink-0 rounded-xl border border-on-primary-fixed bg-on-primary-fixed px-3 py-2 text-xs font-bold text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
                        >
                          Thêm
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expandable Full Gallery Grid (Revealed on Clicking Photo Frame) */}
                <AnimatePresence initial={false}>
                  {isGalleryExpanded && modalDraft.imageUrls.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25, ease: ORGANIC_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-3 gap-2.5 border-t border-outline-variant/40 pt-3 sm:grid-cols-4">
                        {modalDraft.imageUrls.map((url, index) => (
                          <div
                            key={`${url.slice(0, 32)}-${index}`}
                            className="group relative aspect-square overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest"
                          >
                            <img
                              src={url}
                              alt={`Ảnh sản phẩm ${index + 1}`}
                              className="h-full w-full object-cover"
                            />
                            {index === 0 && (
                              <span className="absolute left-1.5 top-1.5 rounded-full bg-on-primary-fixed/80 px-2 py-0.5 text-[10px] font-bold text-surface-container-lowest">
                                Chính
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                handleRemoveProductImage(index)
                                if (modalDraft.imageUrls.length <= 1) {
                                  setIsGalleryExpanded(false)
                                }
                              }}
                              aria-label={`Xóa ảnh thứ ${index + 1}`}
                              title="Xóa ảnh"
                              className="absolute bottom-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-on-primary-fixed/80 text-surface-container-lowest shadow-sm transition-colors hover:bg-error"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {!modalDraft.id && cooperatives.length > 1 && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-on-surface-variant">
                    Thuộc Hợp tác xã
                  </label>
                  <select
                    value={modalDraft.cooperativeId}
                    onChange={(event) => updateDraftField('cooperativeId', event.target.value)}
                    className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                  >
                    {cooperatives.map((coop) => (
                      <option key={coop.id} value={coop.id}>
                        {coop.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="space-y-1.5 sm:col-span-8">
                  <label className="block text-xs font-semibold text-on-surface-variant">
                    Tên sản phẩm
                  </label>
                  <input
                    type="text"
                    value={modalDraft.name}
                    onChange={(event) => updateDraftField('name', event.target.value)}
                    placeholder="VD: Xoài Cát Chu Cao Lãnh GlobalGAP"
                    className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-4">
                  <label className="block text-xs font-semibold text-on-surface-variant">
                    Danh Mục
                  </label>
                  <select
                    value={modalDraft.category}
                    disabled={Boolean(modalDraft.id)}
                    onChange={(event) => updateDraftField('category', event.target.value)}
                    className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none disabled:opacity-65"
                  >
                    {!COOP_PRODUCT_CATEGORIES.includes(modalDraft.category) && (
                      <option value={modalDraft.category}>{modalDraft.category}</option>
                    )}
                    {COOP_PRODUCT_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-on-surface-variant">
                    Đơn giá (VND)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    value={modalDraft.unitPrice}
                    onChange={(event) => updateDraftField('unitPrice', event.target.value)}
                    className="font-mono-tech w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-on-surface-variant">
                    Số lượng
                  </label>
                  <input
                    type="text"
                    disabled={Boolean(modalDraft.id)}
                    value={modalDraft.unitLabel}
                    onChange={(event) => updateDraftField('unitLabel', event.target.value)}
                    placeholder="kg / hộp 500g / thùng 5kg"
                    className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none disabled:opacity-65"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-on-surface-variant">
                  Mô tả
                </label>
                <textarea
                  rows={2}
                  value={modalDraft.description}
                  onChange={(event) => updateDraftField('description', event.target.value)}
                  placeholder="Đặc trưng hương vị, vùng trồng, quy cách đóng gói..."
                  className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                />
              </div>

              {/* Dynamic MetadataJson Nutrition Rows */}
              <div className="space-y-2.5 rounded-2xl bg-surface-container-low/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-on-primary-fixed">
                    Metadata dinh dưỡng &amp; bảo quản
                  </span>
                  <button
                    type="button"
                    onClick={addMetadataRow}
                    className="inline-flex items-center gap-1 text-xs font-bold text-tertiary hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Thêm dòng</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {modalDraft.metadata.map((row, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={row.key}
                        onChange={(event) => updateMetadataRow(index, 'key', event.target.value)}
                        placeholder="Chỉ số (VD: Vitamin C)"
                        className="w-5/12 rounded-lg border border-outline-variant/60 bg-surface-container-lowest px-3 py-2 text-xs text-on-surface focus:border-on-primary-fixed focus:outline-none"
                      />
                      <input
                        type="text"
                        value={row.value}
                        onChange={(event) => updateMetadataRow(index, 'value', event.target.value)}
                        placeholder="Giá trị (VD: 36.4 mg)"
                        className="flex-1 rounded-lg border border-outline-variant/60 bg-surface-container-lowest px-3 py-2 text-xs text-on-surface focus:border-on-primary-fixed focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeMetadataRow(index)}
                        aria-label="Xóa dòng metadata"
                        className="p-1.5 text-on-surface-variant hover:text-error"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Fixed Modal Footer */}
            <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-outline-variant/30 px-6 py-3 sm:px-7">
              <button
                type="button"
                onClick={handleCloseModal}
                className="rounded-full border border-outline-variant px-4 py-2 text-xs font-bold text-on-primary-fixed transition-colors hover:border-on-primary-fixed"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSaveProduct()}
                className="rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed disabled:opacity-60"
              >
                {isSaving ? 'Đang lưu...' : modalDraft.id ? 'Lưu thay đổi' : 'Tạo'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Circular "+" Action Button (Expands on Hover to Show "Thêm sản phẩm") */}
      <button
        type="button"
        onClick={openCreateModal}
        aria-label="Thêm sản phẩm"
        className="group fixed bottom-6 right-6 z-40 flex h-14 min-w-14 items-center justify-center rounded-full border border-on-primary-fixed bg-on-primary-fixed px-4 text-surface-container-lowest shadow-lg transition-all duration-300 hover:bg-surface-container-lowest hover:px-5 hover:text-on-primary-fixed active:scale-95"
      >
        <Plus className="h-6 w-6 shrink-0" aria-hidden="true" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap text-xs font-bold tracking-wide opacity-0 transition-all duration-300 group-hover:ml-2 group-hover:max-w-[130px] group-hover:opacity-100">
          Thêm sản phẩm
        </span>
      </button>

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-24 right-6 z-50 flex items-center gap-2 rounded-full bg-on-primary-fixed px-5 py-3 text-sm font-medium text-surface-container-lowest shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-tertiary-fixed" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </CooperativePortalShell>
  )
}
