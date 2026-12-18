import { useAsyncData } from "@/lib/use-async"
import { listCartShippingMethods } from "@lib/data/fulfillment"
import { listCartPaymentMethods } from "@lib/data/payment"
import { HttpTypes } from "@/types/domain"
import Addresses from "@modules/checkout/components/addresses"
import Payment from "@modules/checkout/components/payment"
import Review from "@modules/checkout/components/review"
import Shipping from "@modules/checkout/components/shipping"

async function loadCheckoutForm({
  cart,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) {
  if (!cart) {
    return null
  }

  const shippingMethods = await listCartShippingMethods(cart.id)
  const paymentMethods = await listCartPaymentMethods(cart.region?.id ?? "")

  return { shippingMethods, paymentMethods }
}

export default function CheckoutForm({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) {
  const { data } = useAsyncData(
    () => loadCheckoutForm({ cart, customer }),
    [cart?.id, cart?.region?.id, customer?.id],
  )

  if (data === undefined) {
    return null
  }

  if (!cart || !data) {
    return null
  }

  const { shippingMethods, paymentMethods } = data

  if (!shippingMethods || !paymentMethods) {
    return null
  }

  return (
    <div className="grid w-full grid-cols-1 gap-5">
      <section className="rounded-card bg-surface p-5 shadow-float sm:p-7">
        <Addresses cart={cart} customer={customer} />
      </section>

      <section className="rounded-card bg-surface p-5 shadow-float sm:p-7">
        <Shipping cart={cart} availableShippingMethods={shippingMethods} />
      </section>

      <section className="rounded-card bg-surface p-5 shadow-float sm:p-7">
        <Payment cart={cart} availablePaymentMethods={paymentMethods} />
      </section>

      <section className="rounded-card bg-surface p-5 shadow-float sm:p-7">
        <Review cart={cart} />
      </section>
    </div>
  )
}
