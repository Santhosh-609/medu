import WishlistProvider from "@/context/wishlist-provider"
import { useEffect } from "react"
import { clearApiCache } from "@/lib/api/client"
import { useAsyncData } from "@/lib/use-async"
import { useParams, usePathname } from "@/lib/router"
import { cn } from "@/lib/cn"
import { Outlet } from "react-router-dom"
import { listCartOptions, retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import { listProducts } from "@lib/data/products"
import type { HttpTypes, StoreCartShippingOption } from "@/types/domain"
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
      fields: "*variants.calculated_price,+metadata,+tags,*categories,+collection_id",
    },
  }).catch(() => ({ response: { products: [], count: 0 } }))

  return { customer, cart, shippingOptions, products: response.products }
}

export default function MainLayout() {
  const { countryCode } = useParams<{ countryCode: string }>()
  const pathname = usePathname()
  const { data, reload } = useAsyncData(() => loadLayout(countryCode), [countryCode])

  // Cart changes from product cards refresh the header count without
  // reloading the page's own data (which would reset an in-progress stepper).
  useEffect(() => {
    const onCartChanged = () => {
      clearApiCache()
      reload()
    }
    window.addEventListener("frontend:cart-changed", onCartChanged)
    return () => window.removeEventListener("frontend:cart-changed", onCartChanged)
  }, [reload])

  const customer = data?.customer ?? null
  const cart = data?.cart ?? null
  const shippingOptions = data?.shippingOptions ?? []
  const products = data?.products ?? []

  return (
    <WishlistProvider>
      <Header
        cartCount={cart?.items?.length ?? 0}
        products={products}
        forceSolid={pathname === "/" && Boolean(customer && cart)}
      />
      <div className={cn(pathname !== "/" && "pt-[68px] lg:pt-[76px]")}>
        {customer && cart && (
          <div className={cn(pathname === "/" && "pt-[68px] lg:pt-[76px]")}>
            <CartMismatchBanner customer={customer} cart={cart} />
          </div>
        )}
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
      </div>
      <Footer />
    </WishlistProvider>
  )
}
