import type {
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import { RAZORPAY_HEADERS } from "../razorpay/constants"
import { asRecord, getHeaderValue, getString } from "../razorpay/utils"
import { RAZORPAY_WEBHOOK_MODULE } from "./index"
import type RazorpayWebhookModuleService from "./service"

export async function razorpayWebhookIdempotencyMiddleware(
  req: MedusaRequest,
  res: MedusaResponse,
  next: MedusaNextFunction
): Promise<void> {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const webhookService = req.scope.resolve(
    RAZORPAY_WEBHOOK_MODULE
  ) as RazorpayWebhookModuleService
  const rawBody = req.rawBody

  if (!rawBody) {
    logger.warn("Razorpay webhook rejected: raw request body unavailable")
    res.status(400).send("Webhook Error: raw request body unavailable")
    return
  }

  const body = asRecord(req.body)
  const eventType = getString(body, "event")
  const payload = asRecord(body?.payload)
  const payment = asRecord(payload?.payment)
  const paymentEntity = asRecord(payment?.entity)
  const paymentId = getString(paymentEntity, "id")
  const eventId = getHeaderValue(
    req.headers,
    RAZORPAY_HEADERS.WEBHOOK_EVENT_ID
  )
  const signature = getHeaderValue(
    req.headers,
    RAZORPAY_HEADERS.WEBHOOK_SIGNATURE
  )
  const result = await webhookService.acceptWebhook({
    rawBody,
    signature,
    eventId,
    eventType,
    paymentId,
  })

  if (result.status === "invalid_signature") {
    logger.warn(
      `Razorpay webhook rejected: invalid signature (event_id=${
        eventId ?? "unknown"
      }, event=${eventType ?? "unknown"})`
    )
    res.status(400).send("Webhook Error: invalid signature")
    return
  }

  if (result.status === "missing_event_id") {
    logger.warn(
      `Razorpay webhook rejected: missing event id (event=${
        eventType ?? "unknown"
      })`
    )
    res.status(400).send("Webhook Error: missing event id")
    return
  }

  if (result.status === "duplicate") {
    logger.info(
      `Razorpay webhook duplicate ignored (event_id=${
        eventId ?? "unknown"
      }, event=${eventType ?? "unknown"}, payment_id=${
        paymentId ?? "unknown"
      })`
    )
    res.status(200).send("OK")
    return
  }

  logger.info(
    `Razorpay webhook accepted (event_id=${eventId ?? "unknown"}, event=${
      eventType ?? "unknown"
    }, payment_id=${paymentId ?? "unknown"})`
  )

  res.on("finish", () => {
    if (res.statusCode < 400 || !eventId) {
      return
    }

    void webhookService.forgetWebhookEvent(eventId).catch((error: unknown) => {
      const message = error instanceof Error ? error.message : "unknown error"
      logger.warn(
        `Razorpay webhook cleanup failed (event_id=${eventId}): ${message}`
      )
    })
  })

  next()
}
