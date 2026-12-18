import { ACCOUNT_COPY } from "@/lib/account"
import { getPaymentInfo } from "@lib/constants"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@/types/domain"
import { Text } from "@modules/common/components/ui"

type PaymentDetailsProps = {
  order: HttpTypes.StoreOrder
}

const PaymentDetails = ({ order }: PaymentDetailsProps) => {
  const payment = order.payment_collections?.[0].payments?.[0]

  return (
    <div>
      <h2 className="font-display text-xl font-bold tracking-tight text-ink">
        {ACCOUNT_COPY.paymentTitle}
      </h2>
      {payment && (
        <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-[1fr_2fr]">
          <div className="min-w-0 flex flex-col">
            <Text className="txt-medium-plus mb-1 font-semibold text-ink">
              {ACCOUNT_COPY.paymentMethodLabel}
            </Text>
            <Text className="txt-medium break-words text-ink-2" data-testid="payment-method">
              {getPaymentInfo(payment.provider_id)?.title || payment.provider_id}
            </Text>
          </div>
          <div className="min-w-0 flex flex-col">
            <Text className="txt-medium-plus mb-1 font-semibold text-ink">
              {ACCOUNT_COPY.paymentDetailsLabel}
            </Text>
            <div className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
              <span className="flex h-7 w-fit items-center rounded-field bg-well p-2 shadow-sink">
                {getPaymentInfo(payment.provider_id)?.icon}
              </span>
              <Text data-testid="payment-amount">
                {`${convertToLocale({
                  amount: payment.amount,
                  currency_code: order.currency_code,
                })} paid at ${new Date(payment.created_at ?? "").toLocaleString()}`}
              </Text>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PaymentDetails
