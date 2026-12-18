"use client"

import { useState } from "react"

import { buttonVariants } from "@/components/ui"
import { cn } from "@/lib/cn"
import { ACCOUNT_COPY } from "@/lib/account"
import { ORDER_TRACKING_COPY } from "@/lib/order-tracking"
import OrderTracker from "@modules/order/components/order-tracker"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@/types/domain"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: HttpTypes.StoreOrder[] | null
}

const Overview = ({ customer, orders }: OverviewProps) => {
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null)

  return (
    <div data-testid="overview-page-wrapper">
      <div className="hidden small:block">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
            <span data-testid="welcome-message" data-value={customer?.first_name}>
              {ACCOUNT_COPY.hello} {customer?.first_name}
            </span>
          </h1>
          <span className="text-sm text-ink-2">
            {ACCOUNT_COPY.signedInAs}{" "}
            <span
              className="font-semibold text-ink"
              data-testid="customer-email"
              data-value={customer?.email}
            >
              {customer?.email}
            </span>
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-card bg-surface p-5 shadow-float">
            <h3 className="font-display text-base font-bold text-ink">{ACCOUNT_COPY.profile}</h3>
            <div className="mt-2 flex items-end gap-x-2">
              <span
                className="font-display text-4xl font-bold leading-none text-blue"
                data-testid="customer-profile-completion"
                data-value={getProfileCompletion(customer)}
              >
                {getProfileCompletion(customer)}%
              </span>
              <span className="pb-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate">
                {ACCOUNT_COPY.completed}
              </span>
            </div>
          </div>

          <div className="rounded-card bg-surface p-5 shadow-float">
            <h3 className="font-display text-base font-bold text-ink">{ACCOUNT_COPY.addresses}</h3>
            <div className="mt-2 flex items-end gap-x-2">
              <span
                className="font-display text-4xl font-bold leading-none text-blue"
                data-testid="addresses-count"
                data-value={customer?.addresses?.length || 0}
              >
                {customer?.addresses?.length || 0}
              </span>
              <span className="pb-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate">
                {ACCOUNT_COPY.saved}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <h3 className="font-display text-xl font-bold tracking-tight text-ink">
            {ACCOUNT_COPY.recentOrders}
          </h3>
          <ul className="mt-4 flex flex-col gap-3" data-testid="orders-wrapper">
            {orders && orders.length > 0 ? (
              orders.slice(0, 5).map((order) => {
                const expanded = expandedOrderId === order.id
                return (
                  <li key={order.id} data-testid="order-wrapper" data-value={order.id}>
                    <div className="rounded-card bg-surface shadow-float transition-all duration-200 hover:shadow-float-hover">
                      <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
                        <LocalizedClientLink
                          href={`/account/orders/details/${order.id}`}
                          className="flex min-w-0 flex-1 items-center justify-between gap-3"
                        >
                          <span className="grid flex-1 grid-cols-3 gap-x-4 text-sm">
                            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate">
                              {ACCOUNT_COPY.datePlaced}
                            </span>
                            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate">
                              {ACCOUNT_COPY.orderNumber}
                            </span>
                            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate">
                              {ACCOUNT_COPY.totalAmount}
                            </span>
                            <span data-testid="order-created-date" className="text-ink-2">
                              {new Date(order.created_at).toDateString()}
                            </span>
                            <span
                              data-testid="order-id"
                              data-value={order.display_id}
                              className="font-semibold text-ink"
                            >
                              #{order.display_id}
                            </span>
                            <span data-testid="order-amount" className="font-semibold text-ink">
                              {convertToLocale({
                                amount: order.total,
                                currency_code: order.currency_code,
                              })}
                            </span>
                          </span>
                        </LocalizedClientLink>
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() => setExpandedOrderId(expanded ? null : order.id)}
                          className={cn(
                            buttonVariants({ variant: "outline", size: "sm", shape: "pill" }),
                            "shrink-0",
                          )}
                        >
                          {ORDER_TRACKING_COPY.title}
                        </button>
                      </div>
                      {expanded && (
                        <div className="border-t border-line px-4 pb-5 pt-4 sm:px-5">
                          <OrderTracker order={order} />
                        </div>
                      )}
                    </div>
                  </li>
                )
              })
            ) : (
              <span data-testid="no-orders-message" className="text-sm text-ink-2">
                {ACCOUNT_COPY.noRecentOrders}
              </span>
            )}
          </ul>
        </div>
      </div>
    </div>
  )
}

const getProfileCompletion = (customer: HttpTypes.StoreCustomer | null) => {
  let count = 0

  if (!customer) {
    return 0
  }

  if (customer.email) {
    count++
  }

  if (customer.first_name && customer.last_name) {
    count++
  }

  if (customer.phone) {
    count++
  }

  const billingAddress = customer.addresses?.find((addr) => addr.is_default_billing)

  if (billingAddress) {
    count++
  }

  return (count / 4) * 100
}

export default Overview
