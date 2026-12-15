import OrderOverview from "@modules/account/components/order-overview"
import { notFound } from "@/lib/router"
import { listOrders } from "@lib/data/orders"
import Divider from "@modules/common/components/divider"
import TransferRequestForm from "@modules/account/components/transfer-request-form"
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
      <div className="mb-8 flex flex-col gap-y-4">
        <h1 className="text-2xl-semi">Orders</h1>
        <p className="text-base-regular">
          View your previous orders and their status. You can also create
          returns or exchanges for your orders if needed.
        </p>
      </div>
      <div>
        <OrderOverview orders={orders} />
        <Divider className="mb-8 mt-8" />
        <TransferRequestForm />
      </div>
    </div>
  )
}
