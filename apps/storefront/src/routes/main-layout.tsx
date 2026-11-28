import WishlistProvider from "@/context/wishlist-provider"
import { useAsyncData } from "@/lib/use-async"
import { useParams } from "next/navigation"
import { Outlet } from "react-router-dom"
import { listCartOptions, retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import { listProducts } from "@lib/data/products"
import type { HttpTypes, StoreCartShippingOption } from "@medusajs/types"
import Header from "@/components/storefront/header"
import Footer from "@/components/storefront/footer"
import CartMismatchBanner from "@modules/layout/components/cart-mismatch-banner"
import FreeShippingPriceNudge from "@modules/shipping/components/free-shipping-price-nudge"

type LayoutData = {
  customer: Awaited<ReturnType<typeof retrieveCustomer>>
  cart: Awaited<ReturnType<typeof retrieveCart>>
  shippingOptions: StoreCartShippingOption[]
  products: HttpTypes.StoreProduct[]
}

async function loadLayout(countryCode: string): Promise<LayoutData> {
  const [customer, cart] = await Promise.all([
    retrieveCustomer().catch(() => null),
    retrieveCart().catch(() => null),
  ])
  let shippingOptions: StoreCartShippingOption[] = []
  if (cart) {
    const result = await listCartOptions().catch(() => ({ shipping_options: [] }))
    shippingOptions = result.shipping_options
  }
  const { response } = await listProducts({
    countryCode,
    queryParams: {
      limit: 60,
      fields: "*variants.calculated_price,+metadata,+tags,+categories,+collection_id",
    },
  }).catch(() => ({ response: { products: [], count: 0 } }))

  return { customer, cart, shippingOptions, products: response.products }
}

export default function MainLayout() {
  const { countryCode } = useParams<{ countryCode: string }>()
  const { data } = useAsyncData(() => loadLayout(countryCode), [countryCode])

  const customer = data?.customer ?? null
  const cart = data?.cart ?? null
  const shippingOptions = data?.shippingOptions ?? []
  const products = data?.products ?? []

  return (
    <WishlistProvider>
      <Header cartCount={cart?.items?.length ?? 0} products={products} />
      {customer && cart && <CartMismatchBanner customer={customer} cart={cart} />}
      {cart && (
        <FreeShippingPriceNudge
          variant="popup"
          cart={cart}
          shippingOptions={shippingOptions}
        />
      )}
      <main className="min-h-[60vh]">
        <Outlet />
      </main>
      <Footer />
    </WishlistProvider>
  )
}
