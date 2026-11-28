import type { Metadata } from "next"

import Footer from "@/components/storefront/footer"
import Header from "@/components/storefront/header"
import WishlistProvider from "@/context/wishlist-provider"
import { listCartOptions, retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import { listProducts } from "@lib/data/products"
import { getBaseURL } from "@lib/util/env"
import { StoreCartShippingOption } from "@medusajs/types"
import CartMismatchBanner from "@modules/layout/components/cart-mismatch-banner"
import FreeShippingPriceNudge from "@modules/shipping/components/free-shipping-price-nudge"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

export default async function PageLayout(props: {
  children: React.ReactNode
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const customer = await retrieveCustomer().catch(() => null)
  const cart = await retrieveCart().catch(() => null)
  let shippingOptions: StoreCartShippingOption[] = []

  if (cart) {
    const { shipping_options } = await listCartOptions().catch(() => ({
      shipping_options: [],
    }))
    shippingOptions = shipping_options
  }

  const { response } = await listProducts({
    countryCode,
    queryParams: {
      limit: 60,
      fields:
        "*variants.calculated_price,+metadata,+tags,+categories,+collection_id",
    },
  }).catch(() => ({ response: { products: [], count: 0 } }))

  return (
    <WishlistProvider>
      <Header cartCount={cart?.items?.length ?? 0} products={response.products} />
      {customer && cart && (
        <CartMismatchBanner customer={customer} cart={cart} />
      )}
      {cart && (
        <FreeShippingPriceNudge
          variant="popup"
          cart={cart}
          shippingOptions={shippingOptions}
        />
      )}
      <main className="min-h-[60vh]">{props.children}</main>
      <Footer />
    </WishlistProvider>
  )
}
