import { useMemo } from "react"

import { buttonVariants } from "@/components/ui"
import { ACCOUNT_COPY } from "@/lib/account"
import { ORDER_TRACKING_COPY } from "@/lib/order-tracking"
import Thumbnail from "@modules/products/components/thumbnail"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@/types/domain"

type OrderCardProps = {
  order: HttpTypes.StoreOrder
}

const OrderCard = ({ order }: OrderCardProps) => {
  const numberOfLines = useMemo(() => {
    return (
      order.items?.reduce((acc, item) => {
        return acc + item.quantity
      }, 0) ?? 0
    )
  }, [order])

  const numberOfProducts = useMemo(() => {
    return order.items?.length ?? 0
  }, [order])

  return (
    <article className="rounded-card bg-surface p-4 shadow-float sm:p-5" data-testid="order-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-display text-lg font-bold tracking-tight text-ink">
          #<span data-testid="order-display-id">{order.display_id}</span>
        </p>
        <p className="flex flex-wrap items-center gap-x-3 text-sm text-slate">
          <span data-testid="order-created-at">{new Date(order.created_at).toDateString()}</span>
          <span aria-hidden="true" className="size-1 rounded-circle bg-slate/50" />
          <span data-testid="order-amount" className="font-semibold text-ink">
            {convertToLocale({
              amount: order.total,
              currency_code: order.currency_code,
            })}
          </span>
          <span aria-hidden="true" className="size-1 rounded-circle bg-slate/50" />
          <span>{`${numberOfLines} ${numberOfLines > 1 ? "items" : "item"}`}</span>
        </p>
      </div>
      <div className="my-4 grid grid-cols-2 gap-4 small:grid-cols-4">
        {order.items?.slice(0, 3).map((i) => {
          return (
            <div key={i.id} className="flex flex-col gap-y-2" data-testid="order-item">
              <Thumbnail thumbnail={i.thumbnail} images={[]} size="full" />
              <div className="flex items-center text-sm text-ink-2">
                <span className="font-semibold text-ink" data-testid="item-title">
                  {i.title}
                </span>
                <span className="ml-2">x</span>
                <span data-testid="item-quantity">{i.quantity}</span>
              </div>
            </div>
          )
        })}
        {numberOfProducts > 4 && (
          <div className="flex h-full w-full flex-col items-center justify-center">
            <span className="text-sm text-ink-2">+ {numberOfLines - 4}</span>
            <span className="text-sm text-ink-2">more</span>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <LocalizedClientLink
          href={`/account/orders/details/${order.id}#order-tracking`}
          data-testid="order-track-link"
          className={buttonVariants({ variant: "primary", size: "sm", shape: "pill" })}
        >
          {ORDER_TRACKING_COPY.title}
        </LocalizedClientLink>
        <LocalizedClientLink
          href={`/account/orders/details/${order.id}`}
          data-testid="order-details-link"
          className={buttonVariants({ variant: "outline", size: "sm", shape: "pill" })}
        >
          {ACCOUNT_COPY.seeDetails}
        </LocalizedClientLink>
      </div>
    </article>
  )
}

export default OrderCard
