import { CreditCard } from "@/components/icons"
import React from "react"

import { RAZORPAY_COPY, RAZORPAY_PROVIDER_ID } from "./razorpay"

/** Payment providers supported by the storefront. */
export const paymentInfoMap: Record<
  string,
  { title: string; icon: React.JSX.Element }
> = {
  pp_system_default: {
    title: "Manual Payment",
    icon: <CreditCard />,
  },
  [RAZORPAY_PROVIDER_ID]: {
    title: RAZORPAY_COPY.title,
    icon: <CreditCard />,
  },
}

export const getPaymentInfo = (providerId?: string) =>
  providerId ? paymentInfoMap[providerId] : undefined

export const isManual = (providerId?: string) =>
  providerId?.startsWith("pp_system_default") ?? false
