import React from "react"

import AccountNav from "../components/account-nav"
import { HttpTypes } from "@/types/domain"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  children: React.ReactNode
}

const AccountLayout: React.FC<AccountLayoutProps> = ({ customer, children }) => {
  return (
    <div className="flex-1 py-10 sm:py-14" data-testid="account-page">
      <div className="content-container mx-auto max-w-6xl">
        {customer ? (
          <div className="grid grid-cols-1 gap-8 small:grid-cols-[260px_1fr] small:gap-10">
            <div className="min-w-0">
              <AccountNav customer={customer} />
            </div>
            <div className="min-w-0 flex-1">{children}</div>
          </div>
        ) : (
          // Signed out: the login/register card centres in the full
          // content width instead of hugging an empty sidebar column.
          <div className="min-w-0">{children}</div>
        )}
      </div>
    </div>
  )
}

export default AccountLayout
