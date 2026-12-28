import { createHmac, timingSafeEqual } from "crypto"

import type { BigNumberInput } from "@medusajs/framework/types"
import {
  BigNumber,
  MathBN,
  MedusaError,
  defaultCurrencies,
} from "@medusajs/framework/utils"

import {
  RAZORPAY_SUPPORTED_CURRENCY,
  RAZORPAY_WEBHOOK_EVENTS,
} from "./constants"

export function asRecord(
  value: unknown
): Record<string, unknown> | undefined {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return undefined
  }

  return value as Record<string, unknown>
}

export function getString(
  data: Record<string, unknown> | undefined,
  key: string
): string | undefined {
  const value = data?.[key]

  return typeof value === "string" && value.length > 0 ? value : undefined
}

export function requireString(
  data: Record<string, unknown> | undefined,
  key: string,
  context: string
): string {
  const value = getString(data, key)

  if (!value) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Missing "${key}" in ${context}`
    )
  }

  return value
}

export function requireNumber(
  data: Record<string, unknown> | undefined,
  key: string,
  context: string
): number {
  const value = data?.[key]

  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Missing or invalid "${key}" in ${context}`
    )
  }

  return value
}

export function requirePositiveInteger(
  data: Record<string, unknown> | undefined,
  key: string,
  context: string
): number {
  const value = requireNumber(data, key, context)

  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `"${key}" in ${context} must be a positive integer`
    )
  }

  return value
}

export function getHeaderValue(
  headers: Record<string, unknown> | undefined,
  name: string
): string | undefined {
  if (!headers) {
    return undefined
  }

  const target = name.toLowerCase()

  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() !== target) {
      continue
    }

    if (typeof value === "string") {
      return value
    }

    if (Array.isArray(value)) {
      return value.find((item): item is string => typeof item === "string")
    }
  }

  return undefined
}

export function assertSupportedCurrency(currencyCode: string): string {
  const code = currencyCode.toUpperCase()

  if (code !== RAZORPAY_SUPPORTED_CURRENCY) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Unsupported currency "${currencyCode}". Razorpay supports ${RAZORPAY_SUPPORTED_CURRENCY} only.`
    )
  }

  return code
}

function getCurrency(currencyCode: string) {
  const code = currencyCode.toUpperCase()
  const currency = defaultCurrencies[code]

  if (!currency) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Unknown currency code "${currencyCode}"`
    )
  }

  return { code, currency }
}

export function toMinorUnits(
  amount: BigNumberInput,
  currencyCode: string
): number {
  const { currency } = getCurrency(currencyCode)
  const factor = 10 ** currency.decimal_digits
  const scaled = MathBN.mult(new BigNumber(amount), factor)
  const scaledNumber = Number(scaled.toString())
  const result =
    currency.decimal_digits === 3
      ? Math.round(scaledNumber / 10) * 10
      : Math.round(scaledNumber)

  if (!Number.isSafeInteger(result)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Amount is not a safe integer in minor units for ${currencyCode}`
    )
  }

  if (result <= 0) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Amount must be greater than zero for ${currencyCode}`
    )
  }

  return result
}

export function toMajorUnits(
  minorAmount: number,
  currencyCode: string
): BigNumber {
  const { currency } = getCurrency(currencyCode)

  if (!Number.isSafeInteger(minorAmount) || minorAmount <= 0) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Amount must be a positive integer in minor units for ${currencyCode}`
    )
  }

  const major = MathBN.div(
    new BigNumber(minorAmount),
    10 ** currency.decimal_digits
  )

  return new BigNumber(major.toString())
}

function timingSafeHexEqual(expectedHex: string, receivedHex: string) {
  const expected = Buffer.from(expectedHex, "utf8")
  const received = Buffer.from(receivedHex, "utf8")

  if (expected.length !== received.length) {
    return false
  }

  return timingSafeEqual(expected, received)
}

export function verifyPaymentSignature(params: {
  orderId: string
  paymentId: string
  signature: string
  secret: string
}): boolean {
  if (!params.orderId || !params.paymentId || !params.signature || !params.secret) {
    return false
  }

  const expected = createHmac("sha256", params.secret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex")

  return timingSafeHexEqual(expected, params.signature.toLowerCase())
}

export function verifyWebhookSignature(params: {
  rawBody: string | Buffer
  signature: string | undefined
  secret: string
}): boolean {
  if (!params.signature || !params.secret) {
    return false
  }

  const body =
    typeof params.rawBody === "string"
      ? Buffer.from(params.rawBody, "utf8")
      : params.rawBody

  const expected = createHmac("sha256", params.secret)
    .update(body)
    .digest("hex")

  return timingSafeHexEqual(expected, params.signature.toLowerCase())
}

export function isSupportedWebhookEvent(eventName: string): boolean {
  return (
    eventName === RAZORPAY_WEBHOOK_EVENTS.PAYMENT_AUTHORIZED ||
    eventName === RAZORPAY_WEBHOOK_EVENTS.PAYMENT_CAPTURED ||
    eventName === RAZORPAY_WEBHOOK_EVENTS.PAYMENT_FAILED
  )
}
