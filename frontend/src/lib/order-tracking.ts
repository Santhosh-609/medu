import type { HttpTypes } from "@/types/domain"

/** All order-tracking copy in one place. */
export const ORDER_TRACKING_COPY = {
  title: "Track order",
  placed: "Order placed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  canceled: "Cancelled",
} as const

export type OrderTrackStep = {
  key: "placed" | "processing" | "shipped" | "delivered"
  label: string
  date: string | null
  state: "done" | "current" | "upcoming"
}

const formatTrackDate = (value?: string | null): string | null => {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

/**
 * Derives the four tracking checkpoints from an order's fulfilment
 * data: placed (order creation), processing (fulfilment exists or
 * payment captured), shipped and delivered (fulfilment timestamps,
 * falling back to the derived fulfilment status).
 */
export function getOrderTrackSteps(order: HttpTypes.StoreOrder): {
  canceled: boolean
  steps: OrderTrackStep[]
} {
  const fulfillments = Array.isArray(order.fulfillments) ? order.fulfillments : []
  const firstFulfillmentDate = (field: string) =>
    fulfillments.map((fulfillment) => fulfillment?.[field] as string | undefined).find(Boolean)

  const shippedAt = firstFulfillmentDate("shipped_at")
  const deliveredAt = firstFulfillmentDate("delivered_at")
  const fulfillmentStatus = order.fulfillment_status as string | undefined
  const canceled = order.status === "canceled" || fulfillmentStatus === "canceled"

  const processingDone =
    fulfillments.length > 0 ||
    ["fulfilled", "partially_fulfilled", "delivered"].includes(fulfillmentStatus ?? "") ||
    ["captured", "authorized"].includes(order.payment_status ?? "")
  const shippedDone = !!shippedAt || fulfillmentStatus === "delivered"
  const deliveredDone = !!deliveredAt || fulfillmentStatus === "delivered"

  const raw = [
    {
      key: "placed" as const,
      label: ORDER_TRACKING_COPY.placed,
      date: formatTrackDate(order.created_at),
      done: true,
    },
    {
      key: "processing" as const,
      label: ORDER_TRACKING_COPY.processing,
      date: null,
      done: processingDone,
    },
    {
      key: "shipped" as const,
      label: ORDER_TRACKING_COPY.shipped,
      date: formatTrackDate(shippedAt),
      done: shippedDone,
    },
    {
      key: "delivered" as const,
      label: ORDER_TRACKING_COPY.delivered,
      date: formatTrackDate(deliveredAt),
      done: deliveredDone,
    },
  ]

  const currentIndex = raw.findIndex((step) => !step.done)
  const steps: OrderTrackStep[] = raw.map((step, index) => ({
    key: step.key,
    label: step.label,
    date: step.date,
    state: step.done ? "done" : index === currentIndex ? "current" : "upcoming",
  }))

  return { canceled, steps }
}
