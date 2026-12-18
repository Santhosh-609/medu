import { HttpTypes } from "@/types/domain"
import { Text } from "@modules/common/components/ui"

type OrderDetailsProps = {
  order: HttpTypes.StoreOrder
  showStatus?: boolean
}

const OrderDetails = ({ order }: OrderDetailsProps) => {
  return (
    <div className="text-sm leading-7 text-ink-2">
      <Text>
        We have sent the order confirmation details to{" "}
        <span className="font-semibold text-ink" data-testid="order-email">
          {order.email}
        </span>
        .
      </Text>
      <Text className="mt-2">
        Order date:{" "}
        <span data-testid="order-date">{new Date(order.created_at).toDateString()}</span>
      </Text>
      <Text className="mt-2 font-semibold text-blue">
        Order number: <span data-testid="order-id">{order.display_id}</span>
      </Text>
    </div>
  )
}

export default OrderDetails
