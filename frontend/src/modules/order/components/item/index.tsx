import { formatCartQuantity } from "@/lib/cart-page"
import { HttpTypes } from "@/types/domain"

import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import Thumbnail from "@modules/products/components/thumbnail"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem
  currencyCode: string
}

const Item = ({ item, currencyCode }: ItemProps) => {
  return (
    <li
      className="flex items-start gap-4 py-4 first:pt-0 last:pb-0 sm:gap-5"
      data-testid="product-row"
    >
      <div className="w-16 shrink-0 sm:w-20">
        <Thumbnail thumbnail={item.thumbnail} size="square" />
      </div>

      <div className="min-w-0 flex-1">
        <p
          className="line-clamp-2 text-sm font-bold leading-[1.38] text-ink sm:text-base"
          data-testid="product-name"
        >
          {item.product_title}
        </p>
        <LineItemOptions variant={item.variant} data-testid="product-variant" />
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate">
          <span className="font-semibold text-ink">
            <span data-testid="product-quantity">{formatCartQuantity(item.quantity)}</span>
          </span>
          <LineItemUnitPrice item={item} style="tight" currencyCode={currencyCode} />
        </p>
      </div>

      <div className="shrink-0 text-right">
        <LineItemPrice item={item} style="tight" currencyCode={currencyCode} />
      </div>
    </li>
  )
}

export default Item
