/// <reference types="jest" />

import { createHmac } from "crypto"

import type { Logger, ProviderWebhookPayload } from "@medusajs/framework/types"
import { MedusaError, PaymentActions } from "@medusajs/framework/utils"

import RazorpayPaymentProviderService, { type Options } from "../service"
import {
  assertSupportedCurrency,
  getHeaderValue,
  toMajorUnits,
  toMinorUnits,
  verifyPaymentSignature,
  verifyWebhookSignature,
} from "../utils"

const mockOrdersCreate = jest.fn()
const mockOrdersFetch = jest.fn()
const mockOrdersFetchPayments = jest.fn()
const mockPaymentsFetch = jest.fn()
const mockPaymentsCapture = jest.fn()
const mockPaymentsRefund = jest.fn()

const mockRazorpayClient = {
  orders: {
    create: mockOrdersCreate,
    fetch: mockOrdersFetch,
    fetchPayments: mockOrdersFetchPayments,
  },
  payments: {
    fetch: mockPaymentsFetch,
    capture: mockPaymentsCapture,
    refund: mockPaymentsRefund,
  },
}

const mockRazorpayConstructor = jest.fn((_options: unknown) => mockRazorpayClient)

jest.mock("razorpay", () => ({
  __esModule: true,
  default: function RazorpayMock(options: unknown) {
    return mockRazorpayConstructor(options)
  },
}))

const baseOptions: Options = {
  key_id: "rzp_test_key",
  key_secret: "test_secret",
  webhook_secret: "test_webhook_secret",
}

const sessionId = "payses_test_123"
const orderId = "order_test_123"
const paymentId = "pay_test_123"
const storedAmountInMinor = 10500

const signPayment = (
  order: string,
  payment: string,
  secret: string = baseOptions.key_secret
) =>
  createHmac("sha256", secret)
    .update(`${order}|${payment}`)
    .digest("hex")

const signWebhook = (
  body: string | Buffer,
  secret: string = baseOptions.webhook_secret
) => createHmac("sha256", secret).update(body).digest("hex")

const createProvider = (overrides: Partial<Options> = {}) => {
  const loggerInfo = jest.fn()
  const loggerWarn = jest.fn()
  const logger = { info: loggerInfo, warn: loggerWarn } as unknown as Logger
  const service = new RazorpayPaymentProviderService(
    { logger } as unknown as ConstructorParameters<
      typeof RazorpayPaymentProviderService
    >[0],
    { ...baseOptions, ...overrides }
  )

  return { service, loggerWarn, loggerInfo }
}

const expectMedusaError = async (
  promise: Promise<unknown>,
  type: string,
  message?: RegExp
) => {
  const error = await promise.then(
    () => undefined,
    (caught: unknown) => caught
  )

  expect(error).toBeInstanceOf(MedusaError)
  const medusaError = error as MedusaError
  expect(medusaError.type).toBe(type)
  if (message) {
    expect(medusaError.message).toMatch(message)
  }
}

const createSessionData = (
  overrides: Record<string, unknown> = {}
): Record<string, unknown> => ({
  session_id: sessionId,
  razorpay_order_id: orderId,
  razorpay_payment_id: paymentId,
  razorpay_signature: signPayment(orderId, paymentId),
  status: "created",
  currency_code: "INR",
  amount_in_minor: storedAmountInMinor,
  ...overrides,
})

const createRazorpayPayment = (overrides: Record<string, unknown> = {}) => ({
  id: paymentId,
  order_id: orderId,
  amount: storedAmountInMinor,
  currency: "INR",
  status: "authorized",
  ...overrides,
})

const webhookBody = (
  event: string,
  paymentEntity: Record<string, unknown>
): string =>
  JSON.stringify({
    event,
    payload: {
      payment: {
        entity: paymentEntity,
      },
    },
  })

const createWebhookPayload = (
  event: string,
  paymentEntity: Record<string, unknown>,
  overrides: {
    rawBody?: string
    signature?: string
    headers?: Record<string, unknown>
  } = {}
): ProviderWebhookPayload["payload"] => {
  const rawBody = overrides.rawBody ?? webhookBody(event, paymentEntity)
  const data = JSON.parse(rawBody) as Record<string, unknown>

  return {
    data,
    rawData: rawBody,
    headers: {
      "x-razorpay-signature": overrides.signature ?? signWebhook(rawBody),
      "x-razorpay-event-id": "evt_unit_123",
      ...overrides.headers,
    },
  }
}

beforeEach(() => {
  jest.resetAllMocks()
  mockRazorpayConstructor.mockImplementation(() => mockRazorpayClient)
})

