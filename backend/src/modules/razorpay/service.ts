import Razorpay from "razorpay"

import type {
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
  CancelPaymentInput,
  CancelPaymentOutput,
  CapturePaymentInput,
  CapturePaymentOutput,
  DeletePaymentInput,
  DeletePaymentOutput,
  GetPaymentStatusInput,
  GetPaymentStatusOutput,
  InitiatePaymentInput,
  InitiatePaymentOutput,
  Logger,
  ProviderWebhookPayload,
  RefundPaymentInput,
  RefundPaymentOutput,
  RetrievePaymentInput,
  RetrievePaymentOutput,
  UpdatePaymentInput,
  UpdatePaymentOutput,
  WebhookActionResult,
} from "@medusajs/framework/types"
import {
  AbstractPaymentProvider,
  BigNumber,
  MedusaError,
  PaymentActions,
} from "@medusajs/framework/utils"

import {
  RAZORPAY_CLIENT_DATA_KEYS,
  RAZORPAY_HEADERS,
  RAZORPAY_PROVIDER_IDENTIFIER,
  RAZORPAY_SESSION_DATA_KEYS,
  RAZORPAY_STATUS,
  RAZORPAY_WEBHOOK_EVENTS,
} from "./constants"
import {
  asRecord,
  assertSupportedCurrency,
  getHeaderValue,
  getString,
  requirePositiveInteger,
  requireString,
  toMajorUnits,
  toMinorUnits,
  verifyPaymentSignature,
  verifyWebhookSignature,
} from "./utils"

export type Options = {
  key_id: string
  key_secret: string
  webhook_secret: string
  auto_capture?: boolean
  razorpay_account?: string
}

type ResolvedOptions = Options & {
  auto_capture: boolean
}

type InjectedDependencies = {
  logger: Logger
}

type RazorpayClient = InstanceType<typeof Razorpay>

type RazorpayOrder = {
  id: string
  status: string
  receipt?: string
  notes?: Record<string, string | number | null>
}

type RazorpayPayment = {
  id: string
  order_id: string
  amount: number | string
  currency: string
  status: string
  notes?: Record<string, string | number | null>
}

type RazorpayRefund = {
  id: string
}

const PAYMENT_SESSION_CONTEXT = "payment session data"
const PAYMENT_CONTEXT = "payment data"
const CLIENT_DATA_CONTEXT = "Razorpay client data"

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  if (typeof error === "string") {
    return error
  }

  return "Unknown Razorpay API error"
}

function getNumericValue(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value
  }

  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) {
      return parsed
    }
  }

  return undefined
}

function mapPaymentStatus(
  status: string
): GetPaymentStatusOutput["status"] {
  switch (status) {
    case RAZORPAY_STATUS.CAPTURED:
      return "captured"
    case RAZORPAY_STATUS.AUTHORIZED:
      return "authorized"
    case RAZORPAY_STATUS.FAILED:
      return "error"
    case RAZORPAY_STATUS.REFUNDED:
      return "captured"
    case RAZORPAY_STATUS.CREATED:
    case RAZORPAY_STATUS.PENDING:
    default:
      return "pending"
  }
}

function mapOrderStatus(status: string): GetPaymentStatusOutput["status"] {
  switch (status) {
    case RAZORPAY_STATUS.PAID:
      return "authorized"
    case RAZORPAY_STATUS.CREATED:
    case RAZORPAY_STATUS.ATTEMPTED:
    default:
      return "pending"
  }
}

function mapWebhookEvent(
  eventName: string
): WebhookActionResult["action"] | undefined {
  switch (eventName) {
    case RAZORPAY_WEBHOOK_EVENTS.PAYMENT_AUTHORIZED:
      return PaymentActions.AUTHORIZED
    case RAZORPAY_WEBHOOK_EVENTS.PAYMENT_CAPTURED:
      return PaymentActions.SUCCESSFUL
    case RAZORPAY_WEBHOOK_EVENTS.PAYMENT_FAILED:
      return PaymentActions.FAILED
    default:
      return undefined
  }
}

