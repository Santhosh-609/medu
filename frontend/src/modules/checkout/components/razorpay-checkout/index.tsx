"use client"

import { placeOrder } from "@lib/data/cart"
import { updatePaymentSessionClientData } from "@lib/data/payment"
import {
  getRazorpayErrorMessage,
  getRazorpayKeyId,
  loadRazorpayCheckout,
  RAZORPAY_COPY,
  RAZORPAY_PROVIDER_ID,
  type RazorpayFailureResponse,
  type RazorpayPrefill,
  type RazorpaySuccessResponse,
} from "@lib/razorpay"
import { STORE_NAME } from "@lib/util/site"
import { Button } from "@modules/common/components/ui"
import { HttpTypes } from "@/types/domain"
import React, { useRef, useState } from "react"
import ErrorMessage from "../error-message"

type RazorpaySessionData = {
  razorpay_order_id?: unknown
  amount_in_minor?: unknown
  currency_code?: unknown
  session_id?: unknown
}

type RazorpayPaymentSession = {
  id?: string
  provider_id?: string
  status?: string
  data?: RazorpaySessionData | null
}

type RazorpayPaymentCollection = {
  id?: string
  payment_sessions?: RazorpayPaymentSession[] | null
}

type RazorpayCart = {
  email?: string | null
  shipping_address?: HttpTypes.StoreCartAddress | null
  billing_address?: HttpTypes.StoreCartAddress | null
  shipping_methods?: unknown[] | null
  payment_collection?: RazorpayPaymentCollection | null
}

type RazorpayCheckoutProps = {
  cart: HttpTypes.StoreCart
  "data-testid"?: string
}

const readString = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined

const readAmount = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isInteger(value) && value > 0 ? value : undefined

const buildPrefill = (cart: RazorpayCart): RazorpayPrefill => {
  const shipping = cart.shipping_address
  const billing = cart.billing_address
  const address = shipping ?? billing
  const name = [address?.first_name, address?.last_name]
    .filter((part): part is string => Boolean(part && String(part).trim()))
    .join(" ")
    .trim()
  const email = readString(cart.email)
  const contact = readString(address?.phone) ?? readString(billing?.phone)

  return {
    ...(name ? { name } : {}),
    ...(email ? { email } : {}),
    ...(contact ? { contact } : {}),
  }
}

const RazorpayCheckout: React.FC<RazorpayCheckoutProps> = ({ cart, "data-testid": dataTestId }) => {
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const completingRef = useRef(false)

  const typedCart = cart as RazorpayCart
  const paymentCollection = typedCart.payment_collection
  const session = paymentCollection?.payment_sessions?.find(
    (candidate) => candidate.provider_id === RAZORPAY_PROVIDER_ID && candidate.status === "pending",
  )
  const sessionId = session?.id
  const orderId = readString(session?.data?.razorpay_order_id)
  const amount = readAmount(session?.data?.amount_in_minor)
  const currency = readString(session?.data?.currency_code)
  const keyId = getRazorpayKeyId()

  const notReady =
    !cart ||
    !typedCart.shipping_address ||
    !typedCart.billing_address ||
    !typedCart.email ||
    (typedCart.shipping_methods?.length ?? 0) < 1

  const missingSession = !paymentCollection?.id || !sessionId || !orderId || !amount || !currency

  const configurationError = !keyId
    ? RAZORPAY_COPY.configError
    : missingSession
      ? RAZORPAY_COPY.sessionError
      : null

  const handleSuccess = async (response: RazorpaySuccessResponse) => {
    completingRef.current = true
    setErrorMessage(null)
    setSubmitting(true)

    try {
      if (!paymentCollection?.id || !sessionId) {
        throw new Error(RAZORPAY_COPY.sessionError)
      }

      const paymentId = readString(response.razorpay_payment_id)
      const responseOrderId = readString(response.razorpay_order_id)
      const signature = readString(response.razorpay_signature)

      if (!paymentId || !responseOrderId || !signature) {
        throw new Error(RAZORPAY_COPY.paymentIncomplete)
      }

      let clientDataError: unknown
      try {
        await updatePaymentSessionClientData(cart, sessionId, {
          razorpay_payment_id: paymentId,
          razorpay_order_id: responseOrderId,
          razorpay_signature: signature,
        })
      } catch (error) {
        // A webhook can authorize the session and complete the cart before
        // this update arrives, making the session no longer updatable. Always
        // try to place/confirm the order when client data cannot be saved.
        clientDataError = error
      }

      try {
        await placeOrder()
      } catch (error) {
        throw clientDataError ?? error
      }
    } catch (error) {
      completingRef.current = false
      setErrorMessage(getRazorpayErrorMessage(error, RAZORPAY_COPY.genericError))
    } finally {
      setSubmitting(false)
    }
  }

  const handleFailure = (response: RazorpayFailureResponse) => {
    const description = readString(response.error?.description)
    setErrorMessage(description ?? RAZORPAY_COPY.paymentFailed)
    setSubmitting(false)
  }

  const handleDismiss = () => {
    if (completingRef.current) {
      return
    }

    setErrorMessage((previous) => previous ?? RAZORPAY_COPY.paymentCancelled)
    setSubmitting(false)
  }

  const handlePayment = async () => {
    if (configurationError) {
      setErrorMessage(configurationError)
      return
    }

    if (notReady || !paymentCollection?.id || !sessionId || !orderId || !amount || !currency) {
      return
    }

    setErrorMessage(null)
    setSubmitting(true)
    completingRef.current = false

    try {
      const RazorpayCheckoutConstructor = await loadRazorpayCheckout()
      const instance = new RazorpayCheckoutConstructor({
        key: keyId,
        amount,
        currency,
        name: STORE_NAME,
        description: RAZORPAY_COPY.checkoutDescription,
        order_id: orderId,
        notes: { session_id: sessionId },
        prefill: buildPrefill(typedCart),
        handler: (response) => {
          void handleSuccess(response)
        },
        modal: {
          ondismiss: handleDismiss,
          escape: true,
          backdropclose: false,
        },
      })

      instance.on("payment.failed", handleFailure)
      instance.open()
    } catch (error) {
      setSubmitting(false)
      setErrorMessage(getRazorpayErrorMessage(error, RAZORPAY_COPY.loadError))
    }
  }

  return (
    <>
      <Button
        disabled={notReady || submitting || Boolean(configurationError)}
        isLoading={submitting}
        onClick={() => {
          void handlePayment()
        }}
        size="large"
        data-testid={dataTestId}
      >
        {RAZORPAY_COPY.buttonLabel}
      </Button>
      <ErrorMessage
        error={errorMessage ?? configurationError}
        data-testid="payment-error-message"
      />
    </>
  )
}

export default RazorpayCheckout
