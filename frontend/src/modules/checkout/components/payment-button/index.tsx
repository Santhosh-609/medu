"use client"

import { placeOrder } from "@lib/data/cart"
import { RAZORPAY_PROVIDER_ID } from "@lib/razorpay"
import { HttpTypes } from "@/types/domain"
import { Button } from "@modules/common/components/ui"
import React, { useState } from "react"
import ErrorMessage from "../error-message"
import RazorpayCheckout from "../razorpay-checkout"

type PaymentButtonProps = {
  cart: HttpTypes.StoreCart
  "data-testid": string
}

type PaymentSessionSummary = {
  status?: string
  provider_id?: string
}

const PaymentButton: React.FC<PaymentButtonProps> = ({
  cart,
  "data-testid": dataTestId,
}) => {
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const activeSession = cart?.payment_collection?.payment_sessions?.find(
    (paymentSession: PaymentSessionSummary) =>
      paymentSession.status === "pending"
  )

  if (activeSession?.provider_id === RAZORPAY_PROVIDER_ID) {
    return <RazorpayCheckout cart={cart} data-testid={dataTestId} />
  }

  const notReady =
    !cart ||
    !cart.shipping_address ||
    !cart.billing_address ||
    !cart.email ||
    (cart.shipping_methods?.length ?? 0) < 1

  const handlePayment = async () => {
    setSubmitting(true)
    setErrorMessage(null)
    await placeOrder()
      .catch((error: Error) => setErrorMessage(error.message))
      .finally(() => setSubmitting(false))
  }

  return (
    <>
      <Button
        disabled={notReady || submitting}
        isLoading={submitting}
        onClick={handlePayment}
        size="large"
        data-testid={dataTestId}
      >
        Place order
      </Button>
      <ErrorMessage error={errorMessage} data-testid="payment-error-message" />
    </>
  )
}

export default PaymentButton
