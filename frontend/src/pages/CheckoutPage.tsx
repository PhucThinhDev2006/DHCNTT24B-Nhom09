import { useEffect } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { CartBatchListCard } from '../components/checkout/CartBatchListCard'
import { OrderSummarySidebar } from '../components/checkout/OrderSummarySidebar'
import { ShippingInfoCard } from '../components/checkout/ShippingInfoCard'
import { EditorialFooter } from '../components/layout/EditorialFooter'
import { TopNavBar } from '../components/layout/TopNavBar'
import { useCheckout } from '../hooks/useCheckout'

export function CheckoutPage() {
  const {
    items,
    provinces,
    shippingForm,
    promoCode,
    subtotal,
    shippingFee,
    shippingDescription,
    isFreeShipping,
    grandTotal,
    toastMessage,
    errorMessage,
    isSubmitting,
    orderPlaced,
    placedOrderCode,
    idempotencyKey,
    setPromoCode,
    handleUpdateQuantity,
    handleRemoveItem,
    handleShippingFieldChange,
    handleApplyPromo,
    handleConfirmOrder,
  } = useCheckout()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <TopNavBar cartCount={items.length} />

      <main className="mx-auto w-full max-w-[1536px] flex-1 px-4 pb-16 pt-8 sm:px-8 lg:px-12">
        <div className="mb-7">
          <h1 className="text-3xl font-extrabold tracking-tight text-on-primary-fixed md:text-4xl">
            Giỏ hàng &amp; Thanh toán
          </h1>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-8">
            <CartBatchListCard
              items={items}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
            />
            <ShippingInfoCard
              form={shippingForm}
              provinces={provinces}
              onChange={handleShippingFieldChange}
            />
          </div>

          <OrderSummarySidebar
            itemCount={items.length}
            subtotal={subtotal}
            shippingFee={shippingFee}
            shippingDescription={shippingDescription}
            isFreeShipping={isFreeShipping}
            grandTotal={grandTotal}
            promoCode={promoCode}
            isSubmitting={isSubmitting}
            errorMessage={errorMessage}
            orderPlaced={orderPlaced}
            placedOrderCode={placedOrderCode}
            idempotencyKey={idempotencyKey}
            onPromoChange={setPromoCode}
            onApplyPromo={handleApplyPromo}
            onConfirmOrder={() => {
              void handleConfirmOrder()
            }}
          />
        </div>
      </main>

      <EditorialFooter />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-full bg-on-primary-fixed px-5 py-3 text-sm font-medium text-surface-container-lowest shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-tertiary-fixed" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  )
}
