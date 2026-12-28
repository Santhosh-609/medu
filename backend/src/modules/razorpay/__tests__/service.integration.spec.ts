/// <reference types="jest" />

import { createHmac } from "crypto"
import path from "path"

import type {
  BigNumberValue,
  IPaymentModuleService,
  ProviderWebhookPayload,
} from "@medusajs/framework/types"
import { Modules, PaymentActions } from "@medusajs/framework/utils"
import { moduleIntegrationTestRunner } from "@medusajs/test-utils"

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

const PROVIDER_ID = "pp_razorpay_razorpay"
const PROVIDER_OPTIONS = {
  key_id: "rzp_test_key",
  key_secret: "test_secret",
  webhook_secret: "test_webhook_secret",
  auto_capture: true,
}

const signPayment = (orderId: string, paymentId: string) =>
  createHmac("sha256", PROVIDER_OPTIONS.key_secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex")

const signWebhook = (body: string) =>
  createHmac("sha256", PROVIDER_OPTIONS.webhook_secret)
    .update(body)
    .digest("hex")

const paymentModuleDir = path.dirname(
  require.resolve("@medusajs/payment/package.json", {
    paths: [path.dirname(require.resolve("@medusajs/medusa/payment"))],
  })
)

jest.setTimeout(60 * 1000)

beforeEach(() => {
  mockOrdersCreate.mockReset()
  mockOrdersFetch.mockReset()
  mockOrdersFetchPayments.mockReset()
  mockPaymentsFetch.mockReset()
  mockPaymentsCapture.mockReset()
  mockPaymentsRefund.mockReset()
  mockRazorpayConstructor.mockClear()
})

const createSession = async (
  service: IPaymentModuleService,
  amount = 100.5
) => {
  const collection = await service.createPaymentCollections({
    currency_code: "inr",
    amount,
  })
  const session = await service.createPaymentSession(collection.id, {
    provider_id: PROVIDER_ID,
    amount,
    currency_code: "inr",
    data: {},
    context: {
      customer: {
        id: "cus_test",
        email: "test@example.com",
      },
    },
  })

  return { collection, session }
}

const attachClientData = (
  session: {
    id: string
    amount: BigNumberValue
    currency_code: string
    data?: Record<string, unknown> | null
  },
  client: Record<string, unknown>
) => ({
  id: session.id,
  amount: session.amount,
  currency_code: session.currency_code,
  data: {
    ...(session.data ?? {}),
    client,
  },
})

const createWebhookPayload = (
  event: string,
  paymentEntity: Record<string, unknown>,
  overrides: { signature?: string } = {}
): ProviderWebhookPayload["payload"] => {
  const rawBody = JSON.stringify({
    event,
    payload: {
      payment: {
        entity: paymentEntity,
      },
    },
  })

  return {
    data: JSON.parse(rawBody) as Record<string, unknown>,
    rawData: rawBody,
    headers: {
      "x-razorpay-signature": overrides.signature ?? signWebhook(rawBody),
    },
  }
}

moduleIntegrationTestRunner<IPaymentModuleService>({
  moduleName: Modules.PAYMENT,
  resolve: paymentModuleDir,
  pathToMigrations: path.join(paymentModuleDir, "dist/migrations"),
  moduleOptions: {
    providers: [
      {
        resolve: "./src/modules/razorpay",
        id: "razorpay",
        options: PROVIDER_OPTIONS,
      },
    ],
  },
  testSuite: ({ service }) => {
    describe("Razorpay payment provider integration", () => {
      it("initiates payment through the payment module and stores flat data", async () => {
        mockOrdersCreate.mockResolvedValue({
          id: "order_init_1",
          status: "created",
        })

        const { session } = await createSession(service, 105.5)

        expect(mockRazorpayConstructor).toHaveBeenCalledWith({
          key_id: PROVIDER_OPTIONS.key_id,
          key_secret: PROVIDER_OPTIONS.key_secret,
          headers: undefined,
        })
        expect(mockOrdersCreate).toHaveBeenCalledWith({
          amount: 10550,
          currency: "INR",
          receipt: session.id,
          notes: { session_id: session.id },
        })
        expect(session.provider_id).toBe(PROVIDER_ID)
        expect(session.status).toBe("pending")
        expect(session.data).toEqual({
          session_id: session.id,
          razorpay_order_id: "order_init_1",
          status: "created",
          currency_code: "INR",
          amount_in_minor: 10550,
        })

        const persisted = await service.retrievePaymentSession(session.id)
        expect(persisted.data).toEqual(session.data)
        expect(JSON.stringify(persisted.data)).not.toContain(
          PROVIDER_OPTIONS.key_secret
        )
        expect(JSON.stringify(persisted.data)).not.toContain(
          PROVIDER_OPTIONS.webhook_secret
        )
      })

      it("stores client data as flat fields without creating a new order", async () => {
        mockOrdersCreate.mockResolvedValue({
          id: "order_update_1",
          status: "created",
        })

        const { session } = await createSession(service)
        const paymentId = "pay_update_1"
        const signature = signPayment("order_update_1", paymentId)

        const updated = await service.updatePaymentSession(
          attachClientData(session, {
            razorpay_payment_id: paymentId,
            razorpay_order_id: "order_update_1",
            razorpay_signature: signature,
            unexpected_extra: "ignored",
          })
        )

        expect(mockOrdersCreate).toHaveBeenCalledTimes(1)
        expect(updated.data).toEqual({
          session_id: session.id,
          razorpay_order_id: "order_update_1",
          status: "created",
          currency_code: "INR",
          amount_in_minor: 10050,
          razorpay_payment_id: paymentId,
          razorpay_signature: signature,
        })
        expect(updated.data).not.toHaveProperty("client")
        expect(updated.data).not.toHaveProperty("unexpected_extra")
        expect(updated.amount).toBe(100.5)
      })

      it("creates a replacement order when the amount changes", async () => {
        mockOrdersCreate
          .mockResolvedValueOnce({
            id: "order_original",
            status: "created",
          })
          .mockResolvedValueOnce({
            id: "order_replacement",
            status: "created",
          })

        const { session } = await createSession(service, 100.5)
        const paymentId = "pay_original"

        const withClient = await service.updatePaymentSession(
          attachClientData(session, {
            razorpay_payment_id: paymentId,
            razorpay_order_id: "order_original",
            razorpay_signature: signPayment("order_original", paymentId),
          })
        )

        expect(withClient.data).toMatchObject({
          razorpay_order_id: "order_original",
          razorpay_payment_id: paymentId,
        })

        const updated = await service.updatePaymentSession({
          id: session.id,
          amount: 150.25,
          currency_code: "inr",
          data: withClient.data,
        })

        expect(mockOrdersCreate).toHaveBeenCalledTimes(2)
        expect(mockOrdersCreate).toHaveBeenLastCalledWith({
          amount: 15025,
          currency: "INR",
          receipt: session.id,
          notes: { session_id: session.id },
        })
        expect(updated.amount).toBe(150.25)
        expect(updated.data).toEqual({
          session_id: session.id,
          razorpay_order_id: "order_replacement",
          status: "created",
          currency_code: "INR",
          amount_in_minor: 15025,
          razorpay_payment_id: null,
          razorpay_signature: null,
        })

        const persisted = await service.retrievePaymentSession(session.id)
        expect(persisted.data).toEqual(updated.data)
      })

      it("authorizes and captures through the payment module when the signature is valid", async () => {
        mockOrdersCreate.mockResolvedValue({
          id: "order_auth_1",
          status: "created",
        })
        const paymentId = "pay_auth_1"

        const { session } = await createSession(service, 100.5)

        await service.updatePaymentSession(
          attachClientData(session, {
            razorpay_payment_id: paymentId,
            razorpay_order_id: "order_auth_1",
            razorpay_signature: signPayment("order_auth_1", paymentId),
          })
        )

        mockPaymentsFetch.mockResolvedValue({
          id: paymentId,
          order_id: "order_auth_1",
          amount: 10050,
          currency: "INR",
          status: "authorized",
        })
        mockPaymentsCapture.mockResolvedValue({
          id: paymentId,
          status: "captured",
        })

        const payment = await service.authorizePaymentSession(session.id, {})

        expect(payment).toEqual(
          expect.objectContaining({
            amount: 100.5,
            currency_code: "inr",
            provider_id: PROVIDER_ID,
          })
        )
        expect(mockPaymentsCapture).toHaveBeenCalledWith(
          paymentId,
          10050,
          "INR"
        )

        const persistedSession = await service.retrievePaymentSession(
          session.id
        )
        expect(persistedSession.status).toBe("authorized")
        expect(persistedSession.data).toMatchObject({
          razorpay_payment_id: paymentId,
          status: "captured",
        })
      })

      it("authorizes a webhook-driven session without client payment data", async () => {
        mockOrdersCreate.mockResolvedValue({
          id: "order_webhook_race_1",
          status: "created",
        })
        const paymentId = "pay_webhook_race_1"

        const { session } = await createSession(service, 100.5)
        mockOrdersFetchPayments.mockResolvedValue({
          items: [
            {
              id: paymentId,
              order_id: "order_webhook_race_1",
              amount: 10050,
              currency: "INR",
              status: "authorized",
              notes: {},
            },
          ],
        })
        mockPaymentsCapture.mockResolvedValue({
          id: paymentId,
          status: "captured",
        })

        const payment = await service.authorizePaymentSession(session.id, {})

        expect(mockOrdersFetchPayments).toHaveBeenCalledWith(
          "order_webhook_race_1"
        )
        expect(mockPaymentsCapture).toHaveBeenCalledWith(
          paymentId,
          10050,
          "INR"
        )
        expect(payment).toEqual(
          expect.objectContaining({
            amount: 100.5,
            currency_code: "inr",
            provider_id: PROVIDER_ID,
          })
        )

        const persistedSession = await service.retrievePaymentSession(
          session.id
        )
        expect(persistedSession.status).toBe("authorized")
        expect(persistedSession.data).toMatchObject({
          razorpay_payment_id: paymentId,
          status: "captured",
        })
      })

      it("maps supported webhook events to payment actions with session correlation", async () => {
        mockOrdersCreate.mockResolvedValue({
          id: "order_hook_1",
          status: "created",
        })
        const { session } = await createSession(service, 100.5)
        const paymentEntity = {
          id: "pay_hook_1",
          order_id: "order_hook_1",
          amount: 10050,
          currency: "INR",
          notes: { session_id: session.id },
        }

        const cases = [
          ["payment.authorized", PaymentActions.AUTHORIZED],
          ["payment.captured", PaymentActions.SUCCESSFUL],
          ["payment.failed", PaymentActions.FAILED],
        ] as const

        for (const [event, expectedAction] of cases) {
          const result = await service.getWebhookActionAndData({
            provider: PROVIDER_ID,
            payload: createWebhookPayload(event, paymentEntity),
          })

          expect(result.action).toBe(expectedAction)
          expect(result.data).toEqual({
            session_id: session.id,
            amount: expect.anything(),
          })
          expect(Number(result.data?.amount)).toBe(100.5)
        }
      })

      it("correlates webhook events through the order receipt fallback", async () => {
        mockOrdersCreate.mockResolvedValue({
          id: "order_receipt_1",
          status: "created",
        })
        const { session } = await createSession(service)
        mockOrdersFetch.mockResolvedValue({
          id: "order_receipt_1",
          receipt: session.id,
          notes: {},
        })

        const result = await service.getWebhookActionAndData({
          provider: PROVIDER_ID,
          payload: createWebhookPayload("payment.authorized", {
            id: "pay_receipt_1",
            order_id: "order_receipt_1",
            amount: 10050,
            currency: "INR",
          }),
        })

        expect(mockOrdersFetch).toHaveBeenCalledWith("order_receipt_1")
        expect(result.action).toBe(PaymentActions.AUTHORIZED)
        expect(result.data?.session_id).toBe(session.id)
      })

      it("returns NOT_SUPPORTED for unknown events and uncorrelated payments", async () => {
        const unknownEvent = await service.getWebhookActionAndData({
          provider: PROVIDER_ID,
          payload: createWebhookPayload("refund.created", {
            id: "pay_hook_2",
            order_id: "order_unknown",
            amount: 10050,
            currency: "INR",
            notes: { session_id: "payses_unknown" },
          }),
        })

        expect(unknownEvent).toEqual({ action: PaymentActions.NOT_SUPPORTED })

        mockOrdersFetch.mockResolvedValue({
          id: "order_no_session",
          receipt: null,
          notes: {},
        })

        const missingSession = await service.getWebhookActionAndData({
          provider: PROVIDER_ID,
          payload: createWebhookPayload("payment.captured", {
            id: "pay_hook_3",
            order_id: "order_no_session",
            amount: 10050,
            currency: "INR",
            notes: {},
          }),
        })

        expect(missingSession).toEqual({ action: PaymentActions.NOT_SUPPORTED })
      })

      it("returns FAILED for invalid webhook signatures without throwing", async () => {
        mockOrdersCreate.mockResolvedValue({
          id: "order_hook_bad",
          status: "created",
        })
        const { session } = await createSession(service)

        await expect(
          service.getWebhookActionAndData({
            provider: PROVIDER_ID,
            payload: createWebhookPayload(
              "payment.captured",
              {
                id: "pay_hook_bad",
                order_id: "order_hook_bad",
                amount: 10050,
                currency: "INR",
                notes: { session_id: session.id },
              },
              { signature: "invalid_signature" }
            ),
          })
        ).resolves.toEqual({ action: PaymentActions.FAILED })
      })
    })
  },
})
