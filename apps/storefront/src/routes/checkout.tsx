import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import PaymentWrapper from "@modules/checkout/components/payment-wrapper"
import CheckoutForm from "@modules/checkout/templates/checkout-form"
import CheckoutSummary from "@modules/checkout/templates/checkout-summary"
import { notFound } from "next/navigation"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"

type CheckoutData = {
  cart: Awaited<ReturnType<typeof retrieveCart>>
  customer: Awaited<ReturnType<typeof retrieveCustomer>>
}

async function loadCheckout(): Promise<CheckoutData> {
  const cart = await retrieveCart()
  const customer = await retrieveCustomer()

  return { cart, customer }
}

export default function Checkout() {
  const { data, loading } = useAsyncData(() => loadCheckout(), [])

  usePageMeta({ title: "Checkout" })

  if (loading || !data) return <div className="content-container py-20" />

  const { cart, customer } = data

  if (!cart) return notFound()

  return (
    <div className="grid grid-cols-1 small:grid-cols-[1fr_416px] content-container gap-x-40 py-12">
      <PaymentWrapper cart={cart}>
        <CheckoutForm cart={cart} customer={customer} />
      </PaymentWrapper>
      <CheckoutSummary cart={cart} />
    </div>
  )
}
