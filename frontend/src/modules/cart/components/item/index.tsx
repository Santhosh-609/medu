"use client"

import { Minus, Plus } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui"
import { CART_COPY } from "@/lib/cart-page"
import { toastCartUpdated, toastRemovedFromCart } from "@/lib/toast"
import {
  PRODUCT_CARD_MAX_QUANTITY,
  productStepperButtonClass,
  productStepperClass,
  productStepperQuantityClass,
} from "@/lib/product-card"
import { deleteLineItem, updateLineItem } from "@lib/data/cart"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { HttpTypes } from "@/types/domain"
import { Table, Text } from "@modules/common/components/ui"
import ErrorMessage from "@modules/checkout/components/error-message"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Spinner from "@modules/common/icons/spinner"
import Thumbnail from "@modules/products/components/thumbnail"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem
  type?: "full" | "preview"
  currencyCode: string
}

/**
 * Cart line item. The "full" cart-page variant is a responsive flex row
 * (thumbnail, title/options, quantity stepper, unit + line prices,
 * remove) that never squeezes into a table on small screens; the
 * "preview" variant keeps the compact table row used in previews.
 */
const Item = ({ item, type = "full", currencyCode }: ItemProps) => {
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const changeQuantity = async (quantity: number) => {
    setError(null)
    setUpdating(true)

    await updateLineItem({
      lineId: item.id,
      quantity,
    })
      .then(() => toastCartUpdated())
      .catch((err) => {
        setError(err.message)
      })
      .finally(() => {
        setUpdating(false)
      })
  }

  const removeItem = async () => {
    setError(null)
    setUpdating(true)

    await deleteLineItem(item.id)
      .then(() => {
        notifyCartUpdated()
        toastRemovedFromCart()
      })
      .catch((err) => {
        setError(err.message)
        setUpdating(false)
      })
  }

  if (type === "preview") {
    return (
      <Table.Row className="w-full" data-testid="product-row">
        <Table.Cell className="!pl-0 p-4 w-24">
          <LocalizedClientLink href={`/products/${item.product_handle}`} className="flex w-16">
            <Thumbnail
              thumbnail={item.thumbnail}
              images={item.variant?.product?.images}
              size="square"
            />
          </LocalizedClientLink>
        </Table.Cell>

        <Table.Cell className="text-left">
          <Text className="txt-medium-plus text-ui-fg-base" data-testid="product-title">
            {item.product_title}
          </Text>
          <LineItemOptions variant={item.variant} data-testid="product-variant" />
        </Table.Cell>

        <Table.Cell className="!pr-0">
          <span className="flex flex-col items-end h-full justify-center !pr-0">
            <span className="flex gap-x-1 ">
              <Text className="text-ui-fg-muted">{item.quantity}x </Text>
              <LineItemUnitPrice item={item} style="tight" currencyCode={currencyCode} />
            </span>
            <LineItemPrice item={item} style="tight" currencyCode={currencyCode} />
          </span>
        </Table.Cell>
      </Table.Row>
    )
  }

  return (
    <li className="flex gap-4 py-5 first:pt-0 last:pb-0 sm:gap-5" data-testid="product-row">
      <LocalizedClientLink
        href={`/products/${item.product_handle}`}
        className="block w-20 shrink-0 sm:w-24"
      >
        <Thumbnail
          thumbnail={item.thumbnail}
          images={item.variant?.product?.images}
          size="square"
        />
      </LocalizedClientLink>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <LocalizedClientLink href={`/products/${item.product_handle}`}>
              <p
                className="line-clamp-2 font-body text-sm font-bold leading-[1.38] text-ink transition-colors hover:text-blue sm:text-base"
                data-testid="product-title"
              >
                {item.product_title}
              </p>
            </LocalizedClientLink>
            <LineItemOptions variant={item.variant} data-testid="product-variant" />
          </div>
          <div className="shrink-0 text-right">
            <LineItemPrice item={item} style="tight" currencyCode={currencyCode} />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className={productStepperClass()} data-testid="product-select-button">
            <Button
              variant="ghost"
              size="icon-sm"
              shape="pill"
              aria-label={CART_COPY.decrease}
              disabled={updating || item.quantity <= 1}
              onClick={() => changeQuantity(item.quantity - 1)}
              className={productStepperButtonClass()}
            >
              <Minus />
            </Button>
            <span className={productStepperQuantityClass()} aria-live="polite">
              {item.quantity}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              shape="pill"
              aria-label={CART_COPY.increase}
              disabled={updating || item.quantity >= PRODUCT_CARD_MAX_QUANTITY}
              onClick={() => changeQuantity(item.quantity + 1)}
              className={productStepperButtonClass()}
            >
              <Plus />
            </Button>
          </div>

          <span className="flex items-center gap-1.5 text-xs text-slate">
            <LineItemUnitPrice item={item} style="tight" currencyCode={currencyCode} />
          </span>

          <span className="ml-auto flex items-center gap-2">
            {updating && <Spinner />}
            <Button
              variant="ghost"
              size="sm"
              shape="pill"
              disabled={updating}
              onClick={removeItem}
              data-testid="product-delete-button"
              className="text-danger hover:bg-danger/10 hover:text-danger"
            >
              {CART_COPY.remove}
            </Button>
          </span>
        </div>
        <ErrorMessage error={error} data-testid="product-error-message" />
      </div>
    </li>
  )
}

export default Item
