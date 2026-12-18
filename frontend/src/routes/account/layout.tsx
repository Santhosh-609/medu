import { Navigate, Outlet, useLocation, useOutletContext } from "react-router-dom"
import { retrieveCustomer } from "@lib/data/customer"
import AccountLayout from "@modules/account/templates/account-layout"
import type { HttpTypes } from "@/types/domain"
import { useAsyncData } from "@/lib/use-async"

type AccountOutletContext = {
  customer: HttpTypes.StoreCustomer | null
}

/**
 * Customer for account pages, read from the router outlet context.
 * (Deliberately not React context: outlet context survives dev-server
 * HMR module reloads, where duplicated context instances can leave
 * the layout and pages disagreeing about who's signed in.)
 */
export function useAccountCustomer() {
  return useOutletContext<AccountOutletContext>().customer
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
  const location = useLocation()

  if (loading || !data) return <div className="content-container py-20" />

  const { customer } = data

  // Protected account pages bounce signed-out visitors to the login
  // (account index renders it) and return them here after signing in.
  const isAccountIndex = location.pathname.replace(/\/$/, "") === "/account"
  if (!customer && !isAccountIndex) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/account?next=${next}`} replace />
  }

  return (
    <AccountLayout customer={customer}>
      <Outlet context={{ customer } satisfies AccountOutletContext} />
    </AccountLayout>
  )
}