describe("razorpay utils", () => {
  describe("toMinorUnits", () => {
    it("converts 2-decimal currencies to minor units", () => {
      expect(toMinorUnits(10.5, "INR")).toBe(1050)
      expect(toMinorUnits("999.99", "inr")).toBe(99999)
      expect(toMinorUnits(19.99, "INR")).toBe(1999)
    })

    it("rejects zero and negative amounts", () => {
      for (const amount of [0, -1, -0.01, 0.001]) {
        expect(() => toMinorUnits(amount, "INR")).toThrow(MedusaError)
        expect(() => toMinorUnits(amount, "INR")).toThrow(/greater than zero/)
      }
      expect(() => toMinorUnits(-500, "JPY")).toThrow(/greater than zero/)
    })

    it("handles zero-decimal currencies", () => {
      expect(toMinorUnits(500, "JPY")).toBe(500)
      expect(toMinorUnits(500.4, "JPY")).toBe(500)
      expect(toMinorUnits(500.6, "JPY")).toBe(501)
    })

    it("rounds 3-decimal currencies to a multiple of 10", () => {
      expect(toMinorUnits(99.991, "KWD")).toBe(99990)
      expect(toMinorUnits(10.005, "KWD")).toBe(10010)
      expect(toMinorUnits(1.234, "KWD")).toBe(1230)
      expect(toMinorUnits(1.237, "KWD")).toBe(1240)
    })

    it("rejects unknown currencies", () => {
      expect(() => toMinorUnits(10, "XYZ")).toThrow(MedusaError)
      expect(() => toMinorUnits(10, "XYZ")).toThrow(/Unknown currency/)
    })
  })

  describe("toMajorUnits", () => {
    it("converts minor units back to major units", () => {
      expect(toMajorUnits(1050, "INR").numeric).toBe(10.5)
      expect(toMajorUnits(99990, "KWD").numeric).toBe(99.99)
      expect(toMajorUnits(500, "JPY").numeric).toBe(500)
    })

    it("rejects unknown currencies", () => {
      expect(() => toMajorUnits(1050, "XYZ")).toThrow(MedusaError)
    })

    it("rejects zero, negative and fractional minor amounts", () => {
      for (const amount of [0, -100, 10.5]) {
        expect(() => toMajorUnits(amount, "INR")).toThrow(MedusaError)
        expect(() => toMajorUnits(amount, "INR")).toThrow(/positive integer/)
      }
    })
  })

  describe("assertSupportedCurrency", () => {
    it("accepts and normalizes INR", () => {
      expect(assertSupportedCurrency("inr")).toBe("INR")
      expect(assertSupportedCurrency("INR")).toBe("INR")
    })

    it("rejects any other currency", () => {
      expect(() => assertSupportedCurrency("USD")).toThrow(MedusaError)
      expect(() => assertSupportedCurrency("usd")).toThrow(/INR only/)
    })
  })

  describe("verifyPaymentSignature", () => {
    it("accepts a valid signature", () => {
      const signature = signPayment(orderId, paymentId)
      expect(
        verifyPaymentSignature({
          orderId,
          paymentId,
          signature,
          secret: baseOptions.key_secret,
        })
      ).toBe(true)
    })

    it("accepts an uppercase hex signature", () => {
      const signature = signPayment(orderId, paymentId).toUpperCase()
      expect(
        verifyPaymentSignature({
          orderId,
          paymentId,
          signature,
          secret: baseOptions.key_secret,
        })
      ).toBe(true)
    })

    it("rejects tampered signatures and mismatched identifiers", () => {
      const signature = signPayment(orderId, paymentId)
      expect(
        verifyPaymentSignature({
          orderId,
          paymentId,
          signature: "0".repeat(64),
          secret: baseOptions.key_secret,
        })
      ).toBe(false)
      expect(
        verifyPaymentSignature({
          orderId: "order_other",
          paymentId,
          signature,
          secret: baseOptions.key_secret,
        })
      ).toBe(false)
      expect(
        verifyPaymentSignature({
          orderId,
          paymentId: "pay_other",
          signature,
          secret: baseOptions.key_secret,
        })
      ).toBe(false)
      expect(
        verifyPaymentSignature({
          orderId,
          paymentId,
          signature,
          secret: "wrong_secret",
        })
      ).toBe(false)
    })

    it("rejects empty inputs", () => {
      expect(
        verifyPaymentSignature({
          orderId: "",
          paymentId,
          signature: signPayment(orderId, paymentId),
          secret: baseOptions.key_secret,
        })
      ).toBe(false)
      expect(
        verifyPaymentSignature({
          orderId,
          paymentId,
          signature: "",
          secret: baseOptions.key_secret,
        })
      ).toBe(false)
      expect(
        verifyPaymentSignature({
          orderId,
          paymentId,
          signature: signPayment(orderId, paymentId),
          secret: "",
        })
      ).toBe(false)
    })
  })

  describe("verifyWebhookSignature", () => {
    const rawBody = Buffer.from(
      '{"event":"payment.captured","payload":{}}',
      "utf8"
    )

    it("verifies signatures over Buffer and string raw bodies", () => {
      const signature = signWebhook(rawBody)
      expect(
        verifyWebhookSignature({
          rawBody,
          signature,
          secret: baseOptions.webhook_secret,
        })
      ).toBe(true)
      expect(
        verifyWebhookSignature({
          rawBody: rawBody.toString("utf8"),
          signature,
          secret: baseOptions.webhook_secret,
        })
      ).toBe(true)
    })

    it("verifies the raw bytes rather than re-serialized JSON", () => {
      const signature = signWebhook(rawBody)
      const reformatted = JSON.stringify(
        JSON.parse(rawBody.toString("utf8")),
        null,
        2
      )
      expect(
        verifyWebhookSignature({
          rawBody: reformatted,
          signature,
          secret: baseOptions.webhook_secret,
        })
      ).toBe(false)
    })

    it("rejects missing signatures, wrong secrets and altered bodies", () => {
      const signature = signWebhook(rawBody)
      expect(
        verifyWebhookSignature({
          rawBody,
          signature: undefined,
          secret: baseOptions.webhook_secret,
        })
      ).toBe(false)
      expect(
        verifyWebhookSignature({
          rawBody,
          signature,
          secret: "wrong_secret",
        })
      ).toBe(false)
      expect(
        verifyWebhookSignature({
          rawBody: Buffer.from("{}", "utf8"),
          signature,
          secret: baseOptions.webhook_secret,
        })
      ).toBe(false)
    })
  })

  describe("getHeaderValue", () => {
    it("looks up headers case-insensitively", () => {
      expect(
        getHeaderValue(
          { "X-Razorpay-Signature": "abc" },
          "x-razorpay-signature"
        )
      ).toBe("abc")
      expect(
        getHeaderValue(
          { "x-razorpay-signature": ["first", "second"] },
          "x-razorpay-signature"
        )
      ).toBe("first")
      expect(
        getHeaderValue({ "x-razorpay-signature": 123 }, "x-razorpay-signature")
      ).toBeUndefined()
      expect(getHeaderValue(undefined, "x-razorpay-signature")).toBeUndefined()
    })
  })
})

