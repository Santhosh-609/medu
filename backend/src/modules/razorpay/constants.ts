export const RAZORPAY_PROVIDER_IDENTIFIER = "razorpay"
export const RAZORPAY_SUPPORTED_CURRENCY = "INR"

export const RAZORPAY_WEBHOOK_EVENTS = {
  PAYMENT_AUTHORIZED: "payment.authorized",
  PAYMENT_CAPTURED: "payment.captured",
  PAYMENT_FAILED: "payment.failed",
} as const

export const RAZORPAY_SESSION_DATA_KEYS = {
  SESSION_ID: "session_id",
  ORDER_ID: "razorpay_order_id",
  PAYMENT_ID: "razorpay_payment_id",
  SIGNATURE: "razorpay_signature",
  STATUS: "status",
  CURRENCY_CODE: "currency_code",
  AMOUNT_IN_MINOR: "amount_in_minor",
  REFUND_IDS: "refund_ids",
  CLIENT: "client",
} as const

export const RAZORPAY_CLIENT_DATA_KEYS = {
  PAYMENT_ID: "razorpay_payment_id",
  ORDER_ID: "razorpay_order_id",
  SIGNATURE: "razorpay_signature",
} as const

export const RAZORPAY_HEADERS = {
  WEBHOOK_SIGNATURE: "x-razorpay-signature",
  WEBHOOK_EVENT_ID: "x-razorpay-event-id",
  ACCOUNT: "X-Razorpay-Account",
} as const

export const RAZORPAY_STATUS = {
  CAPTURED: "captured",
  AUTHORIZED: "authorized",
  PENDING: "pending",
  FAILED: "failed",
  REFUNDED: "refunded",
  CREATED: "created",
  ATTEMPTED: "attempted",
  PAID: "paid",
} as const
