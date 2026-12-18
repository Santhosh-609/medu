"use client"

import { buttonVariants } from "@/components/ui"
import { ACCOUNT_COPY } from "@/lib/account"
import { CART_COPY } from "@/lib/cart-page"

import OrderCard from "../order-card"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@/types/domain"

const OrderOverview = ({ orders }: { orders: HttpTypes.StoreOrder[] }) => {
  if (orders?.length) {
    return (
      <div className="flex w-full flex-col gap-4">
        {orders.map((o) => (
          <OrderCard key={o.id} order={o} />
        ))}
      </div>
    )
  }

  return (
    <div
      className="w-full rounded-panel bg-blue-panel p-10 text-center shadow-panel sm:p-16"
      data-testid="no-orders-container"
    >
      <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
        {ACCOUNT_COPY.noOrdersTitle}
      </h2>
      <p className="mt-2 text-sm text-ink-2 sm:text-base">{ACCOUNT_COPY.noOrdersText}</p>
      <LocalizedClientLink
        href={CART_COPY.emptyHref}
        data-testid="continue-shopping-button"
        className={buttonVariants({
          variant: "primary",
          size: "md",
          shape: "pill",
          className: "mt-6",
        })}
      >
        {ACCOUNT_COPY.continueShopping}
      </LocalizedClientLink>
    </div>
  )
}

export default OrderOverview
