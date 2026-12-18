import { ACCOUNT_COPY } from "@/lib/account"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@/types/domain"
import { Text } from "@modules/common/components/ui"

type ShippingDetailsProps = {
  order: HttpTypes.StoreOrder
}

const ShippingDetails = ({ order }: ShippingDetailsProps) => {
  const address = order.shipping_address

  return (
    <div>
      <h2 className="font-display text-xl font-bold tracking-tight text-ink">
        {ACCOUNT_COPY.deliveryTitle}
      </h2>
      <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="min-w-0 flex flex-col" data-testid="shipping-address-summary">
          <Text className="txt-medium-plus mb-1 font-semibold text-ink">
            {ACCOUNT_COPY.shippingAddressLabel}
          </Text>
          <Text className="txt-medium text-ink-2">
            {address?.first_name} {address?.last_name}
          </Text>
          <Text className="txt-medium break-words text-ink-2">
            {address?.address_1} {address?.address_2}
          </Text>
          <Text className="txt-medium text-ink-2">
            {address?.postal_code}, {address?.city}
          </Text>
          <Text className="txt-medium text-ink-2">{address?.country_code?.toUpperCase()}</Text>
        </div>

        <div className="min-w-0 flex flex-col" data-testid="shipping-contact-summary">
          <Text className="txt-medium-plus mb-1 font-semibold text-ink">
            {ACCOUNT_COPY.contactLabel}
          </Text>
          <Text className="txt-medium break-all text-ink-2">{address?.phone}</Text>
          <Text className="txt-medium break-all text-ink-2">{order.email}</Text>
        </div>

        <div className="min-w-0 flex flex-col" data-testid="shipping-method-summary">
          <Text className="txt-medium-plus mb-1 font-semibold text-ink">
            {ACCOUNT_COPY.methodLabel}
          </Text>
          <Text className="txt-medium text-ink-2">
            {(order.shipping_methods?.[0] as { name?: string })?.name} (
            {convertToLocale({
              amount: order.shipping_methods?.[0]?.total ?? 0,
              currency_code: order.currency_code,
            })}
            )
          </Text>
        </div>
      </div>
    </div>
  )
}

export default ShippingDetails
