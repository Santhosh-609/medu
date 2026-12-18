import { CheckCircleSolid } from "@/components/icons"
import { buttonVariants } from "@/components/ui"
import { ACCOUNT_COPY } from "@/lib/account"
import { CART_COPY } from "@/lib/cart-page"
import { useAsyncData } from "@/lib/use-async"
import { cookies as nextCookies } from "@/lib/data/cookies"

import CartTotals from "@modules/common/components/cart-totals"
import Items from "@modules/order/components/items"
import OnboardingCta from "@modules/order/components/onboarding-cta"
import OrderDetails from "@modules/order/components/order-details"
import ShippingDetails from "@modules/order/components/shipping-details"
import PaymentDetails from "@modules/order/components/payment-details"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@/types/domain"

type OrderCompletedTemplateProps = {
  order: HttpTypes.StoreOrder
}

async function loadOrderCompletedTemplate() {
  const cookies = await nextCookies()

  const isOnboarding = cookies.get("_medusa_onboarding")?.value === "true"

  return { isOnboarding }
}

export default function OrderCompletedTemplate({ order }: OrderCompletedTemplateProps) {
  const { data } = useAsyncData(() => loadOrderCompletedTemplate(), [order.id])

  if (data === undefined) {
    return null
  }

  const { isOnboarding } = data

  return (
    <div className="py-10 sm:py-16">
      <div className="content-container mx-auto flex w-full max-w-4xl flex-col gap-6">
        {isOnboarding && <OnboardingCta orderId={order.id} />}
        <div
          className="rounded-panel bg-surface p-6 shadow-float sm:p-10"
          data-testid="order-complete-container"
        >
          <div className="flex flex-col items-start gap-4">
            <span className="flex size-14 items-center justify-center rounded-circle bg-blue-tint text-blue">
              <CheckCircleSolid className="size-7" aria-hidden />
            </span>
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                {ACCOUNT_COPY.thankYouTitle}
              </h1>
              <p className="mt-1 font-display text-xl font-semibold tracking-tight text-ink-2 sm:text-2xl">
                {ACCOUNT_COPY.orderPlacedMessage}
              </p>
            </div>
            <OrderDetails order={order} />
            <div className="mt-2 flex flex-wrap gap-3">
              <LocalizedClientLink
                href={ACCOUNT_COPY.viewProfileHref}
                className={buttonVariants({
                  variant: "primary",
                  size: "md",
                  shape: "pill",
                })}
                data-testid="view-profile-button"
              >
                {ACCOUNT_COPY.viewProfileCta}
              </LocalizedClientLink>
              <LocalizedClientLink
                href={CART_COPY.emptyHref}
                className={buttonVariants({
                  variant: "key",
                  size: "md",
                  shape: "pill",
                })}
              >
                {ACCOUNT_COPY.continueShopping}
              </LocalizedClientLink>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-8 border-t border-line pt-8">
            <section>
              <h2 className="mb-4 font-display text-xl font-bold tracking-tight text-ink">
                {ACCOUNT_COPY.summaryTitle}
              </h2>
              <Items order={order} />
              <CartTotals totals={order} />
            </section>
            <ShippingDetails order={order} />
            <PaymentDetails order={order} />
          </div>
        </div>
      </div>
    </div>
  )
}