describe("RazorpayPaymentProviderService", () => {
  describe("configuration", () => {
    it("requires key_id, key_secret and webhook_secret", () => {
      expect(() =>
        RazorpayPaymentProviderService.validateOptions({ ...baseOptions })
      ).not.toThrow()

      for (const option of [
        "key_id",
        "key_secret",
        "webhook_secret",
      ] as const) {
        expect(() =>
          RazorpayPaymentProviderService.validateOptions({
            ...baseOptions,
            [option]: "",
          })
        ).toThrow(MedusaError)
        expect(() =>
          RazorpayPaymentProviderService.validateOptions({
            ...baseOptions,
            [option]: undefined,
          })
        ).toThrow(MedusaError)
      }
    })

    it("initializes the Razorpay client with credentials and optional account header", () => {
      createProvider()
      expect(mockRazorpayConstructor).toHaveBeenCalledWith({
        key_id: baseOptions.key_id,
        key_secret: baseOptions.key_secret,
        headers: undefined,
      })

      createProvider({ razorpay_account: "acc_test_123" })
      expect(mockRazorpayConstructor).toHaveBeenLastCalledWith({
        key_id: baseOptions.key_id,
        key_secret: baseOptions.key_secret,
        headers: { "X-Razorpay-Account": "acc_test_123" },
      })
    })
  })

  describe("initiatePayment", () => {
    it("creates a Razorpay order and returns flat session data", async () => {
      const { service } = createProvider()
      mockOrdersCreate.mockResolvedValue({
        id: "order_new",
        status: "created",
      })

      const result = await service.initiatePayment({
        amount: 105.5,
        currency_code: "inr",
        data: { session_id: sessionId },
      })

      expect(mockOrdersCreate).toHaveBeenCalledWith({
        amount: 10550,
        currency: "INR",
        receipt: sessionId,
        notes: { session_id: sessionId },
      })
      expect(result).toEqual({
        id: "order_new",
        data: {
          session_id: sessionId,
          razorpay_order_id: "order_new",
          status: "created",
          currency_code: "INR",
          amount_in_minor: 10550,
        },
      })
    })

    it("creates a manual-capture order when auto_capture is disabled", async () => {
      const { service } = createProvider({ auto_capture: false })
      mockOrdersCreate.mockResolvedValue({
        id: "order_manual",
        status: "created",
      })

      await service.initiatePayment({
        amount: 105.5,
        currency_code: "inr",
        data: { session_id: sessionId },
      })

      expect(mockOrdersCreate).toHaveBeenCalledWith({
        amount: 10550,
        currency: "INR",
        receipt: sessionId,
        notes: { session_id: sessionId },
        payment: {
          capture: "manual",
          capture_options: {
            automatic_expiry_period: 0,
            manual_expiry_period: 7200,
            refund_speed: "normal",
          },
        },
      })
    })

    it("rejects missing session_id", async () => {
      const { service } = createProvider()

      await expectMedusaError(
        service.initiatePayment({
          amount: 10,
          currency_code: "INR",
          data: {},
        }),
        MedusaError.Types.INVALID_DATA,
        /session_id/
      )
      expect(mockOrdersCreate).not.toHaveBeenCalled()
    })

    it("rejects non-INR currencies", async () => {
      const { service } = createProvider()

      await expectMedusaError(
        service.initiatePayment({
          amount: 10,
          currency_code: "USD",
          data: { session_id: sessionId },
        }),
        MedusaError.Types.INVALID_DATA,
        /INR only/
      )
      expect(mockOrdersCreate).not.toHaveBeenCalled()
    })

    it("rejects zero and negative amounts before creating a Razorpay order", async () => {
      const { service } = createProvider()

      for (const amount of [0, -10]) {
        await expectMedusaError(
          service.initiatePayment({
            amount,
            currency_code: "INR",
            data: { session_id: sessionId },
          }),
          MedusaError.Types.INVALID_DATA,
          /greater than zero/
        )
      }
      expect(mockOrdersCreate).not.toHaveBeenCalled()
    })

    it("wraps SDK errors in UNEXPECTED_STATE MedusaError", async () => {
      const { service } = createProvider()
      mockOrdersCreate.mockRejectedValue(new Error("bad key"))

      await expectMedusaError(
        service.initiatePayment({
          amount: 10,
          currency_code: "INR",
          data: { session_id: sessionId },
        }),
        MedusaError.Types.UNEXPECTED_STATE,
        /Failed to create Razorpay order: bad key/
      )
    })
  })

  describe("updatePayment", () => {
    const storedData = {
      session_id: sessionId,
      razorpay_order_id: orderId,
      status: "created",
      currency_code: "INR",
      amount_in_minor: storedAmountInMinor,
    }

    it("persists client payment fields without creating a new order", async () => {
      const { service } = createProvider()

      const result = await service.updatePayment({
        amount: 105,
        currency_code: "INR",
        data: {
          ...storedData,
          client: {
            razorpay_payment_id: paymentId,
            razorpay_order_id: orderId,
            razorpay_signature: "client_signature",
            extra: "ignored",
          },
        },
      })

      expect(mockOrdersCreate).not.toHaveBeenCalled()
      expect(result.data).toEqual({
        ...storedData,
        razorpay_payment_id: paymentId,
        razorpay_signature: "client_signature",
      })
      expect(result.data).not.toHaveProperty("client")
    })

    it("rejects a client order id that does not match the session", async () => {
      const { service } = createProvider()

      await expectMedusaError(
        service.updatePayment({
          amount: 105,
          currency_code: "INR",
          data: {
            ...storedData,
            client: {
              razorpay_payment_id: paymentId,
              razorpay_order_id: "order_other",
              razorpay_signature: "client_signature",
            },
          },
        }),
        MedusaError.Types.INVALID_DATA,
        /does not match/
      )
      expect(mockOrdersCreate).not.toHaveBeenCalled()
    })

    it("rejects malformed client data", async () => {
      const { service } = createProvider()

      await expectMedusaError(
        service.updatePayment({
          amount: 105,
          currency_code: "INR",
          data: { ...storedData, client: "not-an-object" },
        }),
        MedusaError.Types.INVALID_DATA,
        /Invalid Razorpay client data/
      )

      await expectMedusaError(
        service.updatePayment({
          amount: 105,
          currency_code: "INR",
          data: {
            ...storedData,
            client: {
              razorpay_payment_id: paymentId,
              razorpay_order_id: orderId,
            },
          },
        }),
        MedusaError.Types.INVALID_DATA,
        /razorpay_signature/
      )
    })

    it("creates a new order when the amount changes and clears stale payment fields", async () => {
      const { service } = createProvider()
      mockOrdersCreate.mockResolvedValue({
        id: "order_replacement",
        status: "created",
      })

      const result = await service.updatePayment({
        amount: 200,
        currency_code: "INR",
        data: {
          ...storedData,
          razorpay_payment_id: paymentId,
          razorpay_signature: "stale_signature",
        },
      })

      expect(mockOrdersCreate).toHaveBeenCalledWith({
        amount: 20000,
        currency: "INR",
        receipt: sessionId,
        notes: { session_id: sessionId },
      })
      expect(result.data).toEqual({
        session_id: sessionId,
        razorpay_order_id: "order_replacement",
        status: "created",
        currency_code: "INR",
        amount_in_minor: 20000,
        razorpay_payment_id: null,
        razorpay_signature: null,
      })
    })

    it("returns the existing data when nothing changed", async () => {
      const { service } = createProvider()
      const data = { ...storedData }

      const result = await service.updatePayment({
        amount: 105,
        currency_code: "inr",
        data,
      })

      expect(mockOrdersCreate).not.toHaveBeenCalled()
      expect(result.data).toEqual(data)
    })

    it("rejects non-INR updates", async () => {
      const { service } = createProvider()

      await expectMedusaError(
        service.updatePayment({
          amount: 105,
          currency_code: "USD",
          data: storedData,
        }),
        MedusaError.Types.INVALID_DATA,
        /INR only/
      )
      expect(mockOrdersCreate).not.toHaveBeenCalled()
    })

    it("rejects zero and negative update amounts", async () => {
      const { service } = createProvider()

      for (const amount of [0, -5]) {
        await expectMedusaError(
          service.updatePayment({
            amount,
            currency_code: "INR",
            data: storedData,
          }),
          MedusaError.Types.INVALID_DATA,
          /greater than zero/
        )
      }
      expect(mockOrdersCreate).not.toHaveBeenCalled()
    })
  })

  describe("authorizePayment", () => {
    it("verifies the signature, checks the payment and auto-captures by default", async () => {
      const { service } = createProvider()
      mockPaymentsFetch.mockResolvedValue(createRazorpayPayment())
      mockPaymentsCapture.mockResolvedValue({
        id: paymentId,
        status: "captured",
      })

      const result = await service.authorizePayment({
        data: createSessionData(),
      })

      expect(mockPaymentsFetch).toHaveBeenCalledWith(paymentId)
      expect(mockPaymentsCapture).toHaveBeenCalledWith(
        paymentId,
        storedAmountInMinor,
        "INR"
      )
      expect(result.status).toBe("captured")
      expect(result.data?.status).toBe("captured")
    })

    it("leaves the payment authorized when auto_capture is disabled", async () => {
      const { service } = createProvider({ auto_capture: false })
      mockPaymentsFetch.mockResolvedValue(createRazorpayPayment())

      const result = await service.authorizePayment({
        data: createSessionData(),
      })

      expect(mockPaymentsCapture).not.toHaveBeenCalled()
      expect(result.status).toBe("authorized")
      expect(result.data?.status).toBe("authorized")
    })

    it("is idempotent when the payment is already captured", async () => {
      const { service } = createProvider()
      mockPaymentsFetch.mockResolvedValue(
        createRazorpayPayment({ status: "captured" })
      )

      const result = await service.authorizePayment({
        data: createSessionData(),
      })

      expect(mockPaymentsCapture).not.toHaveBeenCalled()
      expect(result.status).toBe("captured")
      expect(result.data?.status).toBe("captured")
    })

    it("maps failed payments to error", async () => {
      const { service } = createProvider()
      mockPaymentsFetch.mockResolvedValue(
        createRazorpayPayment({ status: "failed" })
      )

      const result = await service.authorizePayment({
        data: createSessionData(),
      })

      expect(mockPaymentsCapture).not.toHaveBeenCalled()
      expect(result.status).toBe("error")
      expect(result.data?.status).toBe("failed")
    })

    it("keeps created payments pending", async () => {
      const { service } = createProvider()
      mockPaymentsFetch.mockResolvedValue(
        createRazorpayPayment({ status: "created" })
      )
      const data = createSessionData()

      const result = await service.authorizePayment({ data })

      expect(mockPaymentsCapture).not.toHaveBeenCalled()
      expect(result).toEqual({ status: "pending", data })
    })

    it("rejects an invalid payment signature before calling Razorpay", async () => {
      const { service, loggerWarn } = createProvider()
      const badSignature = "tampered_signature_value"

      await expectMedusaError(
        service.authorizePayment({
          data: createSessionData({ razorpay_signature: badSignature }),
        }),
        MedusaError.Types.UNEXPECTED_STATE,
        /Invalid Razorpay payment signature/
      )
      expect(mockPaymentsFetch).not.toHaveBeenCalled()
      expect(mockPaymentsCapture).not.toHaveBeenCalled()
      expect(loggerWarn).toHaveBeenCalledWith(
        expect.stringContaining("invalid signature")
      )
      const logged = JSON.stringify(loggerWarn.mock.calls)
      expect(logged).toContain(`session_id=${sessionId}`)
      expect(logged).toContain(`order_id=${orderId}`)
      expect(logged).not.toContain(badSignature)
      expect(logged).not.toContain(baseOptions.key_secret)
    })

    it.each([
      ["order id", { order_id: "order_other" }],
      ["amount", { amount: storedAmountInMinor - 1 }],
      ["currency", { currency: "USD" }],
    ])(
      "rejects a fetched payment with a mismatched %s",
      async (_label, overrides) => {
        const { service, loggerWarn } = createProvider()
        mockPaymentsFetch.mockResolvedValue(
          createRazorpayPayment(overrides)
        )

        await expectMedusaError(
          service.authorizePayment({ data: createSessionData() }),
          MedusaError.Types.UNEXPECTED_STATE,
          /does not match the payment session/
        )
        expect(mockPaymentsCapture).not.toHaveBeenCalled()
        expect(loggerWarn).toHaveBeenCalledWith(
          expect.stringContaining("does not match payment session")
        )
        expect(JSON.stringify(loggerWarn.mock.calls)).not.toContain(
          baseOptions.key_secret
        )
      }
    )

    it("rejects tampered non-positive stored amounts and unsupported currencies", async () => {
      const { service } = createProvider()

      for (const amount of [0, -100, 10.5]) {
        await expectMedusaError(
          service.authorizePayment({
            data: createSessionData({
              amount_in_minor: amount,
              razorpay_payment_id: undefined,
              razorpay_signature: undefined,
            }),
          }),
          MedusaError.Types.INVALID_DATA,
          /amount_in_minor/
        )
      }

      await expectMedusaError(
        service.authorizePayment({
          data: createSessionData({ currency_code: "USD" }),
        }),
        MedusaError.Types.INVALID_DATA,
        /INR only/
      )

      expect(mockPaymentsFetch).not.toHaveBeenCalled()
      expect(mockOrdersFetchPayments).not.toHaveBeenCalled()
      expect(mockPaymentsCapture).not.toHaveBeenCalled()
    })

    it("rejects missing session fields with INVALID_DATA", async () => {
      const { service } = createProvider()

      await expectMedusaError(
        service.authorizePayment({
          data: createSessionData({ razorpay_payment_id: undefined }),
        }),
        MedusaError.Types.INVALID_DATA,
        /razorpay_payment_id/
      )
      expect(mockPaymentsFetch).not.toHaveBeenCalled()
    })

    it("resolves the payment when a webhook arrives before client data", async () => {
      const { service } = createProvider()
      mockOrdersFetchPayments.mockResolvedValue({
        items: [createRazorpayPayment()],
      })
      mockPaymentsCapture.mockResolvedValue({
        id: paymentId,
        status: "captured",
      })

      const result = await service.authorizePayment({
        data: createSessionData({
          razorpay_payment_id: undefined,
          razorpay_signature: undefined,
        }),
      })

      expect(mockOrdersFetchPayments).toHaveBeenCalledWith(orderId)
      expect(mockPaymentsFetch).not.toHaveBeenCalled()
      expect(mockPaymentsCapture).toHaveBeenCalledWith(
        paymentId,
        storedAmountInMinor,
        "INR"
      )
      expect(result.status).toBe("captured")
      expect(result.data).toMatchObject({
        razorpay_payment_id: paymentId,
        status: "captured",
      })
    })

    it("keeps a webhook-resolved payment authorized when auto_capture is disabled", async () => {
      const { service } = createProvider({ auto_capture: false })
      mockOrdersFetchPayments.mockResolvedValue({
        items: [createRazorpayPayment()],
      })

      const result = await service.authorizePayment({
        data: createSessionData({
          razorpay_payment_id: undefined,
          razorpay_signature: undefined,
        }),
      })

      expect(mockPaymentsCapture).not.toHaveBeenCalled()
      expect(result.status).toBe("authorized")
      expect(result.data).toMatchObject({
        razorpay_payment_id: paymentId,
        status: "authorized",
      })
    })

    it("treats a captured webhook-resolved payment as successful", async () => {
      const { service } = createProvider()
      mockOrdersFetchPayments.mockResolvedValue({
        items: [createRazorpayPayment({ status: "captured" })],
      })

      const result = await service.authorizePayment({
        data: createSessionData({
          razorpay_payment_id: undefined,
          razorpay_signature: undefined,
        }),
      })

      expect(mockPaymentsFetch).not.toHaveBeenCalled()
      expect(mockPaymentsCapture).not.toHaveBeenCalled()
      expect(result.status).toBe("captured")
      expect(result.data).toMatchObject({
        razorpay_payment_id: paymentId,
        status: "captured",
      })
    })

    it("stays pending when the order has no successful payment", async () => {
      const { service } = createProvider()
      const data = createSessionData({
        razorpay_payment_id: undefined,
        razorpay_signature: undefined,
      })
      mockOrdersFetchPayments.mockResolvedValue({
        items: [
          createRazorpayPayment({ status: "failed" }),
          createRazorpayPayment({ status: "created" }),
        ],
      })

      const result = await service.authorizePayment({ data })

      expect(result).toEqual({ status: "pending", data })
      expect(mockPaymentsCapture).not.toHaveBeenCalled()
    })

    it("ignores order payments that do not match the session", async () => {
      const { service } = createProvider()
      mockOrdersFetchPayments.mockResolvedValue({
        items: [
          createRazorpayPayment({ order_id: "order_other" }),
          createRazorpayPayment({ amount: storedAmountInMinor - 1 }),
          createRazorpayPayment({ currency: "USD" }),
        ],
      })

      const result = await service.authorizePayment({
        data: createSessionData({
          razorpay_payment_id: undefined,
          razorpay_signature: undefined,
        }),
      })

      expect(result.status).toBe("pending")
      expect(mockPaymentsCapture).not.toHaveBeenCalled()
    })

    it("still rejects an invalid client signature even when the order is paid", async () => {
      const { service } = createProvider()

      await expectMedusaError(
        service.authorizePayment({
          data: createSessionData({ razorpay_signature: "invalid" }),
        }),
        MedusaError.Types.UNEXPECTED_STATE,
        /Invalid Razorpay payment signature/
      )
      expect(mockOrdersFetchPayments).not.toHaveBeenCalled()
      expect(mockPaymentsFetch).not.toHaveBeenCalled()
    })

    it("wraps order-payment lookup failures in UNEXPECTED_STATE", async () => {
      const { service } = createProvider()
      mockOrdersFetchPayments.mockRejectedValue(new Error("network down"))

      await expectMedusaError(
        service.authorizePayment({
          data: createSessionData({
            razorpay_payment_id: undefined,
            razorpay_signature: undefined,
          }),
        }),
        MedusaError.Types.UNEXPECTED_STATE,
        /Failed to fetch Razorpay order payments: network down/
      )
    })

    it("treats an already-captured payment as success when capture errors", async () => {
      const { service } = createProvider()
      mockPaymentsFetch
        .mockResolvedValueOnce(createRazorpayPayment())
        .mockResolvedValueOnce(createRazorpayPayment({ status: "captured" }))
      mockPaymentsCapture.mockRejectedValue(new Error("already captured"))

      const result = await service.authorizePayment({
        data: createSessionData(),
      })

      expect(result.status).toBe("captured")
      expect(result.data?.status).toBe("captured")
    })

    it("wraps capture failures in UNEXPECTED_STATE", async () => {
      const { service } = createProvider()
      mockPaymentsFetch.mockResolvedValue(createRazorpayPayment())
      mockPaymentsCapture.mockRejectedValue(new Error("capture failed"))

      await expectMedusaError(
        service.authorizePayment({ data: createSessionData() }),
        MedusaError.Types.UNEXPECTED_STATE,
        /Failed to capture Razorpay payment: capture failed/
      )
    })
  })

  describe("capturePayment", () => {
    it("captures an authorized payment", async () => {
      const { service } = createProvider()
      mockPaymentsCapture.mockResolvedValue({
        id: paymentId,
        status: "captured",
      })

      const result = await service.capturePayment({
        data: createSessionData({ status: "authorized" }),
      })

      expect(mockPaymentsCapture).toHaveBeenCalledWith(
        paymentId,
        storedAmountInMinor,
        "INR"
      )
      expect(result.data?.status).toBe("captured")
    })

    it("is idempotent when the session is already captured", async () => {
      const { service } = createProvider()
      const data = createSessionData({ status: "captured" })

      const result = await service.capturePayment({ data })

      expect(result.data).toEqual(data)
      expect(mockPaymentsCapture).not.toHaveBeenCalled()
    })

    it("requires payment id, amount and currency", async () => {
      const { service } = createProvider()

      await expectMedusaError(
        service.capturePayment({
          data: createSessionData({ razorpay_payment_id: undefined }),
        }),
        MedusaError.Types.INVALID_DATA,
        /razorpay_payment_id/
      )
      await expectMedusaError(
        service.capturePayment({
          data: createSessionData({ amount_in_minor: undefined }),
        }),
        MedusaError.Types.INVALID_DATA,
        /amount_in_minor/
      )
      await expectMedusaError(
        service.capturePayment({
          data: createSessionData({ currency_code: undefined }),
        }),
        MedusaError.Types.INVALID_DATA,
        /currency_code/
      )
      await expectMedusaError(
        service.capturePayment({
          data: createSessionData({ amount_in_minor: 0 }),
        }),
        MedusaError.Types.INVALID_DATA,
        /amount_in_minor/
      )
      await expectMedusaError(
        service.capturePayment({
          data: createSessionData({ currency_code: "USD" }),
        }),
        MedusaError.Types.INVALID_DATA,
        /INR only/
      )
      expect(mockPaymentsCapture).not.toHaveBeenCalled()
    })

    it("confirms captured state when capture reports an error but payment is captured", async () => {
      const { service } = createProvider()
      mockPaymentsCapture.mockRejectedValue(new Error("already captured"))
      mockPaymentsFetch.mockResolvedValue(
        createRazorpayPayment({ status: "captured" })
      )

      const result = await service.capturePayment({
        data: createSessionData({ status: "authorized" }),
      })

      expect(result.data?.status).toBe("captured")
    })
  })

  describe("refundPayment", () => {
    it("refunds partial amounts and appends refund ids while keeping status", async () => {
      const { service } = createProvider()
      mockPaymentsRefund
        .mockResolvedValueOnce({ id: "rfnd_1" })
        .mockResolvedValueOnce({ id: "rfnd_2" })
      const data = createSessionData({ status: "captured" })

      const first = await service.refundPayment({ amount: 25.5, data })

      expect(mockPaymentsRefund).toHaveBeenNthCalledWith(1, paymentId, {
        amount: 2550,
        notes: { session_id: sessionId },
      })
      expect(first.data).toEqual({ ...data, refund_ids: ["rfnd_1"] })
      expect(first.data?.status).toBe("captured")

      const second = await service.refundPayment({
        amount: 10,
        data: first.data ?? {},
      })

      expect(mockPaymentsRefund).toHaveBeenNthCalledWith(2, paymentId, {
        amount: 1000,
        notes: { session_id: sessionId },
      })
      expect(second.data).toEqual({ ...data, refund_ids: ["rfnd_1", "rfnd_2"] })
    })

    it("requires payment id and supported currency", async () => {
      const { service } = createProvider()

      await expectMedusaError(
        service.refundPayment({
          amount: 10,
          data: createSessionData({ razorpay_payment_id: undefined }),
        }),
        MedusaError.Types.INVALID_DATA,
        /razorpay_payment_id/
      )
      await expectMedusaError(
        service.refundPayment({
          amount: 10,
          data: createSessionData({ currency_code: undefined }),
        }),
        MedusaError.Types.INVALID_DATA,
        /currency_code/
      )
      await expectMedusaError(
        service.refundPayment({
          amount: 10,
          data: createSessionData({ currency_code: "USD" }),
        }),
        MedusaError.Types.INVALID_DATA,
        /INR only/
      )
      expect(mockPaymentsRefund).not.toHaveBeenCalled()
    })

    it("wraps SDK errors in UNEXPECTED_STATE", async () => {
      const { service } = createProvider()
      mockPaymentsRefund.mockRejectedValue(new Error("refund failed"))

      await expectMedusaError(
        service.refundPayment({
          amount: 10,
          data: createSessionData({ status: "captured" }),
        }),
        MedusaError.Types.UNEXPECTED_STATE,
        /Failed to refund Razorpay payment: refund failed/
      )
    })
  })

  describe("cancelPayment and deletePayment", () => {
    it("keeps both operations as data-preserving no-ops", async () => {
      const { service } = createProvider()
      const data = createSessionData()

      await expect(service.cancelPayment({ data })).resolves.toEqual({ data })
      await expect(service.deletePayment({ data })).resolves.toEqual({ data })
      expect(mockPaymentsCapture).not.toHaveBeenCalled()
    })
  })

  describe("retrievePayment", () => {
    it("fetches the payment when a payment id is stored", async () => {
      const { service } = createProvider()
      mockPaymentsFetch.mockResolvedValue(
        createRazorpayPayment({ status: "captured", raw_field: "hidden" })
      )
      const data = createSessionData({ status: "authorized" })

      const result = await service.retrievePayment({ data })

      expect(mockPaymentsFetch).toHaveBeenCalledWith(paymentId)
      expect(result.data).toEqual({ ...data, status: "captured" })
      expect(
        (result.data as Record<string, unknown>).raw_field
      ).toBeUndefined()
    })

    it("falls back to the order when only the order id is stored", async () => {
      const { service } = createProvider()
      mockOrdersFetch.mockResolvedValue({
        id: orderId,
        status: "attempted",
        raw_field: "hidden",
      })
      const data = {
        session_id: sessionId,
        razorpay_order_id: orderId,
      }

      const result = await service.retrievePayment({ data })

      expect(mockOrdersFetch).toHaveBeenCalledWith(orderId)
      expect(result.data).toEqual({ ...data, status: "attempted" })
    })

    it("throws INVALID_DATA when no identifiers are stored", async () => {
      const { service } = createProvider()

      await expectMedusaError(
        service.retrievePayment({ data: {} }),
        MedusaError.Types.INVALID_DATA,
        /payment or order id/
      )
    })

    it("wraps SDK errors in UNEXPECTED_STATE", async () => {
      const { service } = createProvider()
      mockPaymentsFetch.mockRejectedValue(new Error("network down"))

      await expectMedusaError(
        service.retrievePayment({
          data: { razorpay_payment_id: paymentId },
        }),
        MedusaError.Types.UNEXPECTED_STATE,
        /Failed to fetch Razorpay payment: network down/
      )
    })
  })

  describe("getPaymentStatus", () => {
    it.each([
      ["captured", "captured"],
      ["authorized", "authorized"],
      ["failed", "error"],
      ["refunded", "captured"],
      ["created", "pending"],
      ["pending", "pending"],
    ])("maps payment status %s to %s", async (razorpayStatus, expected) => {
      const { service } = createProvider()
      mockPaymentsFetch.mockResolvedValue(
        createRazorpayPayment({ status: razorpayStatus })
      )

      await expect(
        service.getPaymentStatus({
          data: { razorpay_payment_id: paymentId },
        })
      ).resolves.toEqual({ status: expected })
    })

    it.each([
      ["paid", "authorized"],
      ["created", "pending"],
      ["attempted", "pending"],
    ])(
      "maps order status %s to %s",
      async (razorpayStatus, expected) => {
        const { service } = createProvider()
        mockOrdersFetch.mockResolvedValue({
          id: orderId,
          status: razorpayStatus,
        })

        await expect(
          service.getPaymentStatus({
            data: { razorpay_order_id: orderId },
          })
        ).resolves.toEqual({ status: expected })
      }
    )

    it("returns pending without throwing on lookup errors", async () => {
      const { service, loggerWarn } = createProvider()
      mockPaymentsFetch.mockRejectedValue(new Error("lookup timed out"))

      await expect(
        service.getPaymentStatus({
          data: { razorpay_payment_id: paymentId },
        })
      ).resolves.toEqual({ status: "pending" })
      expect(loggerWarn).toHaveBeenCalledWith(
        expect.stringContaining("lookup timed out")
      )
    })

    it("returns pending when no identifiers are stored", async () => {
      const { service } = createProvider()

      await expect(
        service.getPaymentStatus({ data: {} })
      ).resolves.toEqual({ status: "pending" })
      expect(mockPaymentsFetch).not.toHaveBeenCalled()
      expect(mockOrdersFetch).not.toHaveBeenCalled()
    })
  })

  describe("getWebhookActionAndData", () => {
    const paymentEntity = {
      id: paymentId,
      order_id: orderId,
      amount: storedAmountInMinor,
      currency: "INR",
      notes: { session_id: sessionId },
    }

    it.each([
      ["payment.authorized", PaymentActions.AUTHORIZED],
      ["payment.captured", PaymentActions.SUCCESSFUL],
      ["payment.failed", PaymentActions.FAILED],
    ])("maps %s to %s", async (event, expectedAction) => {
      const { service } = createProvider()

      const result = await service.getWebhookActionAndData(
        createWebhookPayload(event, paymentEntity)
      )

      expect(result.action).toBe(expectedAction)
      expect(result.data?.session_id).toBe(sessionId)
      expect(Number(result.data?.amount)).toBe(105)
    })

    it("logs event metadata without leaking secrets or raw payloads", async () => {
      const { service, loggerInfo } = createProvider()
      const payload = createWebhookPayload("payment.captured", paymentEntity)
      const signature = String(payload.headers["x-razorpay-signature"])

      const result = await service.getWebhookActionAndData(payload)

      expect(result.action).toBe(PaymentActions.SUCCESSFUL)
      const logged = JSON.stringify(loggerInfo.mock.calls)
      expect(logged).toContain("event_id=evt_unit_123")
      expect(logged).not.toContain(signature)
      expect(logged).not.toContain(String(payload.rawData))
      expect(logged).not.toContain(baseOptions.webhook_secret)
    })

    it("verifies the signature against the raw body bytes", async () => {
      const { service } = createProvider()
      const rawBody = webhookBody("payment.captured", paymentEntity)
      const signature = signWebhook(rawBody)
      const reformattedRawBody = JSON.stringify(
        JSON.parse(rawBody),
        null,
        2
      )

      await expect(
        service.getWebhookActionAndData({
          data: JSON.parse(rawBody) as Record<string, unknown>,
          rawData: rawBody,
          headers: { "X-Razorpay-Signature": signature },
        })
      ).resolves.toMatchObject({ action: PaymentActions.SUCCESSFUL })

      await expect(
        service.getWebhookActionAndData({
          data: JSON.parse(rawBody) as Record<string, unknown>,
          rawData: reformattedRawBody,
          headers: { "x-razorpay-signature": signature },
        })
      ).resolves.toEqual({ action: PaymentActions.FAILED })
    })

    it("returns FAILED for missing or invalid signatures without throwing", async () => {
      const { service, loggerWarn } = createProvider()

      await expect(
        service.getWebhookActionAndData(
          createWebhookPayload("payment.captured", paymentEntity, {
            signature: "bad_signature_value_123",
          })
        )
      ).resolves.toEqual({ action: PaymentActions.FAILED })
      const logged = String(loggerWarn.mock.calls[0]?.[0] ?? "")
      expect(logged).not.toContain("bad_signature_value_123")
      expect(logged).not.toContain(baseOptions.webhook_secret)

      await expect(
        service.getWebhookActionAndData({
          data: { event: "payment.captured" },
          rawData: "{}",
          headers: {},
        })
      ).resolves.toEqual({ action: PaymentActions.FAILED })
    })

    it("returns NOT_SUPPORTED for unknown events", async () => {
      const { service } = createProvider()

      await expect(
        service.getWebhookActionAndData(
          createWebhookPayload("refund.created", paymentEntity)
        )
      ).resolves.toEqual({ action: PaymentActions.NOT_SUPPORTED })
    })

    it("falls back to the order receipt when payment notes are missing", async () => {
      const { service } = createProvider()
      mockOrdersFetch.mockResolvedValue({
        id: orderId,
        receipt: "payses_from_receipt",
        notes: {},
      })

      const result = await service.getWebhookActionAndData(
        createWebhookPayload("payment.authorized", {
          id: paymentId,
          order_id: orderId,
          amount: 50000,
          currency: "INR",
        })
      )

      expect(mockOrdersFetch).toHaveBeenCalledWith(orderId)
      expect(result.action).toBe(PaymentActions.AUTHORIZED)
      expect(result.data?.session_id).toBe("payses_from_receipt")
      expect(Number(result.data?.amount)).toBe(500)
    })

    it("prefers order notes.session_id over the receipt", async () => {
      const { service } = createProvider()
      mockOrdersFetch.mockResolvedValue({
        id: orderId,
        receipt: "payses_from_receipt",
        notes: { session_id: "payses_from_notes" },
      })

      const result = await service.getWebhookActionAndData(
        createWebhookPayload("payment.captured", {
          id: paymentId,
          order_id: orderId,
          amount: storedAmountInMinor,
          currency: "INR",
        })
      )

      expect(result.data?.session_id).toBe("payses_from_notes")
    })

    it("returns NOT_SUPPORTED when the session cannot be correlated", async () => {
      const { service } = createProvider()
      mockOrdersFetch.mockRejectedValue(new Error("order not found"))

      await expect(
        service.getWebhookActionAndData(
          createWebhookPayload("payment.failed", {
            id: paymentId,
            order_id: orderId,
            amount: storedAmountInMinor,
            currency: "INR",
          })
        )
      ).resolves.toEqual({ action: PaymentActions.NOT_SUPPORTED })

      await expect(
        service.getWebhookActionAndData(
          createWebhookPayload("payment.captured", {
            id: paymentId,
            amount: storedAmountInMinor,
            currency: "INR",
          })
        )
      ).resolves.toEqual({ action: PaymentActions.NOT_SUPPORTED })
    })

    it("returns NOT_SUPPORTED when the payment entity or currency is missing", async () => {
      const { service } = createProvider()

      const rawBody = JSON.stringify({ event: "payment.captured" })
      await expect(
        service.getWebhookActionAndData({
          data: JSON.parse(rawBody) as Record<string, unknown>,
          rawData: rawBody,
          headers: { "x-razorpay-signature": signWebhook(rawBody) },
        })
      ).resolves.toEqual({ action: PaymentActions.NOT_SUPPORTED })

      await expect(
        service.getWebhookActionAndData(
          createWebhookPayload("payment.captured", {
            id: paymentId,
            order_id: orderId,
            amount: storedAmountInMinor,
            currency: "XYZ",
            notes: { session_id: sessionId },
          })
        )
      ).resolves.toEqual({ action: PaymentActions.NOT_SUPPORTED })

      for (const amount of [0, -100, 10.5]) {
        await expect(
          service.getWebhookActionAndData(
            createWebhookPayload("payment.captured", {
              id: paymentId,
              order_id: orderId,
              amount,
              currency: "INR",
              notes: { session_id: sessionId },
            })
          )
        ).resolves.toEqual({ action: PaymentActions.NOT_SUPPORTED })
      }
    })
  })
})
