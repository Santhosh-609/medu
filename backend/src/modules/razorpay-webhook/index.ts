import { Module } from "@medusajs/framework/utils"

import RazorpayWebhookModuleService from "./service"

export const RAZORPAY_WEBHOOK_MODULE = "razorpayWebhook"

export default Module(RAZORPAY_WEBHOOK_MODULE, {
  service: RazorpayWebhookModuleService,
})
