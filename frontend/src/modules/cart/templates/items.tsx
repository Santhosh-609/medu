import repeat from "@lib/util/repeat"
import { HttpTypes } from "@/types/domain"

import Item from "@modules/cart/components/item"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"
import { CART_COPY, cartItemCountLabel } from "@/lib/cart-page"

type ItemsTemplateProps = {
  cart?: HttpTypes.StoreCart
}

const ItemsTemplate = ({ cart }: ItemsTemplateProps) => {
  const items = cart?.items
  const sorted = items
    ? [...items].sort((a, b) => ((a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1))
    : undefined

  return (
    <div>
      <div className="flex items-center gap-3">
        <h2 className="font-display text-xl font-bold tracking-tight text-ink">
          {CART_COPY.itemsHeading}
        </h2>
        {sorted && (
          <span className="rounded-circle bg-blue-tint px-2.5 py-1 text-xs font-bold text-blue">
            {cartItemCountLabel(sorted.length)}
          </span>
        )}
      </div>
      <ul className="mt-2 divide-y divide-line">
        {sorted
          ? sorted.map((item) => {
              return <Item key={item.id} item={item} currencyCode={cart?.currency_code ?? ""} />
            })
          : repeat(5).map((i) => {
              return <SkeletonLineItem key={i} />
            })}
      </ul>
    </div>
  )
}

export default ItemsTemplate
