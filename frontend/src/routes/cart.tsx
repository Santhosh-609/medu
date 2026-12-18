import { CART_COPY } from "@/lib/cart-page"
import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import CartTemplate from "@modules/cart/templates"
import { notFound } from "@/lib/router"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"

type CartData = {
  cart: Awaited<ReturnType<typeof retrieveCart>>
  customer: Awaited<ReturnType<typeof retrieveCustomer>>
  failed: boolean
}

async function loadCart(): Promise<CartData> {
  let cart: Awaited<ReturnType<typeof retrieveCart>> = null
  let failed = false

  try {
    cart = await retrieveCart()
  } catch (error) {
    console.error(error)
    failed = true
  }

  const customer = await retrieveCustomer()

  return { cart, customer, failed }
}

export default function Cart() {
  const { data, loading } = useAsyncData(() => loadCart(), [])

  usePageMeta({
    title: CART_COPY.metaTitle,
    description: CART_COPY.metaDescription,
  })

  if (loading || !data) return <div className="content-container py-20" />

  const { cart, customer, failed } = data

  if (failed) return notFound()

  return <CartTemplate cart={cart} customer={customer} />
}
