/// <reference types="jest" />

import { createHmac } from "crypto"
import path from "path"

import { moduleIntegrationTestRunner } from "@medusajs/test-utils"

import RazorpayWebhookEvent from "../models/razorpay-webhook-event"
import RazorpayWebhookModuleService from "../service"
import { isDuplicateWebhookEventError } from "../utils"

const WEBHOOK_SECRET = "test_webhook_secret"
const moduleDir = path.join(__dirname, "..")

const sign = (body: string, secret = WEBHOOK_SECRET) =>
  createHmac("sha256", secret).update(body).digest("hex")

const createBody = (
  eventId: string,
  overrides: {
    event?: string
    paymentId?: string
  } = {}
) =>
  JSON.stringify({
    event: overrides.event ?? "payment.captured",
    payload: {
      payment: {
        entity: {
          id: overrides.paymentId ?? "pay_test_123",
        },
      },
    },
    event_id: eventId,
  })

jest.setTimeout(60 * 1000)

moduleIntegrationTestRunner<RazorpayWebhookModuleService>({
  moduleName: "razorpayWebhook",
  moduleModels: [RazorpayWebhookEvent],
  resolve: "./src/modules/razorpay-webhook",
  pathToMigrations: path.join(moduleDir, "migrations"),
  moduleOptions: {
    webhook_secret: WEBHOOK_SECRET,
  },
  testSuite: ({ service }) => {
    describe("RazorpayWebhookModuleService", () => {
      it("persists a valid signed event and reports duplicates", async () => {
        const eventId = "evt_integration_1"
        const rawBody = createBody(eventId)

        const first = await service.acceptWebhook({
          rawBody,
          signature: sign(rawBody),
          eventId,
          eventType: "payment.captured",
          paymentId: "pay_test_123",
        })

        expect(first).toEqual({ status: "accepted" })

        const rows = await service.listRazorpayWebhookEvents()
        expect(rows).toHaveLength(1)
        expect(rows[0]).toMatchObject({
          event_id: eventId,
          event_type: "payment.captured",
          payment_id: "pay_test_123",
        })

        const duplicate = await service.acceptWebhook({
          rawBody,
          signature: sign(rawBody),
          eventId,
          eventType: "payment.captured",
          paymentId: "pay_test_123",
        })

        expect(duplicate).toEqual({ status: "duplicate" })
        expect(await service.listRazorpayWebhookEvents()).toHaveLength(1)
      })

      it("enforces unique event ids at the database level", async () => {
        const eventId = "evt_integration_unique"

        await service.createRazorpayWebhookEvents({
          event_id: eventId,
          event_type: "payment.captured",
          payment_id: null,
        })

        let caught: unknown
        try {
          await service.createRazorpayWebhookEvents({
            event_id: eventId,
            event_type: "payment.authorized",
            payment_id: null,
          })
        } catch (error) {
          caught = error
        }

        expect(isDuplicateWebhookEventError(caught)).toBe(true)
      })

      it("verifies signatures against the original raw body", async () => {
        const eventId = "evt_integration_raw"
        const originalBody = createBody(eventId, {
          event: "payment.authorized",
        })
        const tamperedBody = createBody(eventId, {
          event: "payment.captured",
        })

        const tampered = await service.acceptWebhook({
          rawBody: tamperedBody,
          signature: sign(originalBody),
          eventId,
          eventType: "payment.captured",
          paymentId: "pay_test_123",
        })

        expect(tampered).toEqual({ status: "invalid_signature" })
        expect(await service.listRazorpayWebhookEvents()).toHaveLength(0)

        const validBuffer = await service.acceptWebhook({
          rawBody: Buffer.from(originalBody, "utf8"),
          signature: sign(originalBody),
          eventId,
          eventType: "payment.authorized",
          paymentId: "pay_test_123",
        })

        expect(validBuffer).toEqual({ status: "accepted" })
      })

      it("rejects invalid signatures without persisting the event id", async () => {
        const eventId = "evt_integration_invalid_sig"
        const rawBody = createBody(eventId)

        const result = await service.acceptWebhook({
          rawBody,
          signature: sign(rawBody, "wrong_secret"),
          eventId,
          eventType: "payment.captured",
          paymentId: "pay_test_123",
        })

        expect(result).toEqual({ status: "invalid_signature" })
        expect(await service.listRazorpayWebhookEvents()).toHaveLength(0)
      })

      it("rejects valid signatures missing the event id header", async () => {
        const eventId = "evt_integration_missing_id"
        const rawBody = createBody(eventId)

        const result = await service.acceptWebhook({
          rawBody,
          signature: sign(rawBody),
          eventId: undefined,
          eventType: "payment.captured",
          paymentId: "pay_test_123",
        })

        expect(result).toEqual({ status: "missing_event_id" })
        expect(await service.listRazorpayWebhookEvents()).toHaveLength(0)
      })

      it("releases an event id when a failed delivery needs to be retried", async () => {
        const eventId = "evt_integration_retry"
        const rawBody = createBody(eventId)
        const input = {
          rawBody,
          signature: sign(rawBody),
          eventId,
          eventType: "payment.captured",
          paymentId: "pay_test_123",
        }

        expect(await service.acceptWebhook(input)).toEqual({ status: "accepted" })
        expect(await service.acceptWebhook(input)).toEqual({
          status: "duplicate",
        })

        await service.forgetWebhookEvent(eventId)

        expect(await service.listRazorpayWebhookEvents()).toHaveLength(0)
        expect(await service.acceptWebhook(input)).toEqual({ status: "accepted" })
      })
    })
  },
})
