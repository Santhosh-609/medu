import { notFound, useParams } from "next/navigation"

import AddressBook from "@modules/account/components/address-book"

import { getRegion } from "@lib/data/regions"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"
import { useAccountCustomer } from "./layout"
import Login from "./login"

type AddressesData = {
  region: Awaited<ReturnType<typeof getRegion>>
}

async function loadAddresses(countryCode: string): Promise<AddressesData> {
  const region = await getRegion(countryCode)

  return { region }
}

export default function Addresses() {
  const { countryCode } = useParams<{ countryCode: string; id: string; token: string }>()
  const customer = useAccountCustomer()
  const { data, loading } = useAsyncData(() => loadAddresses(countryCode), [countryCode])

  usePageMeta({
    title: "Addresses",
    description: "View your addresses",
  })

  if (!customer) return <Login />
  if (loading || !data) return <div className="content-container py-20" />

  const { region } = data

  if (!region) return notFound()

  return (
    <div className="w-full" data-testid="addresses-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-4">
        <h1 className="text-2xl-semi">Shipping Addresses</h1>
        <p className="text-base-regular">
          View and update your shipping addresses, you can add as many as you
          like. Saving your addresses will make them available during checkout.
        </p>
      </div>
      <AddressBook customer={customer} region={region} />
    </div>
  )
}
