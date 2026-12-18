"use client"

import { ArrowLeft } from "@/components/icons"
import { buttonVariants } from "@/components/ui"
import { ACCOUNT_COPY } from "@/lib/account"
import { HttpTypes } from "@/types/domain"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Items from "@modules/order/components/items"
import OrderDetails from "@modules/order/components/order-details"
import OrderSummary from "@modules/order/components/order-summary"
import OrderTracker from "@modules/order/components/order-tracker"
import ShippingDetails from "@modules/order/components/shipping-details"
import React from "react"

type OrderDetailsTemplateProps = {
  order: HttpTypes.StoreOrder
}

const OrderDetailsTemplate: React.FC<OrderDetailsTemplateProps> = ({ order }) => {
  return (
    <div className="flex flex-col justify-center gap-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
          {ACCOUNT_COPY.orderDetailsTitle}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <LocalizedClientLink
            href="/account/orders"
            className={buttonVariants({ variant: "outline", size: "sm", shape: "pill" })}
            data-testid="back-to-overview-button"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {ACCOUNT_COPY.backToOverview}
          </LocalizedClientLink>
        </div>
      </div>
      <div
        className="flex flex-col divide-y divide-line overflow-hidden rounded-card bg-surface shadow-float"
        data-testid="order-details-container"
      >
        <div className="p-5 sm:p-6">
          <OrderDetails order={order} showStatus />
        </div>
        <div className="p-5 sm:p-6">
          <OrderTracker order={order} />
        </div>
        <div className="p-5 sm:p-6">
          <Items order={order} />
        </div>
        <div className="p-5 sm:p-6">
          <ShippingDetails order={order} />
        </div>
        <div className="p-5 sm:p-6">
          <OrderSummary order={order} />
        </div>
      </div>
    </div>
  )
}

export default OrderDetailsTemplate
