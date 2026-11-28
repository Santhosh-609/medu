import { retrieveOrder } from "@lib/data/orders"
import OrderDetailsTemplate from "@modules/order/templates/order-details-template"
import { notFound, useParams } from "next/navigation"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"
import { useAccountCustomer } from "./layout"
import Login from "./login"

type OrderDetailsData = {
  order: Awaited<ReturnType<typeof retrieveOrder>> | null
}

async function loadOrderDetails(id: string): Promise<OrderDetailsData> {
  const order = await retrieveOrder(id).catch(() => null)

  return { order }
}

export default function OrderDetailPage() {
  const { id } = useParams<{ countryCode: string; id: string; token: string }>()
  const customer = useAccountCustomer()
  const { data, loading } = useAsyncData(() => loadOrderDetails(id), [id])

  usePageMeta({
    title: data?.order ? `Order #${data.order.display_id}` : undefined,
    description: "View your order",
  })

  if (!customer) return <Login />
  if (loading || !data) return <div className="content-container py-20" />

  const { order } = data

  if (!order) return notFound()

  return <OrderDetailsTemplate order={order} />
}
