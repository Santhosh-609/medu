import { HttpTypes } from "@/types/domain"

import Item from "@modules/order/components/item"

type ItemsProps = {
  order: HttpTypes.StoreOrder
}

const Items = ({ order }: ItemsProps) => {
  const items = order.items
    ? [...order.items].sort((a, b) => ((a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1))
    : []

  return (
    <ul className="divide-y divide-line" data-testid="products-table">
      {items.map((item) => {
        return <Item key={item.id} item={item} currencyCode={order.currency_code} />
      })}
    </ul>
  )
}

export default Items
