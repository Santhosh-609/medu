import { getOrSetCart, retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import CheckoutForm from "@modules/checkout/templates/checkout-form"
import CheckoutSummary from "@modules/checkout/templates/checkout-summary"
import { notFound, useParams } from "@/lib/router"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"

type CheckoutData = {
  cart: Awaited<ReturnType<typeof retrieveCart>>
  customer: Awaited<ReturnType<typeof retrieveCustomer>>
}

async function loadCheckout(countryCode: string): Promise<CheckoutData> {
  const customer = await retrieveCustomer()
  let cart = await retrieveCart()

  // Signed-in customer on a fresh browser/session (no cart token):
  // resolve or create their cart instead of dead-ending on the 404.
  if (!cart && customer) {
    cart = await getOrSetCart(countryCode).catch(() => null)
  }

  return { cart, customer }
}

export default function Checkout() {
  const { countryCode } = useParams<{ countryCode: string }>()
  const { data, loading } = useAsyncData(() => loadCheckout(countryCode), [countryCode])

  usePageMeta({ title: "Checkout" })

  if (loading || !data) return <div className="content-container py-20" />

  const { cart, customer } = data

  if (!cart) return notFound()

  return (
    <div className="grid grid-cols-1 content-container gap-10 py-12 small:grid-cols-[1fr_400px]">
      <CheckoutForm cart={cart} customer={customer} />
      <CheckoutSummary cart={cart} />
    </div>
  )
}
