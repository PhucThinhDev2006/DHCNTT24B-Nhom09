import { CheckCircle2, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { ImagePlaceholder } from '../../components/common/ImagePlaceholder'
import { CooperativePortalShell } from '../../components/cooperative/CooperativePortalShell'
import { formatVnd } from '../../data/checkoutData'
import { useCoopProducts } from '../../hooks/useCooperativePortal'

export function CoopProductsPage() {
  const {
    products,
    totalCount,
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
  } = useCoopProducts()

  return (
    <CooperativePortalShell
      pageTitle="Quản lý Sản phẩm HTX"
      pageSubtitle="Danh mục nông sản đạt chuẩn của Hợp tác xã kèm giá bán, đơn vị tính và chỉ số dinh dưỡng (Metadata)."
      headerRight={
        <>
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Tìm tên sản phẩm, SKU..."
              aria-label="Tìm sản phẩm của HTX"
              className="w-full rounded-full border border-outline-variant/60 bg-surface-container-low py-2 pl-10 pr-4 text-xs text-on-surface placeholder:text-outline focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none sm:text-sm"
            />
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-full border border-on-primary-fixed bg-on-primary-fixed px-5 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Thêm sản phẩm</span>
          </button>
        </>
      }
    >
      {/* Products Table Card */}
      <section className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold tracking-wider text-secondary">Catalog</span>
            <h2 className="text-lg font-bold text-on-primary-fixed">
              Danh mục nông sản ({products.length} / {totalCount})
            </h2>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-outline-variant/40 text-xs font-semibold text-on-surface-variant">
                <th className="pb-3 pr-4">Sản phẩm</th>
                <th className="pb-3 pr-4">Đơn giá &amp; Đơn vị</th>
                <th className="pb-3 pr-4">Metadata dinh dưỡng</th>
                <th className="pb-3 pr-4 text-right">Lô / Tồn kho</th>
                <th className="pb-3 pr-4">Hiển thị</th>
                <th className="pb-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-surface-container-low/50">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3.5">
                      <ImagePlaceholder
                        slot={product.imageSlot}
                        compact
                        className="h-14 w-14 shrink-0 rounded-xl border border-outline-variant/40"
                      />
                      <div className="min-w-0">
                        <span className="font-mono-tech text-[11px] font-semibold text-on-surface-variant">
                          {product.sku}
                        </span>
                        <p className="font-bold text-on-primary-fixed">{product.name}</p>
                        <p className="line-clamp-1 max-w-xs text-xs text-on-surface-variant">
                          {product.description}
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
                      {product.metadata.map((entry) => (
                        <span
                          key={entry.key}
                          className="rounded-lg bg-surface-container-low px-2 py-0.5 text-[11px] text-on-surface-variant"
                        >
                          <strong className="text-on-surface">{entry.key}:</strong> {entry.value}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="font-mono-tech py-4 pr-4 text-right text-xs">
                    <p className="font-bold text-on-primary-fixed">{product.activeBatchCount} lô</p>
                    <p className="text-on-surface-variant">{product.totalStockKg} kg</p>
                  </td>
                  <td className="py-4 pr-4">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(product.id)}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                        product.isActive
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                          : 'bg-surface-container text-on-surface-variant'
                      }`}
                    >
                      {product.isActive ? 'Đang mở bán' : 'Đang ẩn'}
                    </button>
                  </td>
                  <td className="py-4 text-right">
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3.5 py-1.5 text-xs font-bold text-on-primary-fixed transition-colors hover:border-on-primary-fixed"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sửa</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit Product Modal */}
      {modalDraft && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="coop-product-modal-title"
          onClick={closeModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-primary-fixed/55 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl space-y-5 overflow-y-auto rounded-3xl bg-surface-container-lowest p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="coop-product-modal-title"
                className="text-lg font-extrabold text-on-primary-fixed"
              >
                {modalDraft.id ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Đóng hộp thoại"
                className="p-1 text-on-surface-variant hover:text-on-primary-fixed"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-on-surface-variant">
                  Tên sản phẩm nông sản
                </label>
                <input
                  type="text"
                  value={modalDraft.name}
                  onChange={(event) => updateDraftField('name', event.target.value)}
                  placeholder="VD: Xoài Cát Chu Cao Lãnh GlobalGAP"
                  className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-on-surface-variant">
                    Đơn giá cơ bản (VNĐ)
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
                    Đơn vị bán
                  </label>
                  <input
                    type="text"
                    value={modalDraft.unitLabel}
                    onChange={(event) => updateDraftField('unitLabel', event.target.value)}
                    placeholder="kg / hộp 500g / thùng 5kg"
                    className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low px-4 py-2.5 text-sm text-on-surface focus:border-on-primary-fixed focus:bg-surface-container-lowest focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-on-surface-variant">
                  Mô tả ngắn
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
                    Metadata dinh dưỡng &amp; bảo quản (MetadataJson)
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

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-full border border-outline-variant px-5 py-2.5 text-xs font-bold text-on-primary-fixed transition-colors hover:border-on-primary-fixed"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSaveProduct}
                className="rounded-full border border-on-primary-fixed bg-on-primary-fixed px-6 py-2.5 text-xs font-bold tracking-wide text-surface-container-lowest transition-colors hover:bg-surface-container-lowest hover:text-on-primary-fixed"
              >
                {modalDraft.id ? 'Lưu thay đổi' : 'Tạo sản phẩm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-on-primary-fixed px-5 py-3 text-sm font-medium text-surface-container-lowest shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-tertiary-fixed" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </CooperativePortalShell>
  )
}
