import { Spinner } from "@/components/icons"
import { useAsyncData } from "@/lib/use-async"
import { retrieveCustomer } from "@lib/data/customer"
import { ACCOUNT_PATH } from "@/lib/auth-redirect"
import { STORE_NAME } from "@/lib/util/site"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"
import MedusaCTA from "@modules/layout/components/medusa-cta"
import { Navigate, Outlet } from "react-router-dom"

/**
 * Checkout is for signed-in customers only: visitors are sent to
 * sign in first (returning here afterwards) so an order is never
 * placed — or paid for — as a guest.
 */
export default function CheckoutLayout() {
  const { data, loading } = useAsyncData(
    async () => ({
      customer: await retrieveCustomer().catch(() => null),
    }),
    [],
  )

  if (!loading && data && !data.customer) {
    return <Navigate to={`${ACCOUNT_PATH}?next=${encodeURIComponent("/checkout")}`} replace />
  }

  return (
    <div className="relative w-full bg-canvas small:min-h-screen">
      <div className="h-16 border-b border-line bg-surface">
        <nav className="content-container flex h-full items-center justify-between">
          <LocalizedClientLink
            href="/cart"
            className="flex flex-1 basis-0 items-center gap-x-2 font-body text-sm font-semibold text-ink-2 transition-colors hover:text-blue"
            data-testid="back-to-cart-link"
          >
            <ChevronDown className="rotate-90" size={16} />
            <span className="mt-px hidden small:block">Back to shopping cart</span>
            <span className="mt-px block small:hidden">Back</span>
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/"
            className="font-display text-base font-bold uppercase tracking-[0.08em] text-ink transition-colors hover:text-blue"
            data-testid="store-link"
          >
            {STORE_NAME}
          </LocalizedClientLink>
          <div className="flex-1 basis-0" />
        </nav>
      </div>
      <div className="relative" data-testid="checkout-container">
        {loading || !data ? (
          <div className="content-container flex justify-center py-20">
            <Spinner className="size-8 animate-spin text-blue" aria-label="Loading checkout" />
          </div>
        ) : (
          <Outlet />
        )}
      </div>
      <div className="flex w-full items-center justify-center py-4">
        <MedusaCTA />
      </div>
    </div>
  )
}
