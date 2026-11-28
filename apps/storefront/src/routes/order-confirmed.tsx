import { retrieveOrder } from "@lib/data/orders"
import OrderCompletedTemplate from "@modules/order/templates/order-completed-template"
import { notFound, useParams } from "next/navigation"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"

type OrderConfirmedData = {
  order: Awaited<ReturnType<typeof retrieveOrder>> | null
}

async function loadOrderConfirmed(id: string): Promise<OrderConfirmedData> {
  const order = await retrieveOrder(id).catch(() => null)

  return { order }
}

export default function OrderConfirmedPage() {
  const { id } = useParams<{ countryCode: string; id: string; token: string }>()
  const { data, loading } = useAsyncData(() => loadOrderConfirmed(id), [id])

  usePageMeta({
    title: "Order Confirmed",
    description: "You purchase was successful",
  })

  if (loading || !data) return <div className="content-container py-20" />

  const { order } = data

  if (!order) return notFound()

  return <OrderCompletedTemplate order={order} />
}
