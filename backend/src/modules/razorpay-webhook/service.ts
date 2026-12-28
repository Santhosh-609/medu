import { MedusaService } from "@medusajs/framework/utils"

import { verifyWebhookSignature } from "../razorpay/utils"
import RazorpayWebhookEvent from "./models/razorpay-webhook-event"
import { isDuplicateWebhookEventError } from "./utils"

export type RazorpayWebhookModuleOptions = {
  webhook_secret?: string
}

export type AcceptRazorpayWebhookInput = {
  rawBody: string | Buffer
  signature: string | undefined
  eventId: string | undefined
  eventType: string | undefined
  paymentId: string | undefined
}

export type AcceptRazorpayWebhookResult =
  | { status: "accepted" }
  | { status: "duplicate" }
  | { status: "invalid_signature" }
  | { status: "missing_event_id" }

class RazorpayWebhookModuleService extends MedusaService({
  RazorpayWebhookEvent,
}) {
  protected options_: RazorpayWebhookModuleOptions

  constructor({}, options?: RazorpayWebhookModuleOptions) {
    super(...arguments)
    this.options_ = options ?? {}
  }

  async acceptWebhook(
    input: AcceptRazorpayWebhookInput
  ): Promise<AcceptRazorpayWebhookResult> {
    if (
      !verifyWebhookSignature({
        rawBody: input.rawBody,
        signature: input.signature,
        secret: this.options_.webhook_secret ?? "",
      })
    ) {
      return { status: "invalid_signature" }
    }

    if (!input.eventId) {
      return { status: "missing_event_id" }
    }

    const existing = await this.listRazorpayWebhookEvents({
      event_id: input.eventId,
    })

    if (existing.length > 0) {
      return { status: "duplicate" }
    }

    try {
      await this.createRazorpayWebhookEvents({
        event_id: input.eventId,
        event_type: input.eventType ?? null,
        payment_id: input.paymentId ?? null,
      })

      return { status: "accepted" }
    } catch (error) {
      if (isDuplicateWebhookEventError(error)) {
        return { status: "duplicate" }
      }

      throw error
    }
  }

  async forgetWebhookEvent(eventId: string): Promise<void> {
    await this.deleteRazorpayWebhookEvents({ event_id: eventId })
  }
}

export default RazorpayWebhookModuleService
