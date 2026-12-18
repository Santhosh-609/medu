import { ACCOUNT_COPY } from "@/lib/account"
import OrderOverview from "@modules/account/components/order-overview"
import { notFound } from "@/lib/router"
import { listOrders } from "@lib/data/orders"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"
import { useAccountCustomer } from "./layout"
import Login from "./login"

type OrdersData = {
  orders: Awaited<ReturnType<typeof listOrders>>
}

async function loadOrders(): Promise<OrdersData> {
  const orders = await listOrders()

  return { orders }
}

export default function Orders() {
  const customer = useAccountCustomer()
  // Don't call the authenticated orders API before a customer exists.
  const { data, loading } = useAsyncData(
    () => (customer ? loadOrders() : Promise.resolve({ orders: [] })),
    [customer?.id]
  )

  usePageMeta({
    title: "Orders",
    description: "Overview of your previous orders.",
  })

  if (!customer) return <Login />
  if (loading || !data) return <div className="content-container py-20" />

  const { orders } = data

  if (!orders) return notFound()

  return (
    <div className="w-full" data-testid="orders-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-3">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
          {ACCOUNT_COPY.orders}
        </h1>
        <p className="max-w-xl text-sm leading-7 text-ink-2 sm:text-base">
          {ACCOUNT_COPY.ordersIntro}
        </p>
      </div>
      <div>
        <OrderOverview orders={orders} />
      </div>
    </div>
  )
}
