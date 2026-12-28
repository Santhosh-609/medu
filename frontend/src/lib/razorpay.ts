export const RAZORPAY_PROVIDER_ID = "pp_razorpay_razorpay"

export const RAZORPAY_CHECKOUT_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js"

export const RAZORPAY_COPY = {
  title: "Razorpay",
  checkoutDescription: "Order payment",
  buttonLabel: "Place order",
  configError: "Razorpay is not configured. Please try again or choose another payment method.",
  sessionError: "Payment session is not ready. Please return to the payment step and try again.",
  loadError: "Unable to load Razorpay checkout. Please check your connection and try again.",
  paymentCancelled: "Payment was cancelled. You can try again.",
  paymentFailed: "Payment failed. Please try again or choose another payment method.",
  paymentIncomplete: "Payment response was incomplete. Please try again.",
  genericError: "Something went wrong while processing your payment. Please try again.",
} as const

export type RazorpaySuccessResponse = {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

export type RazorpayFailureResponse = {
  error?: {
    code?: string
    description?: string
    reason?: string
    step?: string
    source?: string
    metadata?: {
      order_id?: string
      payment_id?: string
    }
  }
}

export type RazorpayPrefill = {
  name?: string
  email?: string
  contact?: string
}

export type RazorpayCheckoutOptions = {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  notes: Record<string, string>
  prefill?: RazorpayPrefill
  handler: (response: RazorpaySuccessResponse) => void | Promise<void>
  modal?: {
    ondismiss?: () => void
    escape?: boolean
    backdropclose?: boolean
  }
}

export type RazorpayInstance = {
  open: () => void
  on: (event: "payment.failed", handler: (response: RazorpayFailureResponse) => void) => void
}

export type RazorpayConstructor = new (options: RazorpayCheckoutOptions) => RazorpayInstance

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor
  }
}

let checkoutScriptPromise: Promise<RazorpayConstructor> | null = null

export const getRazorpayKeyId = (): string => {
  const key = import.meta.env.VITE_RAZORPAY_KEY_ID
  return typeof key === "string" ? key.trim() : ""
}

export const getRazorpayErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message
  }

  if (typeof error === "string" && error.trim().length > 0) {
    return error
  }

  return fallback
}

export const loadRazorpayCheckout = (): Promise<RazorpayConstructor> => {
  if (typeof window === "undefined") {
    return Promise.reject(new Error(RAZORPAY_COPY.loadError))
  }

  if (window.Razorpay) {
    return Promise.resolve(window.Razorpay)
  }

  if (checkoutScriptPromise) {
    return checkoutScriptPromise
  }

  checkoutScriptPromise = new Promise<RazorpayConstructor>((resolve, reject) => {
    const script = document.createElement("script")
    script.src = RAZORPAY_CHECKOUT_SCRIPT_URL
    script.async = true
    script.dataset.razorpayCheckout = "true"

    const fail = () => {
      checkoutScriptPromise = null
      script.remove()
      reject(new Error(RAZORPAY_COPY.loadError))
    }

    script.onload = () => {
      if (window.Razorpay) {
        resolve(window.Razorpay)
      } else {
        fail()
      }
    }
    script.onerror = fail

    document.head.appendChild(script)
  })

  return checkoutScriptPromise
}
