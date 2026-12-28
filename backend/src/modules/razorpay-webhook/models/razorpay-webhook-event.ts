import { model } from "@medusajs/framework/utils"

export const RazorpayWebhookEvent = model.define("razorpay_webhook_event", {
  id: model.id().primaryKey(),
  event_id: model.text().unique(),
  event_type: model.text().nullable(),
  payment_id: model.text().nullable(),
})

export default RazorpayWebhookEvent
