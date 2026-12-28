/// <reference types="jest" />

import type {
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"

import { RAZORPAY_HEADERS } from "../../razorpay/constants"
import { razorpayWebhookIdempotencyMiddleware } from "../middleware"
import {
  isDuplicateWebhookEventError,
  isUniqueConstraintError,
} from "../utils"

const eventId = "evt_test_123"
const paymentId = "pay_test_123"
const signatureValue = "test_signature_value_should_not_be_logged"
const rawBody = Buffer.from(
  JSON.stringify({
    event: "payment.captured",
    payload: { payment: { entity: { id: paymentId } } },
  }),
  "utf8"
)

const createContext = (
  acceptResult: { status: string } = { status: "accepted" },
  overrides: {
    headers?: Record<string, string>
    body?: Record<string, unknown>
  } = {}
) => {
  const logger = {
    info: jest.fn(),
    warn: jest.fn(),
  }
  const service = {
    acceptWebhook: jest.fn().mockResolvedValue(acceptResult),
    forgetWebhookEvent: jest.fn().mockResolvedValue(undefined),
  }
  const loggerKey = "logger"
  const req = {
    rawBody,
    body:
      overrides.body ??
      JSON.parse(rawBody.toString("utf8")),
    headers: {
      [RAZORPAY_HEADERS.WEBHOOK_EVENT_ID]: eventId,
      [RAZORPAY_HEADERS.WEBHOOK_SIGNATURE]: signatureValue,
      ...overrides.headers,
    },
    scope: {
      resolve: jest.fn((key: string) =>
        key === loggerKey ? logger : service
      ),
    },
  } as unknown as MedusaRequest
  const finishHandlers: Array<() => void> = []
  const res = {
    statusCode: 200,
    status: jest.fn(function (this: { statusCode: number }, code: number) {
      this.statusCode = code
      return this
    }),
    send: jest.fn(function (this: unknown) {
      return this
    }),
    on: jest.fn((event: string, handler: () => void) => {
      if (event === "finish") {
        finishHandlers.push(handler)
      }
      return this
    }),
  } as unknown as MedusaResponse
  const next = jest.fn()

  return {
    req,
    res,
    next: next as unknown as MedusaNextFunction,
    nextMock: next,
    logger,
    service,
    finish: () => finishHandlers.forEach((handler) => handler()),
  }
}

describe("razorpayWebhookIdempotencyMiddleware", () => {
  it("lets a new valid webhook through and logs accepted metadata", async () => {
    const context = createContext()

    await razorpayWebhookIdempotencyMiddleware(
      context.req,
      context.res,
      context.next
    )

    expect(context.service.acceptWebhook).toHaveBeenCalledWith({
      rawBody,
      signature: signatureValue,
      eventId,
      eventType: "payment.captured",
      paymentId,
    })
    expect(context.nextMock).toHaveBeenCalledTimes(1)
    expect(context.res.status).not.toHaveBeenCalled()
    expect(context.logger.info).toHaveBeenCalledWith(
      expect.stringContaining(`event_id=${eventId}`)
    )

    const logged = JSON.stringify([
      ...context.logger.info.mock.calls,
      ...context.logger.warn.mock.calls,
    ])
    expect(logged).not.toContain(signatureValue)
    expect(logged).not.toContain(rawBody.toString("utf8"))
  })

  it("acknowledges duplicate events with 200 and skips the core route", async () => {
    const context = createContext({ status: "duplicate" })

    await razorpayWebhookIdempotencyMiddleware(
      context.req,
      context.res,
      context.next
    )

    expect(context.res.status).toHaveBeenCalledWith(200)
    expect(context.res.send).toHaveBeenCalledWith("OK")
    expect(context.nextMock).not.toHaveBeenCalled()
    expect(context.logger.info).toHaveBeenCalledWith(
      expect.stringContaining("duplicate ignored")
    )
  })

  it("rejects invalid signatures with 400 and does not enqueue processing", async () => {
    const context = createContext({ status: "invalid_signature" })

    await razorpayWebhookIdempotencyMiddleware(
      context.req,
      context.res,
      context.next
    )

    expect(context.res.status).toHaveBeenCalledWith(400)
    expect(context.res.send).toHaveBeenCalledWith(
      "Webhook Error: invalid signature"
    )
    expect(context.nextMock).not.toHaveBeenCalled()
    expect(context.logger.warn).toHaveBeenCalledWith(
      expect.stringContaining("invalid signature")
    )
    expect(
      String(context.logger.warn.mock.calls[0]?.[0] ?? "")
    ).not.toContain(signatureValue)
  })

  it("rejects valid signatures missing the event id header", async () => {
    const context = createContext({ status: "missing_event_id" })

    await razorpayWebhookIdempotencyMiddleware(
      context.req,
      context.res,
      context.next
    )

    expect(context.res.status).toHaveBeenCalledWith(400)
    expect(context.res.send).toHaveBeenCalledWith(
      "Webhook Error: missing event id"
    )
    expect(context.nextMock).not.toHaveBeenCalled()
  })

  it("rejects requests when the preserved raw body is unavailable", async () => {
    const context = createContext({ status: "accepted" }, { body: {} })
    Object.defineProperty(context.req, "rawBody", { value: undefined })

    await razorpayWebhookIdempotencyMiddleware(
      context.req,
      context.res,
      context.next
    )

    expect(context.res.status).toHaveBeenCalledWith(400)
    expect(context.service.acceptWebhook).not.toHaveBeenCalled()
    expect(context.nextMock).not.toHaveBeenCalled()
  })

  it("releases the accepted event id if the core route responds with an error", async () => {
    const context = createContext()

    await razorpayWebhookIdempotencyMiddleware(
      context.req,
      context.res,
      context.next
    )
    const response = context.res as unknown as { statusCode: number }
    response.statusCode = 400
    context.finish()
    await Promise.resolve()

    expect(context.service.forgetWebhookEvent).toHaveBeenCalledWith(eventId)
  })
})

describe("isUniqueConstraintError", () => {
  it("detects PostgreSQL unique violations across wrappers", () => {
    expect(isUniqueConstraintError({ code: "23505" })).toBe(true)
    expect(
      isUniqueConstraintError({
        cause: {
          message:
            'duplicate key value violates unique constraint "razorpay_webhook_event_event_id_unique"',
        },
      })
    ).toBe(true)
    expect(isUniqueConstraintError(new Error("network timeout"))).toBe(false)
    expect(isUniqueConstraintError(undefined)).toBe(false)
  })

  it("detects Medusa's mapped duplicate webhook event errors", () => {
    const mapped = new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Razorpay webhook event with event_id: evt_123, already exists."
    )

    expect(isDuplicateWebhookEventError(mapped)).toBe(true)
    expect(isDuplicateWebhookEventError({ code: "23505" })).toBe(true)
    expect(
      isDuplicateWebhookEventError(
        new MedusaError(
          MedusaError.Types.INVALID_DATA,
          "Missing field event_id"
        )
      )
    ).toBe(false)
  })
})