class RazorpayPaymentProviderService extends AbstractPaymentProvider<Options> {
  static identifier = RAZORPAY_PROVIDER_IDENTIFIER

  protected logger_: Logger
  protected options_: ResolvedOptions
  protected client_: RazorpayClient

  static validateOptions(options: Record<string, unknown>): void {
    const requiredOptions = ["key_id", "key_secret", "webhook_secret"] as const

    for (const optionName of requiredOptions) {
      const value = options[optionName]

      if (typeof value !== "string" || value.trim().length === 0) {
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          `Razorpay payment provider requires the "${optionName}" option`
        )
      }
    }
  }

  constructor(container: InjectedDependencies, options: Options) {
    super(container, options)

    RazorpayPaymentProviderService.validateOptions({ ...options })

    this.logger_ = container.logger
    this.options_ = {
      ...options,
      auto_capture: options.auto_capture !== false,
    }
    this.client_ = new Razorpay({
      key_id: this.options_.key_id,
      key_secret: this.options_.key_secret,
      headers: this.options_.razorpay_account
        ? { [RAZORPAY_HEADERS.ACCOUNT]: this.options_.razorpay_account }
        : undefined,
    })
  }

  private buildError_(message: string, error: unknown): MedusaError {
    if (error instanceof MedusaError) {
      return error
    }

    return new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      `${message}: ${getErrorMessage(error)}`
    )
  }

  private async createOrder_(
    sessionId: string,
    amountInMinor: number,
    currencyCode: string
  ): Promise<RazorpayOrder> {
    try {
      return await this.client_.orders.create({
        amount: amountInMinor,
        currency: currencyCode,
        receipt: sessionId,
        notes: { [RAZORPAY_SESSION_DATA_KEYS.SESSION_ID]: sessionId },
        ...(this.options_.auto_capture
          ? {}
          : {
              payment: {
                capture: "manual" as const,
                capture_options: {
                  automatic_expiry_period: 0,
                  manual_expiry_period: 7200,
                  refund_speed: "normal" as const,
                },
              },
            }),
      })
    } catch (error) {
      throw this.buildError_("Failed to create Razorpay order", error)
    }
  }

  private async fetchPayment_(paymentId: string): Promise<RazorpayPayment> {
    try {
      return await this.client_.payments.fetch(paymentId)
    } catch (error) {
      throw this.buildError_("Failed to fetch Razorpay payment", error)
    }
  }

  private async fetchOrder_(orderId: string): Promise<RazorpayOrder> {
    try {
      return await this.client_.orders.fetch(orderId)
    } catch (error) {
      throw this.buildError_("Failed to fetch Razorpay order", error)
    }
  }

  private async fetchOrderPayments_(orderId: string): Promise<RazorpayPayment[]> {
    try {
      const response = await this.client_.orders.fetchPayments(orderId)

      return Array.isArray(response?.items)
        ? response.items.map((item) => ({
            id: item.id,
            order_id: item.order_id,
            amount: item.amount,
            currency: item.currency,
            status: item.status,
            notes: item.notes,
          }))
        : []
    } catch (error) {
      throw this.buildError_("Failed to fetch Razorpay order payments", error)
    }
  }

  private async resolveAuthorizedPaymentForOrder_(
    orderId: string,
    amountInMinor: number,
    currencyCode: string
  ): Promise<RazorpayPayment | undefined> {
    const payments = await this.fetchOrderPayments_(orderId)
    const matching = payments.filter((payment) => {
      const paymentAmount = getNumericValue(payment.amount)

      return (
        payment.order_id === orderId &&
        paymentAmount === amountInMinor &&
        typeof payment.currency === "string" &&
        payment.currency.toUpperCase() === currencyCode &&
        (payment.status === RAZORPAY_STATUS.AUTHORIZED ||
          payment.status === RAZORPAY_STATUS.CAPTURED)
      )
    })

    return (
      matching.find(
        (payment) => payment.status === RAZORPAY_STATUS.CAPTURED
      ) ?? matching[0]
    )
  }

  private async captureOrConfirm_(
    paymentId: string,
    amountInMinor: number,
    currencyCode: string
  ): Promise<void> {
    try {
      await this.client_.payments.capture(
        paymentId,
        amountInMinor,
        currencyCode
      )
    } catch (error) {
      // The payment may have been captured concurrently (e.g. by a dashboard
      // auto-capture setting or a webhook). Re-fetch before reporting failure.
      try {
        const payment = await this.client_.payments.fetch(paymentId)
        if (payment.status === RAZORPAY_STATUS.CAPTURED) {
          return
        }
      } catch {
        // Preserve the original capture error below.
      }

      throw this.buildError_("Failed to capture Razorpay payment", error)
    }
  }

  private async resolveWebhookSessionId_(
    paymentEntity: Record<string, unknown>
  ): Promise<string | undefined> {
    const notes = asRecord(paymentEntity.notes)
    const directSessionId = getString(
      notes,
      RAZORPAY_SESSION_DATA_KEYS.SESSION_ID
    )

    if (directSessionId) {
      return directSessionId
    }

    const orderId = getString(paymentEntity, "order_id")
    if (!orderId) {
      return undefined
    }

    try {
      const order = await this.client_.orders.fetch(orderId)
      const orderNotes = asRecord(order.notes)
      const noteSessionId = getString(
        orderNotes,
        RAZORPAY_SESSION_DATA_KEYS.SESSION_ID
      )

      if (noteSessionId) {
        return noteSessionId
      }

      return typeof order.receipt === "string" && order.receipt.length > 0
        ? order.receipt
        : undefined
    } catch {
      return undefined
    }
  }

  async initiatePayment(
    input: InitiatePaymentInput
  ): Promise<InitiatePaymentOutput> {
    const sessionId = requireString(
      input.data,
      RAZORPAY_SESSION_DATA_KEYS.SESSION_ID,
      PAYMENT_SESSION_CONTEXT
    )
    const currencyCode = assertSupportedCurrency(input.currency_code)
    const amountInMinor = toMinorUnits(input.amount, currencyCode)
    const order = await this.createOrder_(
      sessionId,
      amountInMinor,
      currencyCode
    )

    return {
      id: order.id,
      data: {
        [RAZORPAY_SESSION_DATA_KEYS.SESSION_ID]: sessionId,
        [RAZORPAY_SESSION_DATA_KEYS.ORDER_ID]: order.id,
        [RAZORPAY_SESSION_DATA_KEYS.STATUS]: order.status,
        [RAZORPAY_SESSION_DATA_KEYS.CURRENCY_CODE]: currencyCode,
        [RAZORPAY_SESSION_DATA_KEYS.AMOUNT_IN_MINOR]: amountInMinor,
      },
    }
  }

  async updatePayment(
    input: UpdatePaymentInput
  ): Promise<UpdatePaymentOutput> {
    const data = input.data ?? {}
    const currencyCode = assertSupportedCurrency(input.currency_code)

    if (data[RAZORPAY_SESSION_DATA_KEYS.CLIENT] !== undefined) {
      const client = asRecord(data[RAZORPAY_SESSION_DATA_KEYS.CLIENT])

      if (!client) {
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          "Invalid Razorpay client data"
        )
      }

      const paymentId = requireString(
        client,
        RAZORPAY_CLIENT_DATA_KEYS.PAYMENT_ID,
        CLIENT_DATA_CONTEXT
      )
      const clientOrderId = requireString(
        client,
        RAZORPAY_CLIENT_DATA_KEYS.ORDER_ID,
        CLIENT_DATA_CONTEXT
      )
      const signature = requireString(
        client,
        RAZORPAY_CLIENT_DATA_KEYS.SIGNATURE,
        CLIENT_DATA_CONTEXT
      )
      const storedOrderId = requireString(
        data,
        RAZORPAY_SESSION_DATA_KEYS.ORDER_ID,
        PAYMENT_SESSION_CONTEXT
      )

      if (clientOrderId !== storedOrderId) {
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          "Razorpay order id does not match the payment session"
        )
      }

      const sessionData = { ...data }
      delete sessionData[RAZORPAY_SESSION_DATA_KEYS.CLIENT]

      return {
        data: {
          ...sessionData,
          [RAZORPAY_SESSION_DATA_KEYS.PAYMENT_ID]: paymentId,
          [RAZORPAY_SESSION_DATA_KEYS.SIGNATURE]: signature,
        },
      }
    }

    const amountInMinor = toMinorUnits(input.amount, currencyCode)
    const storedCurrency =
      typeof data[RAZORPAY_SESSION_DATA_KEYS.CURRENCY_CODE] === "string"
        ? (
            data[RAZORPAY_SESSION_DATA_KEYS.CURRENCY_CODE] as string
          ).toUpperCase()
        : undefined
    const storedAmount = getNumericValue(
      data[RAZORPAY_SESSION_DATA_KEYS.AMOUNT_IN_MINOR]
    )

    if (storedCurrency !== currencyCode || storedAmount !== amountInMinor) {
      const sessionId = requireString(
        data,
        RAZORPAY_SESSION_DATA_KEYS.SESSION_ID,
        PAYMENT_SESSION_CONTEXT
      )
      const order = await this.createOrder_(
        sessionId,
        amountInMinor,
        currencyCode
      )

      return {
        data: {
          [RAZORPAY_SESSION_DATA_KEYS.SESSION_ID]: sessionId,
          [RAZORPAY_SESSION_DATA_KEYS.ORDER_ID]: order.id,
          [RAZORPAY_SESSION_DATA_KEYS.STATUS]: order.status,
          [RAZORPAY_SESSION_DATA_KEYS.CURRENCY_CODE]: currencyCode,
          [RAZORPAY_SESSION_DATA_KEYS.AMOUNT_IN_MINOR]: amountInMinor,
          // The Payment module merges session data objects when persisting
          // updates, so explicitly reset stale client payment fields.
          [RAZORPAY_SESSION_DATA_KEYS.PAYMENT_ID]: null,
          [RAZORPAY_SESSION_DATA_KEYS.SIGNATURE]: null,
        },
      }
    }

    return { data }
  }

  async authorizePayment(
    input: AuthorizePaymentInput
  ): Promise<AuthorizePaymentOutput> {
    const data = input.data ?? {}
    const orderId = requireString(
      data,
      RAZORPAY_SESSION_DATA_KEYS.ORDER_ID,
      PAYMENT_SESSION_CONTEXT
    )
    const clientPaymentId = getString(
      data,
      RAZORPAY_SESSION_DATA_KEYS.PAYMENT_ID
    )
    const signature = getString(
      data,
      RAZORPAY_SESSION_DATA_KEYS.SIGNATURE
    )
    const currencyCode = assertSupportedCurrency(
      requireString(
        data,
        RAZORPAY_SESSION_DATA_KEYS.CURRENCY_CODE,
        PAYMENT_SESSION_CONTEXT
      )
    )
    const amountInMinor = requirePositiveInteger(
      data,
      RAZORPAY_SESSION_DATA_KEYS.AMOUNT_IN_MINOR,
      PAYMENT_SESSION_CONTEXT
    )
    const sessionId = requireString(
      data,
      RAZORPAY_SESSION_DATA_KEYS.SESSION_ID,
      PAYMENT_SESSION_CONTEXT
    )

    let payment: RazorpayPayment

    if (clientPaymentId && signature) {
      if (
        !verifyPaymentSignature({
          orderId,
          paymentId: clientPaymentId,
          signature,
          secret: this.options_.key_secret,
        })
      ) {
        this.logger_?.warn(
          `Razorpay payment rejected: invalid signature (session_id=${sessionId}, order_id=${orderId}, payment_id=${clientPaymentId})`
        )
        throw new MedusaError(
          MedusaError.Types.UNEXPECTED_STATE,
          "Invalid Razorpay payment signature"
        )
      }

      payment = await this.fetchPayment_(clientPaymentId)
    } else if (clientPaymentId) {
      // Session data can carry a server-reconciled payment id without the
      // client-provided signature. Verify it directly against Razorpay.
      payment = await this.fetchPayment_(clientPaymentId)
    } else if (signature) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Missing "${RAZORPAY_SESSION_DATA_KEYS.PAYMENT_ID}" in ${PAYMENT_SESSION_CONTEXT}`
      )
    } else {
      // Async webhook processing can authorize the session before the
      // storefront attaches the Checkout.js payment fields. Resolve the
      // successful payment from Razorpay using the server-stored order id.
      const resolvedPayment = await this.resolveAuthorizedPaymentForOrder_(
        orderId,
        amountInMinor,
        currencyCode
      )

      if (!resolvedPayment) {
        return { status: "pending", data }
      }

      payment = resolvedPayment
    }

    const paidAmount = getNumericValue(payment.amount)

    if (
      payment.order_id !== orderId ||
      paidAmount !== amountInMinor ||
      typeof payment.currency !== "string" ||
      payment.currency.toUpperCase() !== currencyCode
    ) {
      this.logger_?.warn(
        `Razorpay payment rejected: payment does not match payment session (session_id=${sessionId}, order_id=${orderId}, payment_id=${payment.id})`
      )
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        "Razorpay payment does not match the payment session"
      )
    }

    const paymentData = {
      ...data,
      [RAZORPAY_SESSION_DATA_KEYS.PAYMENT_ID]: payment.id,
    }

    switch (payment.status) {
      case RAZORPAY_STATUS.CAPTURED:
        return {
          status: "captured",
          data: {
            ...paymentData,
            [RAZORPAY_SESSION_DATA_KEYS.STATUS]: RAZORPAY_STATUS.CAPTURED,
          },
        }
      case RAZORPAY_STATUS.AUTHORIZED:
        if (!this.options_.auto_capture) {
          return {
            status: "authorized",
            data: {
              ...paymentData,
              [RAZORPAY_SESSION_DATA_KEYS.STATUS]:
                RAZORPAY_STATUS.AUTHORIZED,
            },
          }
        }

        await this.captureOrConfirm_(
          payment.id,
          amountInMinor,
          currencyCode
        )

        return {
          status: "captured",
          data: {
            ...paymentData,
            [RAZORPAY_SESSION_DATA_KEYS.STATUS]: RAZORPAY_STATUS.CAPTURED,
          },
        }
      case RAZORPAY_STATUS.CREATED:
      case RAZORPAY_STATUS.PENDING:
        return { status: "pending", data: paymentData }
      case RAZORPAY_STATUS.FAILED:
        return {
          status: "error",
          data: {
            ...paymentData,
            [RAZORPAY_SESSION_DATA_KEYS.STATUS]: RAZORPAY_STATUS.FAILED,
          },
        }
      default:
        return {
          status: "error",
          data: {
            ...paymentData,
            [RAZORPAY_SESSION_DATA_KEYS.STATUS]: payment.status,
          },
        }
    }
  }

  async capturePayment(
    input: CapturePaymentInput
  ): Promise<CapturePaymentOutput> {
    const data = input.data ?? {}
    const paymentId = requireString(
      data,
      RAZORPAY_SESSION_DATA_KEYS.PAYMENT_ID,
      PAYMENT_CONTEXT
    )
    const amountInMinor = requirePositiveInteger(
      data,
      RAZORPAY_SESSION_DATA_KEYS.AMOUNT_IN_MINOR,
      PAYMENT_CONTEXT
    )
    const currencyCode = assertSupportedCurrency(
      requireString(
        data,
        RAZORPAY_SESSION_DATA_KEYS.CURRENCY_CODE,
        PAYMENT_CONTEXT
      )
    )

    if (data[RAZORPAY_SESSION_DATA_KEYS.STATUS] === RAZORPAY_STATUS.CAPTURED) {
      return { data }
    }

    await this.captureOrConfirm_(paymentId, amountInMinor, currencyCode)

    return {
      data: {
        ...data,
        [RAZORPAY_SESSION_DATA_KEYS.STATUS]: RAZORPAY_STATUS.CAPTURED,
      },
    }
  }

  async refundPayment(
    input: RefundPaymentInput
  ): Promise<RefundPaymentOutput> {
    const data = input.data ?? {}
    const paymentId = requireString(
      data,
      RAZORPAY_SESSION_DATA_KEYS.PAYMENT_ID,
      PAYMENT_CONTEXT
    )
    const currencyCode = assertSupportedCurrency(
      requireString(
        data,
        RAZORPAY_SESSION_DATA_KEYS.CURRENCY_CODE,
        PAYMENT_CONTEXT
      )
    )
    const amountInMinor = toMinorUnits(input.amount, currencyCode)
    const sessionId = getString(
      data,
      RAZORPAY_SESSION_DATA_KEYS.SESSION_ID
    )

    let refund: RazorpayRefund

    try {
      refund = await this.client_.payments.refund(paymentId, {
        amount: amountInMinor,
        ...(sessionId
          ? {
              notes: {
                [RAZORPAY_SESSION_DATA_KEYS.SESSION_ID]: sessionId,
              },
            }
          : {}),
      })
    } catch (error) {
      throw this.buildError_("Failed to refund Razorpay payment", error)
    }

    const existingRefundIds = Array.isArray(
      data[RAZORPAY_SESSION_DATA_KEYS.REFUND_IDS]
    )
      ? (data[RAZORPAY_SESSION_DATA_KEYS.REFUND_IDS] as unknown[]).filter(
          (refundId): refundId is string => typeof refundId === "string"
        )
      : []

    return {
      data: {
        ...data,
        [RAZORPAY_SESSION_DATA_KEYS.REFUND_IDS]: [
          ...existingRefundIds,
          refund.id,
        ],
      },
    }
  }

  async cancelPayment(
    input: CancelPaymentInput
  ): Promise<CancelPaymentOutput> {
    return { data: input.data }
  }

  async deletePayment(
    input: DeletePaymentInput
  ): Promise<DeletePaymentOutput> {
    return { data: input.data }
  }

  async retrievePayment(
    input: RetrievePaymentInput
  ): Promise<RetrievePaymentOutput> {
    const data = input.data ?? {}
    const paymentId = getString(data, RAZORPAY_SESSION_DATA_KEYS.PAYMENT_ID)

    if (paymentId) {
      const payment = await this.fetchPayment_(paymentId)

      return {
        data: { ...data, [RAZORPAY_SESSION_DATA_KEYS.STATUS]: payment.status },
      }
    }

    const orderId = getString(data, RAZORPAY_SESSION_DATA_KEYS.ORDER_ID)

    if (orderId) {
      const order = await this.fetchOrder_(orderId)

      return {
        data: { ...data, [RAZORPAY_SESSION_DATA_KEYS.STATUS]: order.status },
      }
    }

    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Missing Razorpay payment or order id"
    )
  }

  async getPaymentStatus(
    input: GetPaymentStatusInput
  ): Promise<GetPaymentStatusOutput> {
    const data = input.data ?? {}

    try {
      const paymentId = getString(
        data,
        RAZORPAY_SESSION_DATA_KEYS.PAYMENT_ID
      )

      if (paymentId) {
        const payment = await this.client_.payments.fetch(paymentId)
        return { status: mapPaymentStatus(payment.status) }
      }

      const orderId = getString(data, RAZORPAY_SESSION_DATA_KEYS.ORDER_ID)

      if (orderId) {
        const order = await this.client_.orders.fetch(orderId)
        return { status: mapOrderStatus(order.status) }
      }
    } catch (error) {
      this.logger_?.warn(
        `Razorpay payment status lookup failed: ${getErrorMessage(error)}`
      )
    }

    return { status: "pending" }
  }

  async getWebhookActionAndData(
    payload: ProviderWebhookPayload["payload"]
  ): Promise<WebhookActionResult> {
    const { data, rawData, headers } = payload
    const signature = getHeaderValue(
      headers,
      RAZORPAY_HEADERS.WEBHOOK_SIGNATURE
    )
    const eventId =
      getHeaderValue(headers, RAZORPAY_HEADERS.WEBHOOK_EVENT_ID) ?? "unknown"
    const rawEventName = getString(data, "event")
    const eventName = rawEventName ?? "unknown"

    if (
      !verifyWebhookSignature({
        rawBody: rawData,
        signature,
        secret: this.options_.webhook_secret,
      })
    ) {
      this.logger_?.warn(
        `Razorpay webhook ignored: invalid signature (event_id=${eventId}, event=${eventName})`
      )
      return { action: PaymentActions.FAILED }
    }

    if (!rawEventName) {
      this.logger_?.warn(
        `Razorpay webhook ignored: missing event name (event_id=${eventId})`
      )
      return { action: PaymentActions.NOT_SUPPORTED }
    }

    const action = mapWebhookEvent(rawEventName)
    if (!action) {
      this.logger_?.info?.(
        `Razorpay webhook ignored: unsupported event (event_id=${eventId}, event=${eventName})`
      )
      return { action: PaymentActions.NOT_SUPPORTED }
    }

    const dataPayload = asRecord(data.payload)
    const paymentPayload = asRecord(dataPayload?.payment)
    const paymentEntity = asRecord(paymentPayload?.entity)
    const paymentId = getString(paymentEntity, "id") ?? "unknown"

    if (!paymentEntity) {
      this.logger_?.warn(
        `Razorpay webhook ignored: missing payment entity (event_id=${eventId}, event=${eventName})`
      )
      return { action: PaymentActions.NOT_SUPPORTED }
    }

    const currency = getString(paymentEntity, "currency")
    const amountInMinor = getNumericValue(paymentEntity.amount)

    if (!currency || amountInMinor === undefined) {
      this.logger_?.warn(
        `Razorpay webhook ignored: missing payment amount or currency (event_id=${eventId}, event=${eventName}, payment_id=${paymentId})`
      )
      return { action: PaymentActions.NOT_SUPPORTED }
    }

    const sessionId = await this.resolveWebhookSessionId_(paymentEntity)

    if (!sessionId) {
      this.logger_?.warn(
        `Razorpay webhook ignored: unable to correlate payment session (event_id=${eventId}, event=${eventName}, payment_id=${paymentId})`
      )
      return { action: PaymentActions.NOT_SUPPORTED }
    }

    let amount: BigNumber

    try {
      amount = toMajorUnits(amountInMinor, currency)
    } catch {
      this.logger_?.warn(
        `Razorpay webhook ignored: invalid payment amount or currency (event_id=${eventId}, event=${eventName}, payment_id=${paymentId})`
      )
      return { action: PaymentActions.NOT_SUPPORTED }
    }

    this.logger_?.info?.(
      `Razorpay webhook mapped (event_id=${eventId}, event=${eventName}, action=${action}, payment_id=${paymentId}, session_id=${sessionId})`
    )

    return {
      action,
      data: { session_id: sessionId, amount },
    }
  }
}

export default RazorpayPaymentProviderService
