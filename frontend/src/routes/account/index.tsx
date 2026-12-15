import Overview from "@modules/account/components/overview"
import { listOrders } from "@lib/data/orders"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"
import { useAccountCustomer } from "./layout"
import Login from "./login"

type OverviewData = {
  orders: Awaited<ReturnType<typeof listOrders>> | null
}

async function loadOverview(): Promise<OverviewData> {
  const orders = (await listOrders().catch(() => null)) || null

  return { orders }
}

export default function OverviewTemplate() {
  const customer = useAccountCustomer()
  const { data, loading } = useAsyncData(
    () => (customer ? loadOverview() : Promise.resolve({ orders: null })),
    [customer?.id]
  )

  usePageMeta({
    title: "Account",
    description: "Overview of your account activity.",
  })

  if (!customer) return <Login />
  if (loading || !data) return <div className="content-container py-20" />

  return <Overview customer={customer} orders={data.orders} />
}
