import { createContext, useContext } from "react"
import { Outlet } from "react-router-dom"
import { retrieveCustomer } from "@lib/data/customer"
// TODO: Re-add Toaster component when needed
import AccountLayout from "@modules/account/templates/account-layout"
import type { HttpTypes } from "@medusajs/types"
import { useAsyncData } from "@/lib/use-async"

const AccountCustomerContext = createContext<HttpTypes.StoreCustomer | null>(null)

export function useAccountCustomer() {
  return useContext(AccountCustomerContext)
}

type AccountData = {
  customer: HttpTypes.StoreCustomer | null
}

async function loadAccountCustomer(): Promise<AccountData> {
  const customer = await retrieveCustomer().catch(() => null)

  return { customer }
}

export default function AccountPageLayout() {
  const { data, loading } = useAsyncData(() => loadAccountCustomer(), [])

  if (loading || !data) return <div className="content-container py-20" />

  const { customer } = data

  return (
    <AccountCustomerContext.Provider value={customer}>
      <AccountLayout customer={customer}>
        <Outlet />
        {/* TODO: Re-add Toaster component when needed */}
      </AccountLayout>
    </AccountCustomerContext.Provider>
  )
}
